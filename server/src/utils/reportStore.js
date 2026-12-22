import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const { Pool } = pg;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const LOCAL_STORE_PATH = path.resolve(__dirname, "../../data/local-store.json");

let pool = null;
let initPromise = null;

function hashIp(ip) {
  return crypto.createHash("sha256").update(String(ip || "unknown")).digest("hex").slice(0, 16);
}

export function generateReportId() {
  return crypto.randomBytes(6).toString("base64url");
}

function readLocalStore() {
  try {
    if (!fs.existsSync(LOCAL_STORE_PATH)) return { reports: {}, leads: [] };
    return JSON.parse(fs.readFileSync(LOCAL_STORE_PATH, "utf8"));
  } catch {
    return { reports: {}, leads: [] };
  }
}

function writeLocalStore(data) {
  fs.mkdirSync(path.dirname(LOCAL_STORE_PATH), { recursive: true });
  fs.writeFileSync(LOCAL_STORE_PATH, JSON.stringify(data, null, 2), "utf8");
}

async function ensurePostgres() {
  if (!process.env.DATABASE_URL) return null;

  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 5,
      ssl: process.env.DATABASE_URL.includes("localhost")
        ? false
        : { rejectUnauthorized: false },
    });
  }

  if (!initPromise) {
    initPromise = pool.query(`
      CREATE TABLE IF NOT EXISTS reports (
        id TEXT PRIMARY KEY,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        workloads_json JSONB NOT NULL,
        result_json JSONB NOT NULL,
        current_monthly DOUBLE PRECISION NOT NULL,
        optimized_monthly DOUBLE PRECISION NOT NULL,
        annual_savings DOUBLE PRECISION NOT NULL,
        savings_band TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS leads (
        id BIGSERIAL PRIMARY KEY,
        report_id TEXT NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
        email TEXT NOT NULL,
        company TEXT,
        role TEXT,
        spend_band TEXT,
        wants_call BOOLEAN NOT NULL DEFAULT FALSE,
        wants_price_alerts BOOLEAN NOT NULL DEFAULT FALSE,
        ip_hash TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_leads_report_id ON leads(report_id);
      CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads(created_at DESC);
    `).catch((err) => {
      // Allow subsequent requests to retry if the first connection blipped.
      initPromise = null;
      throw err;
    });
  }

  await initPromise;
  return pool;
}

/**
 * Strips any accidental PII keys before storing or returning a public report.
 */
export function buildPublicReportPayload({ id, createdAt, workloads, result }) {
  return {
    id,
    createdAt,
    workloads: workloads.map((line) => ({
      id: line.id,
      label: line.label,
      provider: line.provider,
      modelId: line.modelId,
      requestsPerMonth: line.requestsPerMonth,
      avgInputTokens: line.avgInputTokens,
      avgOutputTokens: line.avgOutputTokens,
      taskType: line.taskType,
      qualityRequirement: line.qualityRequirement,
      repeatedPrefixShare: line.repeatedPrefixShare,
      batchableShare: line.batchableShare,
    })),
    result,
  };
}

export async function saveLeadAndReport({ workloads, result, lead, ip }) {
  const reportId = generateReportId();
  const createdAt = new Date().toISOString();
  const publicPayload = buildPublicReportPayload({
    id: reportId,
    createdAt,
    workloads,
    result,
  });

  const db = await ensurePostgres();
  if (db) {
    const client = await db.connect();
    try {
      await client.query("BEGIN");
      await client.query(
        `INSERT INTO reports (id, created_at, workloads_json, result_json, current_monthly, optimized_monthly, annual_savings, savings_band)
         VALUES ($1, $2, $3::jsonb, $4::jsonb, $5, $6, $7, $8)`,
        [
          reportId,
          createdAt,
          JSON.stringify(publicPayload.workloads),
          JSON.stringify(result),
          result.totals.currentMonthlyCost,
          result.totals.optimizedMonthlyCost,
          result.totals.annualSavings,
          result.savingsBand,
        ],
      );
      await client.query(
        `INSERT INTO leads (report_id, email, company, role, spend_band, wants_call, wants_price_alerts, ip_hash)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          reportId,
          lead.email,
          lead.company || null,
          lead.role || null,
          lead.spendBand || null,
          Boolean(lead.wantsCall),
          Boolean(lead.wantsPriceAlerts),
          hashIp(ip),
        ],
      );
      await client.query("COMMIT");
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
    return { reportId, storage: "postgres", publicPayload };
  }

  // Local dev fallback when DATABASE_URL is not configured.
  const store = readLocalStore();
  store.reports[reportId] = publicPayload;
  store.leads.push({
    reportId,
    email: lead.email,
    company: lead.company || null,
    role: lead.role || null,
    spendBand: lead.spendBand || null,
    wantsCall: Boolean(lead.wantsCall),
    wantsPriceAlerts: Boolean(lead.wantsPriceAlerts),
    ipHash: hashIp(ip),
    createdAt,
  });
  writeLocalStore(store);

  return { reportId, storage: "local-json", publicPayload };
}

export async function getPublicReport(reportId) {
  if (!reportId || typeof reportId !== "string" || !/^[a-zA-Z0-9_-]{4,24}$/.test(reportId)) {
    return null;
  }

  const db = await ensurePostgres();
  if (db) {
    const res = await db.query(
      `SELECT id, created_at, workloads_json, result_json
       FROM reports
       WHERE id = $1
       LIMIT 1`,
      [reportId],
    );
    const row = res.rows[0];
    if (!row) return null;
    return buildPublicReportPayload({
      id: row.id,
      createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
      workloads: row.workloads_json,
      result: row.result_json,
    });
  }

  const store = readLocalStore();
  const record = store.reports[reportId];
  if (!record) return null;
  return buildPublicReportPayload(record);
}

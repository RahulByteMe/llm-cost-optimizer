import cors from "cors";
import express from "express";
import costRoutes from "./routes/costRoutes.js";
import intakeRoutes from "./routes/intakeRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const ALLOWED_ORIGINS = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim().replace(/\/+$/, ""))
  .filter(Boolean);

app.disable("x-powered-by");
app.set("trust proxy", 1);

app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});

app.use(
  cors({
    origin(origin, callback) {
      // Allow same-origin / curl requests (no Origin header) and listed origins.
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/+$/, "");
      if (ALLOWED_ORIGINS.includes(normalized)) return callback(null, true);
      return callback(null, false);
    },
  }),
);
app.use(express.json({ limit: "64kb" }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "trimline-server" });
});

app.use("/api", costRoutes);
app.use("/api", intakeRoutes);
app.use(reportRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`TrimLine server listening on http://localhost:${PORT}`);
});

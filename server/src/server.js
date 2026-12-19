import cors from "cors";
import express from "express";
import costRoutes from "./routes/costRoutes.js";
import intakeRoutes from "./routes/intakeRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";

app.set("trust proxy", 1);
app.use(cors({ origin: CLIENT_ORIGIN }));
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

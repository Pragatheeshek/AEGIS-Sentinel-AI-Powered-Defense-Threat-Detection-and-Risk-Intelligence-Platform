import { Hono } from "hono";
import { cors } from "hono/cors";
import threatRoutes from "./routes/threat-routes";

const app = new Hono();

// Enable CORS for React frontend
app.use("/*", cors());

// Root endpoint
app.get("/", (c) => {
  return c.json({
    message: "Defense Threat Detection API running",
    version: "2.4.1",
    endpoints: {
      predict: "POST /api/threat/predict",
      history: "GET /api/threat/history",
      stats: "GET /api/threat/stats",
      admin_summary: "GET /api/threat/admin-summary",
      risk_overview: "GET /api/threat/risk-overview",
      status: "GET /api/threat/status",
    },
  });
});

// Mount threat routes
app.route("/api/threat", threatRoutes);

export default app;

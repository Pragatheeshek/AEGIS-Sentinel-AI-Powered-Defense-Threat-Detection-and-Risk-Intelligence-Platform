import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { SurveillanceDataSchema } from "@/shared/types";

const threatRoutes = new Hono();

/**
 * POST /api/threat/predict
 * Analyzes surveillance data by calling the Python AI Engine
 */
threatRoutes.post("/predict", zValidator("json", SurveillanceDataSchema), async (c) => {
  try {
    const body = c.req.valid("json");
    
    // Call the Python AI Engine API
    let result;
    try {
      const aiResponse = await fetch("http://localhost:8000/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      
      if (aiResponse.ok) {
        result = await aiResponse.json();
      } else {
        throw new Error("Python AI Engine failed");
      }
    } catch (e) {
      console.error("AI Engine Error:", e);
      // Fallback response if AI engine is down
      result = {
        risk_level: "LOW",
        threat_score: 10,
        suggestions: ["AI Engine Offline - Using basic detection"],
        raw_score: 0.1,
        confidence: 0.5,
        model_version: "fallback-v1",
        threat_type: "UNKNOWN",
        anomaly_score: 0.0,
        recommendations: ["Check AI Engine status"],
        timestamp: new Date().toISOString()
      };
    }

    const db = c.env.DB;
    const sectorId = body.sector_id || "ALPHA-7";
    const officerName = body.officer_name || "Unknown";
    
    await db.prepare(`
      INSERT INTO threat_scans (
        sector_id, officer_name, radar_signal, object_speed, encryption_match,
        previous_incident, location_risk, risk_level, threat_score, raw_score, suggestions,
        data_source, signal_frequency, signal_strength, breach_type, raw_message, detected_keywords
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      sectorId,
      officerName,
      body.radar_signal,
      body.object_speed,
      body.encryption_match,
      body.previous_incident,
      body.location_risk,
      result.risk_level,
      result.threat_score,
      result.raw_score,
      JSON.stringify(result.suggestions),
      body.data_source || "radar",
      body.signal_frequency || 0,
      body.signal_strength || 0,
      body.breach_type || "none",
      body.raw_message || null,
      JSON.stringify(result.detected_keywords || [])
    ).run();

    return c.json(result);
  } catch (error) {
    console.error("Threat analysis error:", error);
    return c.json({ error: "Failed to analyze threat data" }, 500);
  }
});

threatRoutes.get("/history", async (c) => {
  try {
    const db = c.env.DB;
    const sectorId = c.req.query("sector_id");
    const limitValue = Number.parseInt(c.req.query("limit") || "20", 10);
    const limit = Number.isFinite(limitValue) && limitValue > 0 ? limitValue : 20;

    let query = `SELECT * FROM threat_scans`;
    const params: (string | number)[] = [];

    if (sectorId) {
      query += ` WHERE sector_id = ?`;
      params.push(sectorId);
    }

    query += ` ORDER BY created_at DESC LIMIT ?`;

    const result = await db.prepare(query).bind(...params, limit).all();

    return c.json({
      scans: result.results || [],
      total: result.results?.length || 0,
    });
  } catch (error) {
    console.error("History fetch error:", error);
    return c.json({ error: "Failed to fetch scan history" }, 500);
  }
});

threatRoutes.get("/stats", async (c) => {
  try {
    const db = c.env.DB;
    const sectorId = c.req.query("sector_id");
    const whereParts = [`created_at >= datetime('now','start of day')`];
    const params: (string | number)[] = [];

    if (sectorId) {
      whereParts.push(`sector_id = ?`);
      params.push(sectorId);
    }
    const whereClause = `WHERE ${whereParts.join(" AND ")}`;

    const countResult = await db.prepare(
      `SELECT COUNT(*) as count FROM threat_scans ${whereClause}`
    ).bind(...params).first<{ count: number }>();

    const threatParams = [...params, "HIGH"];
    const threatResult = await db.prepare(
      `SELECT COUNT(*) as count FROM threat_scans ${whereClause} AND risk_level = ?`
    ).bind(...threatParams).first<{ count: number }>();

    const avgResult = await db.prepare(
      `SELECT AVG(threat_score) as avg FROM threat_scans ${whereClause}`
    ).bind(...params).first<{ avg: number | null }>();

    return c.json({
      scans_today: countResult?.count || 0,
      active_threats: threatResult?.count || 0,
      avg_risk_score: Math.round(avgResult?.avg || 0),
    });
  } catch (error) {
    console.error("Stats fetch error:", error);
    return c.json({ error: "Failed to fetch stats" }, 500);
  }
});

threatRoutes.get("/admin-summary", async (c) => {
  try {
    const db = c.env.DB;

    const statsResult = await db.prepare(
      `SELECT 
        COUNT(*) as scans_today,
        SUM(CASE WHEN risk_level = 'HIGH' THEN 1 ELSE 0 END) as active_threats,
        COUNT(DISTINCT sector_id) as sectors_online,
        COUNT(DISTINCT officer_name) as officers_active
       FROM threat_scans
       WHERE created_at >= datetime('now','start of day')`
    ).first<{
      scans_today: number | null;
      active_threats: number | null;
      sectors_online: number | null;
      officers_active: number | null;
    }>();

    const alertRows = await db.prepare(
      `SELECT id, sector_id, risk_level, threat_score, suggestions, created_at
       FROM threat_scans
       ORDER BY created_at DESC
       LIMIT 6`
    ).all<{
      id: number;
      sector_id: string;
      risk_level: string;
      threat_score: number;
      suggestions: string | null;
      created_at: string;
    }>();

    const recent_alerts = (alertRows.results || []).map((row) => {
      let description = "Monitoring activity detected";
      if (row.suggestions) {
        try {
          const parsed = JSON.parse(row.suggestions) as string[];
          if (parsed.length > 0) description = parsed[0];
        } catch {
          description = "Monitoring activity detected";
        }
      } else if (row.risk_level === "HIGH") {
        description = "Immediate response recommended";
      } else if (row.risk_level === "MEDIUM") {
        description = "Elevated surveillance required";
      }

      return {
        id: row.id,
        sector: row.sector_id,
        level: row.risk_level,
        created_at: row.created_at,
        description,
      };
    });

    const sectorRows = await db.prepare(
      `SELECT 
        sector_id,
        MAX(created_at) as last_scan,
        SUM(CASE WHEN risk_level = 'HIGH' THEN 1 ELSE 0 END) as threats,
        (
          SELECT risk_level 
          FROM threat_scans t2 
          WHERE t2.sector_id = t1.sector_id
          ORDER BY created_at DESC 
          LIMIT 1
        ) as latest_risk
       FROM threat_scans t1
       GROUP BY sector_id
       ORDER BY last_scan DESC`
    ).all<{
      sector_id: string;
      last_scan: string;
      threats: number;
      latest_risk: string;
    }>();

    const sector_status = (sectorRows.results || []).map((row) => {
      let status: "alert" | "warning" | "normal" = "normal";
      if (row.latest_risk === "HIGH") status = "alert";
      else if (row.latest_risk === "MEDIUM") status = "warning";

      return {
        name: row.sector_id,
        status,
        threats: row.threats || 0,
        last_scan: row.last_scan,
      };
    });

    return c.json({
      stats: {
        scans_today: statsResult?.scans_today || 0,
        active_threats: statsResult?.active_threats || 0,
        sectors_online: statsResult?.sectors_online || 0,
        officers_active: statsResult?.officers_active || 0,
      },
      recent_alerts: recent_alerts || [],
      sector_status: sector_status || [],
    });
  } catch (error) {
    console.error("Admin summary fetch error:", error);
    return c.json({ error: "Failed to fetch admin summary" }, 500);
  }
});

threatRoutes.get("/sectors", async (c) => {
  try {
    const db = c.env.DB;
    const result = await db.prepare("SELECT * FROM sectors ORDER BY name ASC").all();
    return c.json({ sectors: result.results });
  } catch (error) {
    console.error("Sectors fetch error:", error);
    return c.json({ error: "Failed to fetch sectors" }, 500);
  }
});

threatRoutes.post("/sectors", async (c) => {
  try {
    const { name, location, username, password } = await c.req.json();
    const db = c.env.DB;
    await db.prepare("INSERT INTO sectors (name, location, username, password) VALUES (?, ?, ?, ?)")
      .bind(name, location || "N/A", username, password)
      .run();
    return c.json({ success: true });
  } catch (error) {
    console.error("Sector creation error:", error);
    return c.json({ error: "Failed to create sector" }, 500);
  }
});

threatRoutes.get("/risk-overview", async (c) => {
  try {
    const db = c.env.DB;
    const currentRows = await db.prepare(
      `SELECT sector_id, AVG(threat_score) as avg_score
       FROM threat_scans
       WHERE created_at >= datetime('now','-24 hours')
       GROUP BY sector_id`
    ).all<{ sector_id: string; avg_score: number | null }>();

    const previousRows = await db.prepare(
      `SELECT sector_id, AVG(threat_score) as avg_score
       FROM threat_scans
       WHERE created_at >= datetime('now','-48 hours')
         AND created_at < datetime('now','-24 hours')
       GROUP BY sector_id`
    ).all<{ sector_id: string; avg_score: number | null }>();

    const previousMap = new Map<string, number>();
    for (const row of previousRows.results || []) {
      previousMap.set(row.sector_id, Math.round(row.avg_score || 0));
    }

    const overview = (currentRows.results || []).map((row) => {
      const current = Math.round(row.avg_score || 0);
      const previous = previousMap.get(row.sector_id) ?? current;
      const delta = current - previous;
      const trend = delta > 2 ? "up" : delta < -2 ? "down" : "stable";

      return {
        sector: row.sector_id,
        current,
        previous,
        trend,
      };
    });

    return c.json({ sectors: overview });
  } catch (error) {
    console.error("Risk overview error:", error);
    return c.json({ error: "Failed to fetch risk overview" }, 500);
  }
});

threatRoutes.get("/status", (c) => {
  return c.json({
    status: "operational",
    service: "AEGIS Threat Detection API",
    version: "2.4.1",
    timestamp: new Date().toISOString(),
  });
});

export default threatRoutes;

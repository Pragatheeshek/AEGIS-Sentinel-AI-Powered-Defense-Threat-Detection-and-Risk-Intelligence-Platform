import z from "zod";

export const RiskLevelSchema = z.enum(["LOW", "MEDIUM", "HIGH"]);

export const SurveillanceDataSchema = z.object({
  radar_signal: z.number().min(0).max(100),
  object_speed: z.number().min(0).max(150),
  encryption_match: z.number().int().min(0).max(1),
  previous_incident: z.number().int().min(0).max(1),
  location_risk: z.number().int().min(1).max(3),
  border_distance: z.number().min(0).max(200).optional(),
  movement_pattern: z
    .enum(["linear", "loitering", "zigzag", "hovering", "unknown"])
    .optional(),
  time_of_detection: z.number().min(0).max(23).optional(),
  threat_report: z.string().max(2000).optional(),
  sector_id: z.string().optional(),
  officer_name: z.string().optional(),
});

export const ThreatAnalysisSchema = z.object({
  risk_level: RiskLevelSchema,
  threat_score: z.number(),
  suggestions: z.array(z.string()),
  raw_score: z.number(),
  confidence: z.number(),
  model_version: z.string(),
  threat_type: z.string(),
  anomaly_score: z.number(),
  recommendations: z.array(z.string()),
  matched_pattern: z.string().optional(),
  timestamp: z.string(),
});

export type RiskLevel = z.infer<typeof RiskLevelSchema>;
export type SurveillanceData = z.infer<typeof SurveillanceDataSchema>;
export type ThreatAnalysis = z.infer<typeof ThreatAnalysisSchema>;

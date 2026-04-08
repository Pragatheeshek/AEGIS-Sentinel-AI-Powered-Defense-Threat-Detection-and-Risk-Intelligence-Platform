import { AlertTriangle, CheckCircle, AlertCircle, Shield } from "lucide-react";
import type { ThreatAnalysis } from "@/shared/types";

interface ThreatCardProps {
  result: ThreatAnalysis;
}

export default function ThreatCard({ result }: ThreatCardProps) {
  const {
    risk_level,
    threat_score,
    suggestions,
    confidence,
    model_version,
    threat_type,
    anomaly_score,
  } = result;
  const confidenceLabel =
    typeof confidence === "number" ? `${Math.round(confidence * 100)}%` : "N/A";
  const anomalyLabel =
    typeof anomaly_score === "number"
      ? `${Math.round(anomaly_score * 100)}%`
      : "N/A";

  const config = {
    HIGH: {
      icon: AlertTriangle,
      bgClass: "bg-red-500/10 border-red-500/50",
      textClass: "text-red-400",
      glowClass: "glow-red",
      barClass: "bg-red-500",
      label: "HIGH THREAT",
    },
    MEDIUM: {
      icon: AlertCircle,
      bgClass: "bg-amber-500/10 border-amber-500/50",
      textClass: "text-amber-400",
      glowClass: "glow-amber",
      barClass: "bg-amber-500",
      label: "MEDIUM THREAT",
    },
    LOW: {
      icon: CheckCircle,
      bgClass: "bg-emerald-500/10 border-emerald-500/50",
      textClass: "text-emerald-400",
      glowClass: "glow-green",
      barClass: "bg-emerald-500",
      label: "LOW THREAT",
    },
  };

  const { icon: Icon, bgClass, textClass, glowClass, barClass, label } =
    config[risk_level];

  return (
    <div
      className={`relative overflow-hidden rounded-lg border-2 ${bgClass} ${glowClass} p-6`}
    >
      {/* Scan line effect */}
      <div className="absolute inset-0 scan-line pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${bgClass}`}>
            <Icon className={`w-6 h-6 ${textClass}`} />
          </div>
          <div>
            <h3 className={`font-display font-bold text-lg ${textClass}`}>
              {label}
            </h3>
            <p className="text-xs text-muted-foreground font-mono">
              ANALYSIS COMPLETE
            </p>
            <div className="text-xs text-muted-foreground font-mono flex items-center gap-3 mt-1">
              <span>CONF {confidenceLabel}</span>
              {model_version ? <span>MODEL {model_version}</span> : null}
            </div>
            <div className="text-xs text-muted-foreground font-mono flex items-center gap-3 mt-1">
              <span>TYPE {threat_type}</span>
              <span>ANOM {anomalyLabel}</span>
            </div>
          </div>
        </div>
        <Shield className={`w-8 h-8 ${textClass} opacity-30`} />
      </div>

      {/* Threat Score */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-muted-foreground">THREAT SCORE</span>
          <span className={`font-mono font-bold text-2xl ${textClass}`}>
            {threat_score}
          </span>
        </div>
        <div className="h-3 bg-secondary rounded-full overflow-hidden">
          <div
            className={`h-full ${barClass} transition-all duration-1000 ease-out`}
            style={{ width: `${threat_score}%` }}
          />
        </div>
        <div className="flex justify-between mt-1 text-xs text-muted-foreground font-mono">
          <span>0</span>
          <span>50</span>
          <span>100</span>
        </div>
      </div>

      {/* Suggested Actions */}
      <div>
        <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${barClass} threat-pulse`} />
          RECOMMENDED ACTIONS
        </h4>
        <ul className="space-y-2">
          {suggestions.map((suggestion, index) => (
            <li
              key={index}
              className="flex items-start gap-3 text-sm text-muted-foreground"
            >
              <span className={`font-mono ${textClass}`}>
                {String(index + 1).padStart(2, "0")}
              </span>
              <span>{suggestion}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

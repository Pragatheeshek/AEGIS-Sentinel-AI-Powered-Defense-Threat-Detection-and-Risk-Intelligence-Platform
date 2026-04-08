import { useEffect, useState } from "react";
import Navbar from "@/react-app/components/Navbar";
import { Activity, TrendingUp, TrendingDown, Minus } from "lucide-react";

interface SectorRisk {
  sector: string;
  current: number;
  previous: number;
  trend: "up" | "down" | "stable";
}

const getRiskColor = (score: number) => {
  if (score >= 70) return "text-red-400";
  if (score >= 40) return "text-amber-400";
  return "text-emerald-400";
};

const getRiskBg = (score: number) => {
  if (score >= 70) return "bg-red-500";
  if (score >= 40) return "bg-amber-500";
  return "bg-emerald-500";
};

export default function RiskAnalysis() {
  const [riskData, setRiskData] = useState<SectorRisk[]>([]);

  useEffect(() => {
    const loadOverview = async () => {
      try {
        const response = await fetch("/api/threat/risk-overview");
        if (!response.ok) return;
        const data = await response.json();
        setRiskData(data.sectors ?? []);
      } catch (error) {
        console.error("Failed to fetch risk overview:", error);
      }
    };

    loadOverview();
  }, []);

  const avgRisk = riskData.length
    ? Math.round(riskData.reduce((sum, d) => sum + d.current, 0) / riskData.length)
    : 0;
  const highRiskCount = riskData.filter((d) => d.current >= 70).length;
  const mediumRiskCount = riskData.filter(
    (d) => d.current >= 40 && d.current < 70
  ).length;
  const lowRiskCount = riskData.filter((d) => d.current < 40).length;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-display font-bold text-2xl tracking-wide flex items-center gap-3">
            <Activity className="w-7 h-7 text-primary" />
            RISK ANALYSIS OVERVIEW
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Aggregate threat assessment across all monitored sectors
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-card border border-border rounded-lg p-5">
            <p className="text-sm text-muted-foreground mb-2">
              AVERAGE RISK SCORE
            </p>
            <p className={`text-4xl font-bold font-mono ${getRiskColor(avgRisk)}`}>
              {avgRisk}
            </p>
          </div>
          <div className="bg-card border border-border rounded-lg p-5">
            <p className="text-sm text-muted-foreground mb-2">HIGH RISK SECTORS</p>
            <p className="text-4xl font-bold font-mono text-red-400">
              {highRiskCount}
            </p>
          </div>
          <div className="bg-card border border-border rounded-lg p-5">
            <p className="text-sm text-muted-foreground mb-2">
              MEDIUM RISK SECTORS
            </p>
            <p className="text-4xl font-bold font-mono text-amber-400">
              {mediumRiskCount}
            </p>
          </div>
          <div className="bg-card border border-border rounded-lg p-5">
            <p className="text-sm text-muted-foreground mb-2">LOW RISK SECTORS</p>
            <p className="text-4xl font-bold font-mono text-emerald-400">
              {lowRiskCount}
            </p>
          </div>
        </div>

        {/* Risk Distribution Chart */}
        <div className="bg-card border border-border rounded-lg p-6 mb-8">
          <h2 className="font-display font-semibold text-lg mb-6">
            SECTOR RISK DISTRIBUTION
          </h2>
          <div className="space-y-4">
            {riskData.length === 0 ? (
              <div className="text-sm text-muted-foreground text-center py-6">
                No sector risk data available yet
              </div>
            ) : (
              riskData.map((sector) => (
                <div key={sector.sector} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-primary w-24">
                        {sector.sector}
                      </span>
                      <span
                        className={`font-mono font-bold ${getRiskColor(
                          sector.current
                        )}`}
                      >
                        {sector.current}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      {sector.trend === "up" ? (
                        <TrendingUp className="w-4 h-4 text-red-400" />
                      ) : sector.trend === "down" ? (
                        <TrendingDown className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Minus className="w-4 h-4 text-muted-foreground" />
                      )}
                      <span className="text-muted-foreground font-mono">
                        prev: {sector.previous}
                      </span>
                    </div>
                  </div>
                  <div className="h-3 bg-secondary rounded-full overflow-hidden">
                    <div
                      className={`h-full ${getRiskBg(sector.current)} transition-all duration-500`}
                      style={{ width: `${sector.current}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Risk Level Legend */}
        <div className="bg-card border border-border rounded-lg p-6">
          <h2 className="font-display font-semibold text-lg mb-4">
            RISK LEVEL CLASSIFICATION
          </h2>
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="flex items-center gap-3 p-3 bg-red-500/10 rounded-lg">
              <div className="w-4 h-4 bg-red-500 rounded" />
              <div>
                <p className="text-red-400 font-semibold">HIGH (70-100)</p>
                <p className="text-sm text-muted-foreground">
                  Immediate action required
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-amber-500/10 rounded-lg">
              <div className="w-4 h-4 bg-amber-500 rounded" />
              <div>
                <p className="text-amber-400 font-semibold">MEDIUM (40-69)</p>
                <p className="text-sm text-muted-foreground">
                  Enhanced monitoring
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-emerald-500/10 rounded-lg">
              <div className="w-4 h-4 bg-emerald-500 rounded" />
              <div>
                <p className="text-emerald-400 font-semibold">LOW (0-39)</p>
                <p className="text-sm text-muted-foreground">
                  Normal operations
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

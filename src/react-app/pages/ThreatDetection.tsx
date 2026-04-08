import { useState, useCallback, useEffect } from "react";
import Navbar from "@/react-app/components/Navbar";
import ThreatCard from "@/react-app/components/ThreatCard";
import { useAuth } from "@/react-app/context/AuthContext";
import { Radar, RefreshCw, Activity } from "lucide-react";
import type { SurveillanceData, ThreatAnalysis } from "@/shared/types";

export default function ThreatDetection() {
  const { user } = useAuth();
  const [result, setResult] = useState<ThreatAnalysis | null>(null);
  const [isAutoMode, setIsAutoMode] = useState(false);
  const [allRecentThreats, setAllRecentThreats] = useState<ThreatAnalysis[]>([]);

  const fetchData = useCallback(async () => {
    try {
      const sectorParam = user?.role === "admin" ? "" : `&sector_id=${encodeURIComponent(user?.sector || "")}`;
      const response = await fetch(`/api/threat/history?limit=15${sectorParam}`);
      if (response.ok) {
        const data = await response.json();
        setAllRecentThreats(data.scans || []);
      }
    } catch (error) {
      console.error("Failed to fetch all threats:", error);
    }
  }, [user?.role, user?.sector]);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, [fetchData]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isAutoMode) {
      interval = setInterval(async () => {
        const sources = ["satellite", "radar", "surveillance", "signal"];
        const source = sources[Math.floor(Math.random() * sources.length)];
        const msgs = [
          "Technical breach detected. Unauthorized link established.",
          "Maintenance complete. All systems nominal.",
          "Unidentified signal frequency spike detected.",
          "Stealth signature ACQUIRING in Sector ALPHA-7.",
        ];
        
        const payload = {
          radar_signal: 50,
          object_speed: 75,
          encryption_match: 0,
          previous_incident: 0,
          location_risk: 1,
          data_source: source,
          raw_message: msgs[Math.floor(Math.random() * msgs.length)],
          signal_frequency: Math.random() * 40,
          signal_strength: -100 + Math.random() * 80,
          sector_id: user?.sector || "ALPHA-7",
          officer_name: "AI_AUTO_PILOT",
        };

        try {
          const res = await fetch("http://localhost:8000/predict", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          if (res.ok) {
            const data = await res.json();
            setResult(data);
          }
        } catch (e) {
          console.error("Auto-feed error:", e);
        }
      }, 5000);
    }
    return () => clearInterval(interval);
  }, [isAutoMode, user?.sector]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4">
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all ${
              isAutoMode 
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400" 
                : "bg-secondary/50 border-border text-muted-foreground"
            }`}>
              <RefreshCw className={`w-4 h-4 ${isAutoMode ? "animate-spin" : ""}`} />
              <span className="text-xs font-mono font-bold uppercase tracking-wider">
                {isAutoMode ? "AUTO-FEED ACTIVE" : "MANUAL MODE"}
              </span>
              <button 
                onClick={() => setIsAutoMode(!isAutoMode)}
                className={`ml-2 px-2 py-0.5 rounded text-[10px] font-bold border ${
                  isAutoMode 
                    ? "bg-emerald-500 text-white border-emerald-600" 
                    : "bg-primary/20 text-primary border-primary/30"
                }`}
              >
                {isAutoMode ? "STOP" : "START AUTO"}
              </button>
            </div>
            <h1 className="font-display font-bold text-2xl tracking-wide flex items-center gap-3">
              <Radar className="w-7 h-7 text-primary" />
              THREAT DETECTION
            </h1>
          </div>
          <p className="text-muted-foreground text-sm mt-1">
            {user?.role === "admin" 
              ? "Global monitoring of automated telemetry feeds from all sectors" 
              : `Real-time intelligence feed for Sector ${user?.sector}`}
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          <div className="bg-card border border-border rounded-lg p-6">
            <h2 className="font-display font-semibold text-lg mb-6 flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary" />
              {user?.role === "admin" ? "LIVE THREAT FEED (ALL SECTORS)" : `LIVE THREAT FEED (SECTOR ${user?.sector})`}
            </h2>
            <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
              {allRecentThreats.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground italic">
                  No active threats detected...
                </div>
              ) : (
                allRecentThreats.map((threat: any) => (
                  <div 
                    key={threat.id} 
                    className={`p-4 rounded-lg border transition-all hover:border-primary/50 ${
                      threat.risk_level === "HIGH" ? "bg-red-500/5 border-red-500/20" : "bg-secondary/30 border-border"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded uppercase">
                          {threat.sector_id}
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          threat.risk_level === "HIGH" ? "bg-red-500 text-white" : "bg-secondary text-muted-foreground"
                        }`}>
                          {threat.risk_level}
                        </span>
                      </div>
                      <span className="text-[10px] text-muted-foreground font-mono">
                        {new Date(threat.created_at).toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="text-xs font-medium mb-1 truncate">{threat.raw_message || "Automated telemetry scan"}</p>
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-1 bg-secondary rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${threat.risk_level === "HIGH" ? "bg-red-500" : "bg-primary"}`}
                          style={{ width: `${threat.threat_score}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-mono text-muted-foreground">{threat.threat_score}%</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Results Panel */}
          <div>
            <h2 className="font-display font-semibold text-lg mb-6 flex items-center gap-2">
              <Radar className="w-5 h-5 text-primary animate-pulse" />
              ANALYSIS RESULTS
            </h2>

            {result ? (
              <ThreatCard result={result} />
            ) : (
              <div className="bg-card border border-border border-dashed rounded-lg p-12 text-center">
                <Radar className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
                <p className="text-muted-foreground">
                  Enter surveillance data and initiate analysis to view threat
                  assessment results.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router";
import Navbar from "@/react-app/components/Navbar";
import { useAuth } from "@/react-app/context/AuthContext";
import { Button } from "@/react-app/components/ui/button";
import {
  Shield,
  Radar,
  AlertTriangle,
  Activity,
  Clock,
  ArrowRight,
  RefreshCw,
} from "lucide-react";

interface ThreatScan {
  id: number;
  sector_id: string;
  risk_level: string;
  threat_score: number;
  created_at: string;
  data_source?: string;
  signal_frequency?: number;
  signal_strength?: number;
  breach_type?: string;
  raw_message?: string;
  detected_keywords?: string;
}

interface SectorStats {
  scans_today: number;
  active_threats: number;
  avg_risk_score: number;
}

function getStatusFromRisk(risk: string): string {
  if (risk === "HIGH") return "Flagged";
  if (risk === "MEDIUM") return "Monitoring";
  return "Clear";
}

function formatTime(dateStr: string): string {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return "Unknown";
  return date.toLocaleTimeString("en-US", { hour12: false });
}

export default function SectorDashboard() {
  const { user } = useAuth();
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString());
  const [recentScans, setRecentScans] = useState<ThreatScan[]>([]);
  const [stats, setStats] = useState<SectorStats>({ scans_today: 0, active_threats: 0, avg_risk_score: 0 });
  const [loading, setLoading] = useState(true);
  const lastScanLabel = recentScans.length > 0 ? formatTime(recentScans[0].created_at) : "No scans";

  const fetchData = useCallback(async () => {
    try {
      const sectorId = user?.sector;
      const sectorParam = sectorId ? `&sector_id=${encodeURIComponent(sectorId)}` : "";
      const statsParam = sectorId ? `?sector_id=${encodeURIComponent(sectorId)}` : "";
      const [historyRes, statsRes] = await Promise.all([
        fetch(`/api/threat/history?limit=10${sectorParam}`),
        fetch(`/api/threat/stats${statsParam}`),
      ]);
      
      if (historyRes.ok) {
        const historyData = await historyRes.json();
        setRecentScans(historyData.scans || []);
      }
      
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData);
      }
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error);
    } finally {
      setLoading(false);
    }
  }, [user?.sector]);

  useEffect(() => {
    fetchData();
    
    // Update clock every second
    const clockInterval = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString());
    }, 1000);
    
    // Refresh data every 10 seconds
    const dataInterval = setInterval(fetchData, 10000);
    
    return () => {
      clearInterval(clockInterval);
      clearInterval(dataInterval);
    };
  }, [fetchData]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display font-bold text-2xl tracking-wide flex items-center gap-3">
              <Shield className="w-7 h-7 text-primary" />
              SECTOR DASHBOARD
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Monitoring station for{" "}
              <span className="text-primary font-mono">{user?.sector}</span>
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="w-4 h-4" />
              <span className="font-mono">{currentTime}</span>
            </div>
            <Link to="/threat-detection">
              <Button className="font-display tracking-wider">
                <Radar className="w-4 h-4 mr-2" />
                LIVE MONITOR
              </Button>
            </Link>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              <Radar className="w-4 h-4" />
              <span className="text-xs">SCANS TODAY</span>
            </div>
            <p className="text-3xl font-bold font-mono">{stats.scans_today}</p>
          </div>
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span className="text-xs">ACTIVE THREATS</span>
            </div>
            <p className="text-3xl font-bold font-mono text-amber-400">
              {stats.active_threats}
            </p>
          </div>
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              <Activity className="w-4 h-4" />
              <span className="text-xs">AVG RISK SCORE</span>
            </div>
            <p className="text-3xl font-bold font-mono">{stats.avg_risk_score}</p>
          </div>
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              <Shield className="w-4 h-4 text-emerald-400" />
              <span className="text-xs">LAST SCAN</span>
            </div>
            <p className="text-3xl font-bold font-mono text-emerald-400">
              {lastScanLabel}
            </p>
          </div>
        </div>

        {/* Recent Scans Table */}
        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display font-semibold text-lg flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" />
              RECENT SCANS
            </h2>
            <div className="flex items-center gap-4">
              <button
                onClick={fetchData}
                className="text-muted-foreground hover:text-primary transition-colors"
                title="Refresh"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              </button>
              <Link
                to="/threat-detection"
                className="text-primary text-sm flex items-center gap-1 hover:underline"
              >
                View live monitor <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="overflow-x-auto">
            {loading && recentScans.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2" />
                <p>Loading scan history...</p>
              </div>
            ) : recentScans.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Radar className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>No scans recorded yet</p>
                <Link to="/threat-detection" className="text-primary text-sm hover:underline mt-2 inline-block">
                  Run your first threat analysis
                </Link>
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-muted-foreground border-b border-border">
                    <th className="pb-3 font-medium">TIME</th>
                    <th className="pb-3 font-medium">SOURCE</th>
                    <th className="pb-3 font-medium">DATA FEED / FREQUENCY</th>
                    <th className="pb-3 font-medium">AUTOMATED RISK ANALYSIS</th>
                    <th className="pb-3 font-medium">KEYWORDS DETECTED</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {recentScans.map((scan) => (
                    <tr key={scan.id} className="hover:bg-secondary/20 transition-colors">
                      <td className="py-4 font-mono text-muted-foreground">
                        {formatTime(scan.created_at)}
                      </td>
                      <td className="py-4">
                        <span className={`inline-flex items-center gap-1 text-[10px] font-mono uppercase px-2 py-0.5 rounded border ${
                          scan.raw_message?.toLowerCase().includes("gun") || scan.raw_message?.toLowerCase().includes("armed") 
                            ? "bg-red-500/20 text-red-400 border-red-500/30" :
                          scan.raw_message?.toLowerCase().includes("spike") || scan.raw_message?.toLowerCase().includes("jamming")
                            ? "bg-amber-500/20 text-amber-400 border-amber-500/30" :
                          scan.raw_message?.toLowerCase().includes("interupted") || scan.raw_message?.toLowerCase().includes("evading")
                            ? "bg-purple-500/20 text-purple-400 border-purple-500/30" :
                          "bg-primary/10 text-primary border-primary/20"
                        }`}>
                          {scan.raw_message?.toLowerCase().includes("gun") ? "IMAGE_INTEL" :
                           scan.raw_message?.toLowerCase().includes("spike") ? "RADIO_INTEL" :
                           scan.raw_message?.toLowerCase().includes("interupted") ? "RADAR_INTEL" :
                           (scan.data_source || "RADAR")}
                        </span>
                      </td>
                      <td className="py-4">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground">FREQ:</span>
                            <span className={`font-mono text-xs ${
                              (scan.signal_frequency || 0) > 30 ? "text-red-400 animate-pulse" : 
                              (scan.signal_frequency || 0) > 15 ? "text-amber-400" : "text-emerald-400"
                            }`}>
                              {(scan.signal_frequency || 0).toFixed(2)} GHz
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground">MSG:</span>
                            <span className="text-xs italic truncate max-w-[150px]" title={scan.raw_message || "No message data"}>
                              {scan.raw_message || "SYSTEM_NORMAL"}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="py-4">
                        <div className="flex flex-col gap-2">
                          <span
                            className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-2 py-0.5 rounded w-fit ${
                              scan.risk_level === "HIGH"
                                ? "bg-red-500/20 text-red-400 border border-red-500/30"
                                : scan.risk_level === "MEDIUM"
                                ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                                : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                            }`}
                          >
                            {scan.risk_level} ALERT
                          </span>
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-1.5 bg-secondary rounded-full overflow-hidden min-w-[80px]">
                              <div
                                className={`h-full ${
                                  scan.risk_level === "HIGH"
                                    ? "bg-red-500"
                                    : scan.risk_level === "MEDIUM"
                                    ? "bg-amber-500"
                                    : "bg-emerald-500"
                                }`}
                                style={{ width: `${scan.threat_score}%` }}
                              />
                            </div>
                            <span className="text-[10px] font-mono">{scan.threat_score}%</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-4">
                        <div className="flex flex-wrap gap-1">
                          {scan.detected_keywords ? (
                            JSON.parse(scan.detected_keywords.replace(/'/g, '"')).map((kw: string) => (
                              <span key={kw} className="text-[10px] bg-destructive/10 text-destructive border border-destructive/20 px-1.5 rounded uppercase font-bold">
                                {kw}
                              </span>
                            ))
                          ) : (
                            <span className="text-[10px] text-muted-foreground italic">None detected</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

import { useEffect, useState } from "react";
import Navbar from "@/react-app/components/Navbar";
import {
  Shield,
  Radar,
  AlertTriangle,
  Activity,
  Users,
  MapPin,
} from "lucide-react";

interface AdminStats {
  active_threats: number;
  sectors_online: number;
  officers_active: number;
  scans_today: number;
}

interface RecentAlert {
  id: number;
  sector: string;
  level: "LOW" | "MEDIUM" | "HIGH";
  created_at: string;
  description: string;
}

interface SectorStatus {
  name: string;
  status: "alert" | "warning" | "normal";
  threats: number;
  last_scan: string;
}

const formatTimeAgo = (dateStr: string) => {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return "unknown";
  const diffMs = Date.now() - date.getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats>({
    active_threats: 0,
    sectors_online: 0,
    officers_active: 0,
    scans_today: 0,
  });
  const [recentAlerts, setRecentAlerts] = useState<RecentAlert[]>([]);
  const [sectorStatus, setSectorStatus] = useState<SectorStatus[]>([]);

  const statsCards = [
    {
      label: "Active Threats (Auto)",
      value: stats.active_threats.toLocaleString(),
      change: "Auto Feed",
      icon: AlertTriangle,
      color: "text-red-400",
      bgColor: "bg-red-500/10",
    },
    {
      label: "Sectors Online (Auto)",
      value: stats.sectors_online.toLocaleString(),
      change: "Auto Feed",
      icon: MapPin,
      color: "text-emerald-400",
      bgColor: "bg-emerald-500/10",
    },
    {
      label: "Officers Active (Auto)",
      value: stats.officers_active.toLocaleString(),
      change: "Auto Feed",
      icon: Users,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      label: "Scans Today (Auto)",
      value: stats.scans_today.toLocaleString(),
      change: "Auto Feed",
      icon: Radar,
      color: "text-amber-400",
      bgColor: "bg-amber-500/10",
    },
  ];

  useEffect(() => {
    const loadSummary = async () => {
      try {
        const response = await fetch("/api/threat/admin-summary");
        if (!response.ok) return;
        const data = await response.json();
        setStats(data.stats ?? {
          active_threats: 0,
          sectors_online: 0,
          officers_active: 0,
          scans_today: 0,
        });
        setRecentAlerts(data.recent_alerts ?? []);
        setSectorStatus(data.sector_status ?? []);
      } catch (error) {
        console.error("Failed to fetch admin summary:", error);
      }
    };

    loadSummary();
    const interval = setInterval(loadSummary, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display font-bold text-2xl tracking-wide flex items-center gap-3">
              <Shield className="w-7 h-7 text-primary" />
                DEFENSE INTELLIGENCE SYSTEM
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Automated command overview from satellite, surveillance, and radar feeds
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Activity className="w-4 h-4 text-emerald-400 animate-pulse" />
            <span className="text-emerald-400 font-mono">SYSTEM ONLINE</span>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statsCards.map(({ label, value, change, icon: Icon, color, bgColor }) => (
            <div
              key={label}
              className="bg-card border border-border rounded-lg p-5 hover:border-primary/50 transition-colors"
            >
              <div className="flex items-center justify-between mb-3">
                <div className={`p-2 rounded-lg ${bgColor}`}>
                  <Icon className={`w-5 h-5 ${color}`} />
                </div>
                <span className="text-xs text-muted-foreground font-mono">
                  {change}
                </span>
              </div>
              <p className="text-2xl font-bold font-mono">{value}</p>
              <p className="text-sm text-muted-foreground">{label}</p>
            </div>
          ))}
        </div>
        <div className="text-xs text-muted-foreground font-mono mb-8">
          Auto-ingested telemetry from satellite imagery, surveillance feeds, and radar signals.
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Recent Alerts */}
          <div className="bg-card border border-border rounded-lg p-6">
            <h2 className="font-display font-semibold text-lg mb-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-400" />
              RECENT ALERTS
            </h2>
            <div className="space-y-3">
              {recentAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className="flex items-start gap-4 p-3 bg-secondary/30 rounded-lg"
                >
                  <div
                    className={`w-2 h-2 rounded-full mt-2 ${
                      alert.level === "HIGH"
                        ? "bg-red-500 threat-pulse"
                        : alert.level === "MEDIUM"
                        ? "bg-amber-500"
                        : "bg-emerald-500"
                    }`}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-sm text-primary">
                        {alert.sector}
                      </span>
                      <span
                        className={`text-xs font-semibold px-2 py-0.5 rounded ${
                          alert.level === "HIGH"
                            ? "bg-red-500/20 text-red-400"
                            : alert.level === "MEDIUM"
                            ? "bg-amber-500/20 text-amber-400"
                            : "bg-emerald-500/20 text-emerald-400"
                        }`}
                      >
                        {alert.level}
                      </span>
                    </div>
                    <p className="text-sm text-foreground mt-1 truncate">
                      {alert.description}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {formatTimeAgo(alert.created_at)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Sector Status */}
          <div className="bg-card border border-border rounded-lg p-6">
            <h2 className="font-display font-semibold text-lg mb-4 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-primary" />
              SECTOR STATUS
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-muted-foreground border-b border-border">
                    <th className="pb-3 font-medium">SECTOR</th>
                    <th className="pb-3 font-medium">STATUS</th>
                    <th className="pb-3 font-medium">THREATS</th>
                    <th className="pb-3 font-medium">LAST SCAN</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {sectorStatus.map((sector) => (
                    <tr key={sector.name} className="hover:bg-secondary/20">
                      <td className="py-3 font-mono text-primary">
                        {sector.name}
                      </td>
                      <td className="py-3">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2 py-1 rounded ${
                            sector.status === "alert"
                              ? "bg-red-500/20 text-red-400"
                              : sector.status === "warning"
                              ? "bg-amber-500/20 text-amber-400"
                              : "bg-emerald-500/20 text-emerald-400"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              sector.status === "alert"
                                ? "bg-red-400"
                                : sector.status === "warning"
                                ? "bg-amber-400"
                                : "bg-emerald-400"
                            }`}
                          />
                          {sector.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-3 font-mono">
                        {sector.threats > 0 ? (
                          <span className="text-red-400">{sector.threats}</span>
                        ) : (
                          <span className="text-muted-foreground">0</span>
                        )}
                      </td>
                      <td className="py-3 text-muted-foreground">
                        {formatTimeAgo(sector.last_scan)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

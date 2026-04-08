import { useState, useEffect } from "react";
import Navbar from "@/react-app/components/Navbar";
import { useAuth } from "@/react-app/context/AuthContext";
import { Users, MapPin, Plus, Shield, Trash2 } from "lucide-react";
import { Button } from "@/react-app/components/ui/button";
import { Input } from "@/react-app/components/ui/input";

export default function SectorManagement() {
  const { user } = useAuth();
  const [sectors, setSectors] = useState<any[]>([]);
  const [newSectorName, setNewSectorName] = useState("");
  const [newSectorUsername, setNewSectorUsername] = useState("");
  const [newSectorPassword, setNewSectorPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const fetchSectors = async () => {
    try {
      const response = await fetch("/api/threat/sectors");
      if (response.ok) {
        const data = await response.json();
        setSectors(data.sectors || []);
      }
    } catch (error) {
      console.error("Failed to fetch sectors:", error);
    }
  };

  useEffect(() => {
    fetchSectors();
  }, []);

  const handleCreateSector = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSectorName || !newSectorUsername || !newSectorPassword || isLoading) return;

    setIsLoading(true);
    try {
      const response = await fetch("/api/threat/sectors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          name: newSectorName, 
          location: "N/A", 
          username: newSectorUsername, 
          password: newSectorPassword 
        }),
      });

      if (response.ok) {
        setNewSectorName("");
        setNewSectorUsername("");
        setNewSectorPassword("");
        await fetchSectors();
        alert("Sector created successfully!");
      } else {
        const err = await response.json();
        alert(`Failed to create sector: ${err.error || "Unknown error"}`);
      }
    } catch (error) {
      console.error("Failed to create sector:", error);
      alert("Network error. Please check if the backend is running.");
    } finally {
      setIsLoading(false);
    }
  };

  if (user?.role !== "admin") {
    return <div className="p-8 text-center text-destructive font-bold">ACCESS DENIED</div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="font-display font-bold text-2xl tracking-wide flex items-center gap-3">
            <Users className="w-7 h-7 text-primary" />
            SECTOR MANAGEMENT
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Admin console for registering and monitoring intelligence sectors
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Create New Sector */}
          <div className="bg-card border border-border rounded-lg p-6 h-fit">
            <h2 className="text-sm font-semibold text-primary uppercase tracking-widest mb-6 flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Add New Sector
            </h2>
            <form onSubmit={handleCreateSector} className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-mono text-muted-foreground uppercase">Sector ID / Name</label>
                <Input 
                  type="text" 
                  value={newSectorName}
                  onChange={(e) => setNewSectorName(e.target.value)}
                  placeholder="e.g. ECHO-5"
                  className="bg-secondary/50 border-border font-mono"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-mono text-muted-foreground uppercase">Login Username</label>
                <Input 
                  type="text" 
                  value={newSectorUsername}
                  onChange={(e) => setNewSectorUsername(e.target.value)}
                  placeholder="e.g. sector_echo5"
                  className="bg-secondary/50 border-border font-mono"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-mono text-muted-foreground uppercase">Access Password</label>
                <Input 
                  type="password" 
                  value={newSectorPassword}
                  onChange={(e) => setNewSectorPassword(e.target.value)}
                  placeholder="••••••••"
                  className="bg-secondary/50 border-border font-mono"
                  required
                />
              </div>
              <Button 
                type="submit"
                className="w-full font-display uppercase tracking-widest"
                disabled={isLoading}
              >
                {isLoading ? "PROVISIONING..." : "CREATE SECTOR"}
              </Button>
            </form>
          </div>

          {/* Sector Registry */}
          <div className="lg:col-span-2 bg-card border border-border rounded-lg p-6">
            <h2 className="text-sm font-semibold text-primary uppercase tracking-widest mb-6 flex items-center gap-2">
              <Shield className="w-4 h-4" />
              Active Sectors Registry
            </h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {sectors.length === 0 ? (
                <div className="col-span-full py-12 text-center text-muted-foreground italic border border-dashed border-border rounded-lg">
                  No sectors registered in the system.
                </div>
              ) : (
                sectors.map((s) => (
                  <div key={s.id} className="p-4 bg-secondary/30 border border-border rounded-lg flex items-center justify-between group hover:border-primary/50 transition-all">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <MapPin className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-mono font-bold text-foreground">{s.name}</p>
                        <p className="text-[10px] text-muted-foreground uppercase tracking-tighter">Status: {s.status || 'OPERATIONAL'}</p>
                        <p className="text-[10px] text-primary/70 font-mono mt-1">User: {s.username}</p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Siren, Car, TrendingUp, AlertTriangle, ChevronDown, BarChart3, Search, Volume2, VolumeX, ArrowUp, Podcast } from "lucide-react";
import { useArea, JUNCTIONS, type JunctionId } from "@/context/AreaContext";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { areaTrafficData } from "@/data/areaTrafficData";
import { Helmet } from "react-helmet";

const DIRECTIONS = ["north", "south", "east", "west"] as const;
type Dir = (typeof DIRECTIONS)[number];

interface LaneStats {
  waiting: number;
  incoming: number;
  queue: number;
  emerg: number;
}

interface LightState {
  north: "red" | "yellow" | "green";
  south: "red" | "yellow" | "green";
  east: "red" | "yellow" | "green";
  west: "red" | "yellow" | "green";
}

function getQueueBasedLight(lanes: Record<Dir, LaneStats>): LightState {
  if (!lanes) {
    return { north: "red", south: "red", east: "red", west: "red" };
  }
  // Calculate scores: waiting + (queue * 2) + incoming
  const scores = DIRECTIONS.map(dir => ({
    dir,
    score: (lanes[dir]?.waiting || 0) + ((lanes[dir]?.queue || 0) * 2) + (lanes[dir]?.incoming || 0)
  }));

  // Sort by score descending
  scores.sort((a, b) => b.score - a.score);

  // Assign lights: highest -> green, second -> yellow, others -> red
  const newLights: LightState = { north: "red", south: "red", east: "red", west: "red" };
  if (scores.length > 0) newLights[scores[0].dir] = "green";
  if (scores.length > 1) newLights[scores[1].dir] = "yellow";

  return newLights;
}

function TrafficLight({ state }: { state: "red" | "yellow" | "green" }) {
  return (
    <div className="flex flex-col gap-1 bg-card p-1 rounded-md border border-border/50">
      <div className={`w-3 h-3 rounded-full ${state === "red" ? "traffic-red" : "traffic-off"}`} />
      <div className={`w-3 h-3 rounded-full ${state === "yellow" ? "traffic-yellow" : "traffic-off"}`} />
      <div className={`w-3 h-3 rounded-full ${state === "green" ? "traffic-green" : "traffic-off"}`} />
    </div>
  );
}

function genPredictionData() {
  return Array.from({ length: 12 }, (_, i) => ({
    time: `${(8 + i).toString().padStart(2, "0")}:00`,
    current: 20 + Math.floor(Math.random() * 50),
    historical: 25 + Math.floor(Math.random() * 35),
  }));
}

function DirectionHUD({ dir, stats, light, isEmergencyLane, emergencyMode }: { dir: Dir; stats: LaneStats; light: "red" | "yellow" | "green"; isEmergencyLane: boolean; emergencyMode: boolean }) {
  const safeStats = stats || { waiting: 0, incoming: 0, queue: 0, emerg: 0 };
  return (
    <div className={`glass-panel px-3 py-2 min-w-[120px] transition-all duration-300 ${isEmergencyLane && emergencyMode ? "border-emergency/60 emergency-pulse" : ""} ${emergencyMode && !isEmergencyLane ? "border-danger/40" : ""}`}>
      <div className="flex items-center justify-between mb-1.5">
        <p className="font-mono text-[10px] uppercase tracking-wider text-primary font-semibold">{dir}</p>
        <div className={`w-2 h-2 rounded-full ${light === "green" ? "traffic-green" : light === "yellow" ? "traffic-yellow" : "traffic-red"}`} />
      </div>
      {isEmergencyLane && emergencyMode && (
        <div className="flex items-center gap-1 mb-1.5">
          <ArrowUp className="w-3 h-3 text-success animate-pulse" />
          <span className="text-[9px] font-mono uppercase tracking-wider text-success font-bold">PRIORITY CLEARANCE</span>
        </div>
      )}
      <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[10px]">
        <span className="text-muted-foreground">Waiting</span>
        <span className="data-readout text-foreground font-semibold text-right">{safeStats.waiting}</span>
        <span className="text-muted-foreground">Incoming</span>
        <span className="data-readout text-foreground font-semibold text-right">{safeStats.incoming}</span>
        <span className="text-muted-foreground">Queue</span>
        <span className="data-readout text-foreground font-semibold text-right">{safeStats.queue}m</span>
        <span className="text-muted-foreground">Emerg.</span>
        <span className={`data-readout font-semibold text-right ${safeStats.emerg > 0 ? "text-emergency" : "text-muted-foreground"}`}>{safeStats.emerg}</span>
      </div>
    </div>
  );
}

// Simple beep using Web Audio API
function playBeep() {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 880;
    osc.type = "square";
    gain.gain.value = 0.08;
    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
    osc.stop(ctx.currentTime + 0.4);
  } catch { /* audio not available */ }
}

export default function Dashboard() {
  const { selectedJunction, setSelectedJunction } = useArea();
  const junctionData = JUNCTIONS.find((j) => j.id === selectedJunction) || JUNCTIONS[0];

  const [junctionSearch, setJunctionSearch] = useState("");
  const [lanes, setLanes] = useState<Record<Dir, LaneStats>>(() => {
    const initialData = areaTrafficData[selectedJunction] || {
      north: { waiting: 10, incoming: 5, queue: 30, emerg: 0 },
      south: { waiting: 15, incoming: 7, queue: 40, emerg: 0 },
      east: { waiting: 8, incoming: 3, queue: 20, emerg: 0 },
      west: { waiting: 12, incoming: 6, queue: 35, emerg: 0 }
    };
    return initialData;
  });
  const [lights, setLights] = useState<LightState>({ north: "red", south: "red", east: "red", west: "red" });
  const [emergencyMode, setEmergencyMode] = useState(false);
  const [predictive, setPredictive] = useState({ incoming: 35, comparison: 5 });
  const [soundEnabled, setSoundEnabled] = useState(false);
  const sirenInterval = useRef<NodeJS.Timeout | null>(null);
  const [emergencyDir, setEmergencyDir] = useState<Dir>("north");
  const [emergencyDirSelect, setEmergencyDirSelect] = useState<Dir>("north");

  const filteredJunctions = JUNCTIONS.filter((j) =>
    j.name.toLowerCase().includes(junctionSearch.toLowerCase()) ||
    j.id.toLowerCase().includes(junctionSearch.toLowerCase())
  );

  const predictionData = genPredictionData();

  // Load traffic data - try API first, fallback to static
  useEffect(() => {
    const loadTrafficData = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/traffic');
        if (response.ok) {
          const apiData = await response.json();
          // Assuming API returns data in the format we need
          // For now, just log it - you might need to adapt this
          console.log('API data received:', apiData);
        }
      } catch (error) {
        console.log('API not available, using static data');
      }
    };
    loadTrafficData();
  }, []);

  // Update lanes and lights when selectedJunction changes
  useEffect(() => {
    const newLanes = areaTrafficData[selectedJunction] || {
      north: { waiting: 10, incoming: 5, queue: 30, emerg: 0 },
      south: { waiting: 15, incoming: 7, queue: 40, emerg: 0 },
      east: { waiting: 8, incoming: 3, queue: 20, emerg: 0 },
      west: { waiting: 12, incoming: 6, queue: 35, emerg: 0 }
    };
    setLanes(newLanes);
    if (!emergencyMode) {
      setLights(getQueueBasedLight(newLanes));
    }
  }, [selectedJunction]);

  useEffect(() => {
    const iv = setInterval(() => {
      setLanes((prev) => {
        const next = { ...prev };
        for (const d of DIRECTIONS) {
          next[d] = {
            waiting: Math.max(1, Math.min(30, prev[d].waiting + Math.floor(Math.random() * 7) - 3)),
            incoming: Math.max(0, Math.min(20, prev[d].incoming + Math.floor(Math.random() * 5) - 2)),
            queue: Math.max(14, Math.min(210, prev[d].queue + Math.floor(Math.random() * 20) - 10)),
            emerg: prev[d].emerg,
          };
        }
        return next;
      });
      setPredictive({ incoming: 30 + Math.floor(Math.random() * 40), comparison: Math.floor(Math.random() * 30) - 15 });
    }, 3000);
    return () => clearInterval(iv);
  }, []);

  useEffect(() => {
    if (emergencyMode) return;
    const newLights = getQueueBasedLight(lanes);
    setLights(newLights);
  }, [lanes, emergencyMode]);

  // Siren beep loop
  useEffect(() => {
    if (emergencyMode && soundEnabled) {
      playBeep();
      sirenInterval.current = setInterval(playBeep, 1500);
    }
    return () => {
      if (sirenInterval.current) clearInterval(sirenInterval.current);
    };
  }, [emergencyMode, soundEnabled]);

  const triggerEmergency = useCallback(() => {
    setEmergencyMode(true);
    setEmergencyDir(emergencyDirSelect);
    const el: LightState = { north: "red", south: "red", east: "red", west: "red" };
    el[emergencyDirSelect] = "green";
    setLights(el);
    setLanes((prev) => {
      const next = { ...prev };
      next[emergencyDirSelect] = { ...next[emergencyDirSelect], emerg: 1 };
      return next;
    });
    setTimeout(() => {
      setEmergencyMode(false);
      setLanes((prev) => {
        const next = { ...prev };
        for (const d of DIRECTIONS) next[d] = { ...next[d], emerg: 0 };
        return next;
      });
    }, 6000);
  }, [emergencyDirSelect]);

  const lightPositions: Record<Dir, string> = {
    north: "top-4 left-1/2 -translate-x-1/2",
    south: "bottom-4 left-1/2 -translate-x-1/2",
    east: "right-4 top-1/2 -translate-y-1/2",
    west: "left-4 top-1/2 -translate-y-1/2",
  };

  return (
    <>
      <Helmet>
        <title>ATMS - Dashboard</title>
      </Helmet>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }} className="min-h-screen pt-14 flex flex-col lg:flex-row">
      <main className="flex-1 flex flex-col items-center justify-start p-6 gap-6 overflow-y-auto">

        {/* ─── Top Header: Search Bar ─── */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="w-full max-w-4xl space-y-3 relative z-30">
          {/* Junction selector bar */}
          <div className="glass-panel p-3 flex items-center gap-2 flex-wrap justify-center relative z-30">
            {filteredJunctions.map((j) => (
              <button
                key={j.id}
                onClick={() => setSelectedJunction(j.id as JunctionId)}
                className={`px-5 py-2.5 rounded-lg text-sm font-mono tracking-wider transition-all duration-200 active:scale-[0.96] ${
                  selectedJunction === j.id
                    ? "bg-primary text-primary-foreground border-2 border-primary font-bold shadow-[0_0_20px_hsl(174_72%_46%/0.35)]"
                    : "bg-card text-foreground border-2 border-foreground/30 hover:bg-primary/15 hover:border-primary/50 font-semibold"
                }`}
              >
                {j.id}
              </button>
            ))}
          </div>

          {/* Search bar */}
          <div className="glass-panel glow-border p-4">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <input
                value={junctionSearch}
                onChange={(e) => setJunctionSearch(e.target.value)}
                placeholder="Search for a junction or area in Bengaluru..."
                className="w-full pl-12 pr-4 py-3 bg-background/60 border border-border/50 rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/60 focus:border-primary/40 transition-all duration-300 focus:shadow-[0_0_20px_hsl(174_72%_46%/0.15)]"
              />
            </div>
          </div>

          {/* Junction Name + Live + Emergency */}
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-extrabold text-white tracking-tight flex-1 drop-shadow-sm">{junctionData.name}</h1>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-secondary/40 border border-border/40 shrink-0">
              <Podcast className="w-3.5 h-3.5 text-primary broadcast-pulse" />
              <span className="text-[10px] font-mono uppercase tracking-wider text-primary font-semibold">Live</span>
            </div>
            <AnimatePresence>
              {emergencyMode && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emergency/15 border border-emergency/40 shrink-0"
                >
                  <Siren className="w-5 h-5 text-emergency emergency-pulse" />
                  <span className="text-[10px] font-mono uppercase tracking-wider text-emergency font-bold">Alert</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Emergency Banner */}
        <AnimatePresence>
          {emergencyMode && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="w-full max-w-3xl glass-panel border-emergency/50 px-4 py-3 flex items-center gap-3 emergency-pulse"
            >
              <Siren className="w-6 h-6 text-emergency" />
              <div className="flex-1">
                <p className="text-sm font-bold text-emergency tracking-wide">🚨 EMERGENCY DETECTED</p>
                <p className="text-xs text-emergency/80">Ambulance from {emergencyDir.toUpperCase()} — All other lanes: RED · Priority Clearance Active</p>
              </div>
              <button
                onClick={() => setSoundEnabled((s) => !s)}
                className="p-2 rounded-lg hover:bg-secondary/60 transition-colors active:scale-[0.95]"
                title={soundEnabled ? "Mute siren" : "Unmute siren"}
              >
                {soundEnabled ? <Volume2 className="w-4 h-4 text-emergency" /> : <VolumeX className="w-4 h-4 text-muted-foreground" />}
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Top-down Intersection with HUDs */}
        <div className="relative w-[520px] h-[520px] border border-border/20 rounded-lg bg-secondary/10">
          <div className="absolute inset-0">
            <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-24 bg-secondary/40 border-x border-border/30" />
            <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-24 bg-secondary/40 border-y border-border/30" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 bg-secondary/60 border border-border/20 rounded-full" />
            <div className="absolute top-0 left-1/2 -translate-x-px w-0.5 h-[calc(50%-3rem)] border-l border-dashed border-muted-foreground/20" />
            <div className="absolute bottom-0 left-1/2 -translate-x-px w-0.5 h-[calc(50%-3rem)] border-l border-dashed border-muted-foreground/20" />
            <div className="absolute left-0 top-1/2 -translate-y-px h-0.5 w-[calc(50%-3rem)] border-t border-dashed border-muted-foreground/20" />
            <div className="absolute right-0 top-1/2 -translate-y-px h-0.5 w-[calc(50%-3rem)] border-t border-dashed border-muted-foreground/20" />
          </div>

          {DIRECTIONS.map((d) => (
            <div key={d} className={`absolute ${lightPositions[d]} z-10`}>
              <TrafficLight state={lights[d]} />
            </div>
          ))}

          {DIRECTIONS.map((d) => {
            if (lights[d] !== "green") return null;
            const posMap: Record<Dir, { cls: string; animX?: number[]; animY?: number[]; animOpacity: number[] }> = {
              north: { cls: "bottom-[38%] left-[46%]", animY: [40, -200], animOpacity: [0, 1, 1, 0] },
              south: { cls: "top-[38%] left-[52%]", animY: [-40, 200], animOpacity: [0, 1, 1, 0] },
              east: { cls: "top-[46%] left-[38%]", animX: [-40, 200], animOpacity: [0, 1, 1, 0] },
              west: { cls: "top-[52%] right-[38%]", animX: [40, -200], animOpacity: [0, 1, 1, 0] },
            };
            const p = posMap[d];
            return (
              <motion.div key={`car-${d}`} className={`absolute ${p.cls}`} animate={{ x: p.animX, y: p.animY, opacity: p.animOpacity }} transition={{ duration: 2.5, repeat: Infinity, repeatDelay: 0.5, ease: "easeInOut" }}>
                {emergencyMode && emergencyDir === d ? <Siren className="w-5 h-5 text-emergency emergency-pulse" /> : <Car className="w-4 h-4 text-foreground/60" />}
              </motion.div>
            );
          })}

          <div className="absolute -top-24 left-1/2 -translate-x-1/2">
            <DirectionHUD dir="north" stats={lanes.north} light={lights.north} isEmergencyLane={emergencyMode && emergencyDir === "north"} emergencyMode={emergencyMode} />
          </div>
          <div className="absolute -bottom-24 left-1/2 -translate-x-1/2">
            <DirectionHUD dir="south" stats={lanes.south} light={lights.south} isEmergencyLane={emergencyMode && emergencyDir === "south"} emergencyMode={emergencyMode} />
          </div>
          <div className="absolute top-1/2 -translate-y-1/2 -right-32">
            <DirectionHUD dir="east" stats={lanes.east} light={lights.east} isEmergencyLane={emergencyMode && emergencyDir === "east"} emergencyMode={emergencyMode} />
          </div>
          <div className="absolute top-1/2 -translate-y-1/2 -left-32">
            <DirectionHUD dir="west" stats={lanes.west} light={lights.west} isEmergencyLane={emergencyMode && emergencyDir === "west"} emergencyMode={emergencyMode} />
          </div>
        </div>

        {/* Emergency Controls */}
        <div className="flex items-center gap-3 flex-wrap justify-center">
          <button
            onClick={() => setSoundEnabled((s) => !s)}
            className="p-2.5 rounded-lg border border-border/50 bg-secondary/40 hover:bg-secondary/70 transition-colors active:scale-[0.96]"
            title={soundEnabled ? "Mute alerts" : "Unmute alerts"}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-primary" /> : <VolumeX className="w-4 h-4 text-muted-foreground" />}
          </button>
          <div className="relative">
            <select
              value={emergencyDirSelect}
              onChange={(e) => setEmergencyDirSelect(e.target.value as Dir)}
              disabled={emergencyMode}
              className="appearance-none bg-secondary border border-border rounded-lg text-sm text-foreground pl-3 pr-8 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-40"
            >
              {DIRECTIONS.map((d) => (
                <option key={d} value={d}>Coming from {d.charAt(0).toUpperCase() + d.slice(1)}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          </div>
          <button
            onClick={triggerEmergency}
            disabled={emergencyMode}
            className="inline-flex items-center gap-2 bg-emergency/15 text-emergency border border-emergency/30 px-5 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 hover:bg-emergency/25 active:scale-[0.97] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Siren className="w-4 h-4" />
            Trigger Emergency
          </button>
        </div>
      </main>

      {/* Right sidebar */}
      <aside className="w-80 border-l border-border/50 bg-card/50 p-5 flex flex-col gap-5 shrink-0 overflow-y-auto">
        <h2 className="font-mono text-xs tracking-widest uppercase text-muted-foreground">Predictive Analytics</h2>

        <AnimatePresence mode="wait">
          {emergencyMode ? (
            <motion.div key="emergency" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="glass-panel border-emergency/40 glow-border p-4 text-center"
              style={{ boxShadow: "0 0 20px hsl(var(--emergency) / 0.2)" }}
            >
              <Siren className="w-8 h-8 text-emergency mx-auto mb-2 emergency-pulse" />
              <p className="text-sm font-semibold text-emergency">Priority Protocol Active</p>
              <p className="text-xs text-emergency/80 mt-1">Life Safety Mode</p>
            </motion.div>
          ) : (
            <motion.div key="normal" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="glass-panel glow-border p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Incoming (next 5m)</span>
                <span className="data-readout text-primary font-bold text-lg">{predictive.incoming}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">vs. last cycle</span>
                <span className={`data-readout font-semibold ${predictive.comparison >= 0 ? "text-danger" : "text-success"}`}>
                  <TrendingUp className="w-3 h-3 inline mr-1" />
                  {predictive.comparison >= 0 ? "+" : ""}{predictive.comparison}%
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border/50">
                {DIRECTIONS.map((d) => (
                  <div key={d} className="text-center">
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{d}</p>
                    <p className="data-readout text-foreground font-semibold">{lanes[d].waiting}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="glass-panel p-4">
          <div className="flex items-center gap-2 mb-3">
            <BarChart3 className="w-4 h-4 text-primary" />
            <h3 className="font-mono text-xs tracking-widest uppercase text-muted-foreground">Current vs Historical</h3>
          </div>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={predictionData}>
                <XAxis dataKey="time" tick={{ fontSize: 10, fill: "hsl(215 12% 52%)" }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "hsl(215 12% 52%)" }} tickLine={false} axisLine={false} width={28} />
                <Tooltip contentStyle={{ background: "hsl(220 18% 10%)", border: "1px solid hsl(220 14% 18%)", borderRadius: 8, fontSize: 12 }} labelStyle={{ color: "hsl(210 20% 92%)" }} />
                <Legend wrapperStyle={{ fontSize: 10 }} />
                <Line type="monotone" dataKey="current" stroke="hsl(174 72% 46%)" strokeWidth={2} dot={false} name="Current" />
                <Line type="monotone" dataKey="historical" stroke="hsl(215 12% 52%)" strokeWidth={1.5} strokeDasharray="4 4" dot={false} name="Hist. Avg" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </aside>
    </motion.div>
    </>
  );
}

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Car, Bus, Truck, Bike, Siren as SirenIcon, Gauge, Radio, Wifi, WifiOff, Clock, ArrowRight,
  X, FileCheck, Shield, Fingerprint, Code, MapPin, Activity, Zap
} from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Helmet } from "react-helmet";

// ─── Top Stats ────────────────────────────────────────────────────────────────
const VEHICLE_STATS = [
  { label: "Car", count: 5, icon: Car, color: "text-primary" },
  { label: "Bus", count: 5, icon: Bus, color: "text-warning" },
  { label: "Truck", count: 2, icon: Truck, color: "text-muted-foreground" },
  { label: "Two-Wheeler", count: 4, icon: Bike, color: "text-success" },
  { label: "Emergency", count: 4, icon: SirenIcon, color: "text-emergency" },
  { label: "Avg Speed", count: 40, icon: Gauge, color: "text-primary", unit: "km/h" },
];

const V2X_METRICS = [
  { label: "Active V2X Nodes", value: "128", icon: Radio },
  { label: "Packet Loss", value: "0.3%", icon: WifiOff },
  { label: "Latency", value: "12ms", icon: Activity },
  { label: "Data Rate", value: "5.9 GHz", icon: Zap },
];

// ─── Live Feed Data ───────────────────────────────────────────────────────────
const VEHICLE_TYPES = ["Car", "Bus", "Truck", "Two-Wheeler", "Ambulance"] as const;
const JUNCTIONS = ["Hebbal", "Silk Board", "KR Puram", "Electronic City", "Whitefield"];
const DIR_OPTIONS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];

function randomVehicleId() {
  const d = Math.floor(Math.random() * 99) + 1;
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const l1 = letters[Math.floor(Math.random() * 26)];
  const l2 = letters[Math.floor(Math.random() * 26)];
  const num = Math.floor(Math.random() * 9000) + 1000;
  return `KA-${d.toString().padStart(2, "0")}-${l1}${l2}-${num}`;
}

function generateFeedRow() {
  const type = VEHICLE_TYPES[Math.floor(Math.random() * VEHICLE_TYPES.length)];
  return {
    key: Math.random().toString(36).slice(2),
    type,
    vehicleId: randomVehicleId(),
    lat: (12.83 + Math.random() * 0.22).toFixed(4),
    lng: (77.55 + Math.random() * 0.2).toFixed(4),
    speed: Math.floor(Math.random() * 65) + 5,
    direction: DIR_OPTIONS[Math.floor(Math.random() * DIR_OPTIONS.length)],
    junction: JUNCTIONS[Math.floor(Math.random() * JUNCTIONS.length)],
    time: new Date().toLocaleTimeString("en-IN", { hour12: false }),
  };
}

const TYPE_ICON: Record<string, typeof Car> = {
  Car, Bus, Truck, "Two-Wheeler": Bike, Ambulance: SirenIcon,
};

// ─── Vehicle Passport Modal ──────────────────────────────────────────────────
function VehiclePassportModal({ vehicle, onClose }: { vehicle: ReturnType<typeof generateFeedRow>; onClose: () => void }) {
  const [packetTick, setPacketTick] = useState(0);
  useEffect(() => {
    const iv = setInterval(() => setPacketTick((t) => t + 1), 1200);
    return () => clearInterval(iv);
  }, []);

  const packet = {
    vehicle_id: vehicle.vehicleId,
    type: vehicle.type,
    speed_kmh: vehicle.speed + (packetTick % 3) - 1,
    heading: vehicle.direction,
    lat: parseFloat(vehicle.lat) + (Math.random() - 0.5) * 0.0001,
    lng: parseFloat(vehicle.lng) + (Math.random() - 0.5) * 0.0001,
    latency_ms: 12 + Math.floor(Math.random() * 8),
    ts: Date.now(),
  };

  const docs = [
    { icon: FileCheck, label: "Emission Certificate", value: "Valid" },
    { icon: Shield, label: "Insurance Status", value: "Active" },
    { icon: Fingerprint, label: "V2I Handshake", value: "Verified" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 12 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="glass-panel glow-border p-6 w-full max-w-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <p className="font-mono text-xs text-primary tracking-wider uppercase">Vehicle Passport</p>
            <h2 className="text-lg font-bold mt-1">{vehicle.vehicleId} — {vehicle.type}</h2>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-secondary/60 transition-colors active:scale-[0.95]">
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-5">
          <div className="bg-secondary/30 p-3 rounded-lg">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Registration</p>
            <p className="data-readout text-sm font-semibold text-foreground">{vehicle.vehicleId}</p>
          </div>
          <div className="bg-secondary/30 p-3 rounded-lg">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Vehicle Type</p>
            <p className="data-readout text-sm font-semibold text-foreground">{vehicle.type}</p>
          </div>
        </div>

        <div className="mb-5">
          <p className="font-mono text-xs tracking-wider uppercase text-muted-foreground mb-2">Documents</p>
          <div className="space-y-2">
            {docs.map((doc) => (
              <div key={doc.label} className="flex items-center gap-3 bg-secondary/20 p-2.5 rounded-lg">
                <doc.icon className="w-4 h-4 text-primary shrink-0" />
                <span className="text-xs text-muted-foreground flex-1">{doc.label}</span>
                <span className="data-readout text-xs font-semibold text-success">{doc.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center gap-2 mb-2">
            <Code className="w-4 h-4 text-primary" />
            <p className="font-mono text-xs tracking-wider uppercase text-muted-foreground">Live V2I Data Packet</p>
          </div>
          <motion.pre
            key={packetTick}
            initial={{ opacity: 0.5 }}
            animate={{ opacity: 1 }}
            className="bg-background/80 border border-border/50 rounded-lg p-3 text-[11px] font-mono text-primary/90 overflow-x-auto leading-relaxed"
          >
            {JSON.stringify(packet, null, 2)}
          </motion.pre>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Main IoV Page ────────────────────────────────────────────────────────────
export default function IoV() {
  const [feed, setFeed] = useState(() => Array.from({ length: 12 }, generateFeedRow));
  const [passportVehicle, setPassportVehicle] = useState<ReturnType<typeof generateFeedRow> | null>(null);
  const [emergencyActive] = useState(() => VEHICLE_STATS.find((s) => s.label === "Emergency")!.count > 0);

  // Scroll new rows into the feed
  useEffect(() => {
    const iv = setInterval(() => {
      setFeed((prev) => [generateFeedRow(), ...prev.slice(0, 19)]);
    }, 2000);
    return () => clearInterval(iv);
  }, []);

  return (
    <>
      <Helmet>
        <title>ATMS - IoV</title>
      </Helmet>
      <div className="min-h-screen pt-14">
      <div className="container py-10 max-w-7xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16, filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mb-8"
        >
          <p className="font-mono text-xs tracking-[0.3em] uppercase text-primary mb-2">Vehicle-to-Infrastructure</p>
          <h1 className="text-3xl sm:text-4xl font-bold mb-3 leading-tight">IoV — Digital Twin View</h1>
          <p className="text-muted-foreground max-w-xl" style={{ textWrap: "pretty" }}>
            Live monitoring of all connected vehicles, V2X metrics, and real-time data feeds across Bengaluru's traffic nodes.
          </p>
        </motion.div>

        {/* Emergency Banner */}
        <AnimatePresence>
          {emergencyActive && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mb-6 glass-panel border-emergency/50 px-5 py-3 flex items-center gap-3 emergency-pulse"
            >
              <SirenIcon className="w-6 h-6 text-emergency" />
              <div>
                <p className="text-sm font-bold text-emergency tracking-wide">🚨 EMERGENCY DETECTED</p>
                <p className="text-xs text-emergency/80">4 emergency vehicles currently broadcasting V2X priority signals</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Vehicle Type Stats */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.5 }}
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6"
        >
          {VEHICLE_STATS.map((s) => (
            <div key={s.label} className="glass-panel glow-border p-4 flex flex-col items-center text-center">
              <s.icon className={`w-6 h-6 mb-2 ${s.color}`} />
              <p className="data-readout text-xl font-bold text-foreground">{s.count}{s.unit ? ` ${s.unit}` : ""}</p>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground mt-1">{s.label}</p>
            </div>
          ))}
        </motion.div>

        {/* V2X Metrics */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.5 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8"
        >
          {V2X_METRICS.map((m) => (
            <div key={m.label} className="glass-panel p-4 flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-primary/15 flex items-center justify-center shrink-0">
                <m.icon className="w-4.5 h-4.5 text-primary" />
              </div>
              <div>
                <p className="data-readout text-lg font-bold text-foreground">{m.value}</p>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{m.label}</p>
              </div>
            </div>
          ))}
        </motion.div>

        {/* Live Feed Table */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.5 }}
          className="glass-panel glow-border overflow-hidden"
        >
          <div className="flex items-center gap-2 px-5 py-3 border-b border-border/40">
            <Wifi className="w-4 h-4 text-primary animate-pulse" />
            <h2 className="font-mono text-xs tracking-widest uppercase text-muted-foreground">Live V2X Feed</h2>
          </div>
          <div className="overflow-x-auto max-h-[420px] overflow-y-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-card/95 backdrop-blur-sm z-10">
                <tr className="text-[10px] uppercase tracking-wider text-muted-foreground border-b border-border/30">
                  <th className="text-left px-4 py-2.5">Type</th>
                  <th className="text-left px-4 py-2.5">Vehicle ID</th>
                  <th className="text-left px-4 py-2.5">Location</th>
                  <th className="text-left px-4 py-2.5 min-w-[140px]">Speed</th>
                  <th className="text-left px-4 py-2.5">Dir</th>
                  <th className="text-left px-4 py-2.5">Junction</th>
                  <th className="text-left px-4 py-2.5">Time</th>
                </tr>
              </thead>
              <tbody>
                {feed.map((row, i) => {
                  const Icon = TYPE_ICON[row.type] || Car;
                  const isEmergency = row.type === "Ambulance";
                  return (
                    <motion.tr
                      key={row.key}
                      initial={i === 0 ? { opacity: 0, y: -8 } : false}
                      animate={{ opacity: 1, y: 0 }}
                      onClick={() => setPassportVehicle(row)}
                      className={`border-b border-border/20 cursor-pointer transition-colors duration-150 hover:bg-primary/5 active:scale-[0.995] ${isEmergency ? "bg-emergency/5" : ""}`}
                    >
                      <td className="px-4 py-2.5">
                        <Icon className={`w-4 h-4 ${isEmergency ? "text-emergency" : "text-muted-foreground"}`} />
                      </td>
                      <td className="px-4 py-2.5 font-mono text-xs text-foreground">{row.vehicleId}</td>
                      <td className="px-4 py-2.5">
                        <span className="data-readout text-[11px] text-muted-foreground">{row.lat}, {row.lng}</span>
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2">
                          <Progress value={(row.speed / 70) * 100} className="h-1.5 flex-1 bg-secondary" />
                          <span className="data-readout text-[11px] text-foreground w-10 text-right">{row.speed}</span>
                        </div>
                      </td>
                      <td className="px-4 py-2.5 font-mono text-xs text-muted-foreground">{row.direction}</td>
                      <td className="px-4 py-2.5 text-xs text-muted-foreground">{row.junction}</td>
                      <td className="px-4 py-2.5">
                        <span className="data-readout text-[11px] text-muted-foreground flex items-center gap-1">
                          <Clock className="w-3 h-3" />{row.time}
                        </span>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>

      {/* Vehicle Passport Modal */}
      <AnimatePresence>
        {passportVehicle && <VehiclePassportModal vehicle={passportVehicle} onClose={() => setPassportVehicle(null)} />}
      </AnimatePresence>
    </div>
    </>
  );
}

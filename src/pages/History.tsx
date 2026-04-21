import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Download, Search, Calendar, Clock, AlertTriangle, Siren, Activity, MapPin } from "lucide-react";
import { Helmet } from "react-helmet";

const ZONES = [
  { name: "Hebbal", x: 145, y: 55, intensity: 0.67 },
  { name: "Indiranagar", x: 195, y: 135, intensity: 0.45 },
  { name: "Koramangala", x: 170, y: 185, intensity: 0.56 },
  { name: "Silk Board", x: 155, y: 215, intensity: 0.89 },
  { name: "Whitefield", x: 280, y: 130, intensity: 0.72 },
  { name: "Majestic", x: 120, y: 125, intensity: 0.61 },
  { name: "Yeshwanthpur", x: 100, y: 80, intensity: 0.38 },
  { name: "Electronic City", x: 165, y: 275, intensity: 0.74 },
];

const INCIDENTS = [
  { date: "2025-03-21", time: "14:05", area: "Silk Board", event: "Ambulance cleared — Priority Protocol activated", type: "emergency" },
  { date: "2025-03-21", time: "13:47", area: "Hebbal", event: "Congestion spike detected — corridor mode engaged", type: "congestion" },
  { date: "2025-03-21", time: "12:32", area: "Koramangala", event: "Signal timing optimized — 22% throughput gain", type: "optimization" },
  { date: "2025-03-21", time: "11:15", area: "Indiranagar", event: "V2I handshake anomaly — 3 vehicles reconnected", type: "system" },
  { date: "2025-03-21", time: "10:40", area: "Whitefield", event: "Ambulance cleared — Priority Protocol activated", type: "emergency" },
  { date: "2025-03-20", time: "17:55", area: "Silk Board", event: "Peak hour: 89% saturation — adaptive phase active", type: "congestion" },
  { date: "2025-03-20", time: "16:20", area: "Hebbal", event: "Platoon of 18 vehicles detected, pre-extended green", type: "optimization" },
  { date: "2025-03-20", time: "09:05", area: "Electronic City", event: "Federated model round 142 — accuracy 96.8%", type: "system" },
  { date: "2025-03-18", time: "15:30", area: "Majestic", event: "Traffic light malfunction — manual override", type: "system" },
  { date: "2025-03-18", time: "11:45", area: "Yeshwanthpur", event: "Heavy congestion — emergency routing activated", type: "congestion" },
  { date: "2025-03-15", time: "08:20", area: "Indiranagar", event: "Morning peak optimization successful", type: "optimization" },
];

function intensityToColor(intensity: number) {
  if (intensity > 0.75) return "hsl(0 72% 55%)";
  if (intensity > 0.55) return "hsl(38 92% 55%)";
  return "hsl(142 70% 45%)";
}

function typeIcon(type: string) {
  switch (type) {
    case "emergency": return <Siren className="w-3.5 h-3.5 text-emergency" />;
    case "congestion": return <AlertTriangle className="w-3.5 h-3.5 text-danger" />;
    case "optimization": return <Activity className="w-3.5 h-3.5 text-success" />;
    default: return <MapPin className="w-3.5 h-3.5 text-primary" />;
  }
}

export default function History() {
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [displayMessage, setDisplayMessage] = useState("");

  // Get all unique dates from incidents, sorted
  const availableDates = Array.from(new Set(INCIDENTS.map(inc => inc.date))).sort();

  // Set default to latest date on mount
  useEffect(() => {
    if (availableDates.length > 0) {
      const latestDate = availableDates[availableDates.length - 1];
      setDateFilter(latestDate);
    }
  }, []);

  // Update display message when date filter changes
  useEffect(() => {
    if (dateFilter) {
      const exactMatches = INCIDENTS.filter(inc => inc.date === dateFilter);
      if (exactMatches.length > 0) {
        setDisplayMessage(`Showing data for: ${dateFilter}`);
      } else {
        const nearestDate = findNearestDate(dateFilter);
        if (nearestDate) {
          setDisplayMessage(`No data for selected date. Showing nearest available records from ${nearestDate}.`);
        } else {
          setDisplayMessage("No data available.");
        }
      }
    }
  }, [dateFilter]);

  // Function to find nearest date
  const findNearestDate = (targetDate: string): string => {
    if (availableDates.length === 0) return "";

    const target = new Date(targetDate).getTime();
    let nearest = availableDates[0];
    let minDiff = Math.abs(new Date(availableDates[0]).getTime() - target);

    for (const date of availableDates) {
      const diff = Math.abs(new Date(date).getTime() - target);
      if (diff < minDiff) {
        minDiff = diff;
        nearest = date;
      }
    }

    return nearest;
  };

  // Filter incidents based on date (exact match or nearest)
  const getFilteredIncidents = () => {
    if (!dateFilter) return INCIDENTS;

    // Check if selected date has data
    const exactMatches = INCIDENTS.filter(inc => inc.date === dateFilter);

    if (exactMatches.length > 0) {
      return exactMatches;
    } else {
      // Find nearest date
      const nearestDate = findNearestDate(dateFilter);
      if (nearestDate) {
        return INCIDENTS.filter(inc => inc.date === nearestDate);
      } else {
        return [];
      }
    }
  };

  const filteredIncidents = getFilteredIncidents();

  // Apply search filter
  const filtered = filteredIncidents.filter((inc) => {
    const matchesSearch = inc.area.toLowerCase().includes(searchQuery.toLowerCase()) || inc.event.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const handleDownload = (format: string) => {
    const content = format === "csv"
      ? "Date,Time,Area,Event,Type\n" + INCIDENTS.map((i) => `${i.date},${i.time},${i.area},"${i.event}",${i.type}`).join("\n")
      : JSON.stringify(INCIDENTS, null, 2);
    const blob = new Blob([content], { type: format === "csv" ? "text/csv" : "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `traffic-report-${new Date().toISOString().slice(0, 10)}.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <Helmet>
        <title>ATMS - History</title>
      </Helmet>
      <div className="min-h-screen pt-14">
      <div className="container py-12 max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 16, filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="font-mono text-xs tracking-[0.3em] uppercase text-primary mb-2">Traffic Archive</p>
          <h1 className="text-3xl sm:text-4xl font-bold mb-3 leading-tight">History & Analytics</h1>
          <p className="text-muted-foreground max-w-xl mb-10" style={{ textWrap: "pretty" }}>
            City-wide congestion heatmap and searchable incident archive for Bengaluru's adaptive traffic network.
          </p>
        </motion.div>

        {/* Heatmap */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="glass-panel glow-border p-6 mb-8"
        >
          <h2 className="font-mono text-xs tracking-widest uppercase text-muted-foreground mb-4">Bengaluru Congestion Heatmap</h2>
          <div className="flex justify-center">
            <svg viewBox="0 0 380 320" className="w-full max-w-lg" style={{ filter: "drop-shadow(0 0 8px hsl(174 72% 46% / 0.1))" }}>
              {/* City outline */}
              <path
                d="M 80 40 Q 160 10, 300 50 Q 340 80, 330 160 Q 340 250, 280 290 Q 200 320, 120 290 Q 60 260, 50 180 Q 40 100, 80 40 Z"
                fill="hsl(220 18% 10%)"
                stroke="hsl(220 14% 22%)"
                strokeWidth="1.5"
              />
              {/* Major roads */}
              <line x1="80" y1="130" x2="320" y2="130" stroke="hsl(220 14% 20%)" strokeWidth="1" />
              <line x1="180" y1="30" x2="180" y2="290" stroke="hsl(220 14% 20%)" strokeWidth="1" />
              <line x1="90" y1="200" x2="300" y2="80" stroke="hsl(220 14% 18%)" strokeWidth="0.5" />
              <line x1="100" y1="70" x2="280" y2="250" stroke="hsl(220 14% 18%)" strokeWidth="0.5" />

              {/* Congestion zones */}
              {ZONES.map((z, i) => (
                <g key={z.name}>
                  <motion.circle
                    cx={z.x}
                    cy={z.y}
                    r={20 + z.intensity * 18}
                    fill={intensityToColor(z.intensity)}
                    opacity={0.2 + z.intensity * 0.25}
                    initial={{ r: 0 }}
                    animate={{ r: 20 + z.intensity * 18 }}
                    transition={{ delay: 0.3 + i * 0.08, duration: 0.6, ease: "easeOut" }}
                  />
                  <circle cx={z.x} cy={z.y} r={4} fill={intensityToColor(z.intensity)} opacity={0.9} />
                  <text x={z.x} y={z.y - 28 - z.intensity * 10} textAnchor="middle" fill="hsl(210 20% 82%)" fontSize="9" fontFamily="JetBrains Mono, monospace">
                    {z.name}
                  </text>
                  <text x={z.x} y={z.y - 16 - z.intensity * 10} textAnchor="middle" fill={intensityToColor(z.intensity)} fontSize="8" fontFamily="JetBrains Mono, monospace" fontWeight="600">
                    {(z.intensity * 100).toFixed(0)}%
                  </text>
                </g>
              ))}
            </svg>
          </div>
          <div className="flex items-center justify-center gap-6 mt-4 text-[10px] font-mono">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-success" /> Low (&lt;55%)</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-warning" /> Medium (55-75%)</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-danger" /> High (&gt;75%)</span>
          </div>
        </motion.div>

        {/* Historical Log */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="glass-panel glow-border p-6"
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-5">
            <h2 className="font-mono text-xs tracking-widest uppercase text-muted-foreground">Historical Incident Log</h2>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleDownload("csv")}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border/60 bg-secondary/40 text-xs font-medium text-foreground hover:bg-secondary/70 transition-colors active:scale-[0.97]"
              >
                <Download className="w-3.5 h-3.5" /> CSV
              </button>
              <button
                onClick={() => handleDownload("json")}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border/60 bg-secondary/40 text-xs font-medium text-foreground hover:bg-secondary/70 transition-colors active:scale-[0.97]"
              >
                <Download className="w-3.5 h-3.5" /> JSON
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3 mb-5">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search area or event..."
                className="w-full pl-9 pr-3 py-2 bg-secondary border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="pl-9 pr-3 py-2 bg-secondary border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>

          {/* Display Message */}
          {displayMessage && (
            <div className="mb-4 p-3 bg-secondary/40 border border-border/50 rounded-lg">
              <p className="text-sm text-muted-foreground">{displayMessage}</p>
            </div>
          )}

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/50">
                  <th className="text-left py-2 px-3 font-mono text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Date</th>
                  <th className="text-left py-2 px-3 font-mono text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Time</th>
                  <th className="text-left py-2 px-3 font-mono text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Area</th>
                  <th className="text-left py-2 px-3 font-mono text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Event</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((inc, i) => (
                  <motion.tr
                    key={i}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04, duration: 0.3 }}
                    className="border-b border-border/20 hover:bg-secondary/20 transition-colors"
                  >
                    <td className="py-2.5 px-3 data-readout text-xs text-muted-foreground">{inc.date}</td>
                    <td className="py-2.5 px-3 data-readout text-xs text-muted-foreground flex items-center gap-1.5">
                      <Clock className="w-3 h-3" />{inc.time}
                    </td>
                    <td className="py-2.5 px-3 text-xs font-medium text-foreground">{inc.area}</td>
                    <td className="py-2.5 px-3 text-xs text-muted-foreground flex items-center gap-2">
                      {typeIcon(inc.type)}
                      {inc.event}
                    </td>
                  </motion.tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-sm text-muted-foreground">
                      {INCIDENTS.length === 0 ? "No incidents available." : "No incidents match your search criteria."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </div>
    </>
  );
}

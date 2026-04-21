import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet";
import { MapPin } from "lucide-react";

// Traffic area data
const TRAFFIC_AREAS = [
  { id: "HBL", name: "Hebbal", x: 145, y: 55, baseDensity: 67 },
  { id: "SKB", name: "Silk Board", x: 195, y: 135, baseDensity: 89 },
  { id: "KRP", name: "Koramangala", x: 170, y: 185, baseDensity: 52 },
  { id: "ELC", name: "Electronic City", x: 165, y: 275, baseDensity: 74 },
  { id: "WFD", name: "Whitefield", x: 280, y: 130, baseDensity: 72 },
];

function getDensityColor(density: number) {
  if (density >= 75) return "hsl(0 72% 55%)"; // Red - High
  if (density >= 55) return "hsl(38 92% 55%)"; // Yellow - Medium
  return "hsl(142 70% 45%)"; // Green - Low
}

function getDensityLevel(density: number) {
  if (density >= 75) return "High";
  if (density >= 55) return "Medium";
  return "Low";
}

export default function LiveTrafficDensityMap() {
  const navigate = useNavigate();
  const [trafficData, setTrafficData] = useState(
    TRAFFIC_AREAS.map(area => ({
      ...area,
      density: area.baseDensity,
      lastUpdate: Date.now()
    }))
  );

  // Update traffic data every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setTrafficData(prevData =>
        prevData.map(area => ({
          ...area,
          density: Math.max(10, Math.min(100, area.density + (Math.random() - 0.5) * 20)),
          lastUpdate: Date.now()
        }))
      );
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const handleAreaClick = (areaId: string) => {
    // Navigate to dashboard and select the area
    navigate(`/dashboard?area=${areaId}`);
  };

  return (
    <>
      <Helmet>
        <title>ATMS - Traffic Map</title>
      </Helmet>
      <div className="min-h-screen pt-14">
        <div className="container py-12 max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 16, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="font-mono text-xs tracking-[0.3em] uppercase text-primary mb-2">Live Monitoring</p>
            <h1 className="text-3xl sm:text-4xl font-bold mb-3 leading-tight">City Traffic Density Monitor</h1>
            <p className="text-muted-foreground max-w-xl mb-10" style={{ textWrap: "pretty" }}>
              Real-time traffic congestion levels across Bengaluru's major junctions. Click on any area to view detailed traffic management.
            </p>
          </motion.div>

          {/* Traffic Map */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="glass-panel glow-border p-8 mb-8"
          >
            <div className="flex justify-center mb-6">
              <svg viewBox="0 0 400 340" className="w-full max-w-lg" style={{ filter: "drop-shadow(0 0 8px hsl(174 72% 46% / 0.1))" }}>
                {/* City outline/background */}
                <defs>
                  <linearGradient id="cityGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="hsl(220 18% 12%)" />
                    <stop offset="100%" stopColor="hsl(220 14% 18%)" />
                  </linearGradient>
                </defs>

                <rect width="400" height="340" fill="url(#cityGradient)" rx="8" />

                {/* Major roads */}
                <line x1="80" y1="130" x2="320" y2="130" stroke="hsl(220 14% 20%)" strokeWidth="2" />
                <line x1="180" y1="30" x2="180" y2="290" stroke="hsl(220 14% 20%)" strokeWidth="2" />
                <line x1="90" y1="200" x2="300" y2="80" stroke="hsl(220 14% 18%)" strokeWidth="1.5" />
                <line x1="100" y1="70" x2="280" y2="250" stroke="hsl(220 14% 18%)" strokeWidth="1.5" />

                {/* Traffic areas */}
                {trafficData.map((area, i) => (
                  <g key={area.id}>
                    <motion.circle
                      cx={area.x}
                      cy={area.y}
                      r={25 + (area.density / 100) * 15}
                      fill={getDensityColor(area.density)}
                      opacity={0.3 + (area.density / 100) * 0.4}
                      initial={{ r: 0 }}
                      animate={{ r: 25 + (area.density / 100) * 15 }}
                      transition={{ delay: 0.3 + i * 0.1, duration: 0.8, ease: "easeOut" }}
                      className="cursor-pointer hover:opacity-60 transition-opacity"
                      onClick={() => handleAreaClick(area.id)}
                    />
                    <circle
                      cx={area.x}
                      cy={area.y}
                      r={6}
                      fill={getDensityColor(area.density)}
                      className="cursor-pointer"
                      onClick={() => handleAreaClick(area.id)}
                    />
                    <text
                      x={area.x}
                      y={area.y - 35}
                      textAnchor="middle"
                      fill="hsl(210 20% 82%)"
                      fontSize="11"
                      fontFamily="JetBrains Mono, monospace"
                      className="pointer-events-none"
                    >
                      {area.name}
                    </text>
                    <text
                      x={area.x}
                      y={area.y - 20}
                      textAnchor="middle"
                      fill={getDensityColor(area.density)}
                      fontSize="12"
                      fontWeight="bold"
                      fontFamily="JetBrains Mono, monospace"
                      className="pointer-events-none"
                    >
                      {area.density.toFixed(0)}%
                    </text>
                    <text
                      x={area.x}
                      y={area.y + 35}
                      textAnchor="middle"
                      fill="hsl(210 20% 60%)"
                      fontSize="9"
                      fontFamily="JetBrains Mono, monospace"
                      className="pointer-events-none"
                    >
                      {getDensityLevel(area.density)}
                    </text>
                  </g>
                ))}
              </svg>
            </div>

            {/* Legend */}
            <div className="flex items-center justify-center gap-8 mt-6">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-green-500"></div>
                <span className="text-sm text-muted-foreground">Low Traffic (&lt;55%)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-yellow-500"></div>
                <span className="text-sm text-muted-foreground">Medium Traffic (55-74%)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-red-500"></div>
                <span className="text-sm text-muted-foreground">High Traffic (&gt;75%)</span>
              </div>
            </div>

            {/* Live indicator */}
            <div className="flex items-center justify-center mt-4">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-secondary/40 border border-border/40">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                <span className="text-xs font-mono uppercase tracking-wider text-primary font-semibold">Live Data</span>
                <span className="text-xs text-muted-foreground">Updates every 5 seconds</span>
              </div>
            </div>
          </motion.div>

          {/* Traffic Summary */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-4"
          >
            <div className="glass-panel p-4 text-center">
              <div className="text-2xl font-bold text-primary mb-1">
                {trafficData.filter(area => area.density >= 75).length}
              </div>
              <div className="text-sm text-muted-foreground">High Congestion Areas</div>
            </div>
            <div className="glass-panel p-4 text-center">
              <div className="text-2xl font-bold text-primary mb-1">
                {(trafficData.reduce((sum, area) => sum + area.density, 0) / trafficData.length).toFixed(1)}%
              </div>
              <div className="text-sm text-muted-foreground">Average City Density</div>
            </div>
            <div className="glass-panel p-4 text-center">
              <div className="text-2xl font-bold text-primary mb-1">
                {new Date().toLocaleTimeString()}
              </div>
              <div className="text-sm text-muted-foreground">Last Updated</div>
            </div>
          </motion.div>
        </div>
      </div>
    </>
  );
}
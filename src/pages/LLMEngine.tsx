import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Brain, Zap, Clock, Siren } from "lucide-react";
import { JUNCTIONS } from "@/context/AreaContext";
import { Helmet } from "react-helmet";

const DIRECTIONS = ["North", "South", "East", "West"] as const;

interface JunctionDecision {
  junctionId: string;
  junctionName: string;
  recommendation: string;
  confidence: number;
  timings: { north: number; south: number; east: number; west: number };
}

function generateDecisions(): JunctionDecision[] {
  const recommendations = [
    "Extend North green by 15s due to ambulance proximity detected at 200m",
    "Reduce East phase to 10s — queue cleared, redistribute to South",
    "Activate corridor sync — sustained 85% saturation across adjacent junctions",
    "Pre-extend West green by 12s for predicted 18-vehicle platoon arrival in 60s",
    "Shift 8s from South to North — congestion spike of 40% detected upstream",
  ];
  return JUNCTIONS.map((j, i) => ({
    junctionId: j.id,
    junctionName: j.name,
    recommendation: recommendations[i % recommendations.length],
    confidence: 0.82 + Math.random() * 0.16,
    timings: {
      north: 15 + Math.floor(Math.random() * 30),
      south: 12 + Math.floor(Math.random() * 25),
      east: 10 + Math.floor(Math.random() * 28),
      west: 14 + Math.floor(Math.random() * 22),
    },
  }));
}

function CircularMeter({ value, max, label, color }: { value: number; max: number; label: string; color: string }) {
  const radius = 28;
  const circumference = 2 * Math.PI * radius;
  const progress = (value / max) * circumference;

  return (
    <div className="flex flex-col items-center gap-1">
      <svg width="68" height="68" viewBox="0 0 68 68">
        <circle cx="34" cy="34" r={radius} fill="none" stroke="hsl(220 14% 18%)" strokeWidth="4" />
        <circle
          cx="34" cy="34" r={radius} fill="none" stroke={color} strokeWidth="4"
          strokeDasharray={circumference}
          strokeDashoffset={circumference - progress}
          strokeLinecap="round"
          transform="rotate(-90 34 34)"
          className="transition-all duration-700"
        />
        <text x="34" y="32" textAnchor="middle" fill="hsl(210 20% 92%)" fontSize="13" fontFamily="JetBrains Mono, monospace" fontWeight="600">
          {value}s
        </text>
        <text x="34" y="44" textAnchor="middle" fill="hsl(215 12% 52%)" fontSize="8" fontFamily="JetBrains Mono, monospace">
          /{max}s
        </text>
      </svg>
      <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">{label}</span>
    </div>
  );
}

export default function LLMEngine() {
  const [decisions, setDecisions] = useState(generateDecisions);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const iv = setInterval(() => {
      setTick((t) => t + 1);
      setDecisions((prev) =>
        prev.map((d) => ({
          ...d,
          confidence: Math.min(0.99, 0.82 + Math.random() * 0.16),
          timings: {
            north: 15 + Math.floor(Math.random() * 30),
            south: 12 + Math.floor(Math.random() * 25),
            east: 10 + Math.floor(Math.random() * 28),
            west: 14 + Math.floor(Math.random() * 22),
          },
        }))
      );
    }, 5000);
    return () => clearInterval(iv);
  }, []);

  const maxTiming = 45;

  return (
    <>
      <Helmet>
        <title>ATMS - LLM Engine</title>
      </Helmet>
      <div className="min-h-screen pt-14">
      <div className="container py-12 max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 16, filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="font-mono text-xs tracking-[0.3em] uppercase text-primary mb-2">AI-Powered Signal Control</p>
          <h1 className="text-3xl sm:text-4xl font-bold mb-3 leading-tight">LLM Decision Engine</h1>
          <p className="text-muted-foreground max-w-xl mb-10" style={{ textWrap: "pretty" }}>
            GPT-4o analyzes real-time traffic patterns and produces explainable signal timing recommendations for every junction.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {decisions.map((d, i) => (
            <motion.div
              key={d.junctionId}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.08, duration: 0.5 }}
              className="glass-panel glow-border p-5"
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-primary/15 flex items-center justify-center">
                    <Brain className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{d.junctionName}</p>
                    <p className="font-mono text-[10px] text-muted-foreground tracking-wider">{d.junctionId}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <Zap className="w-3 h-3 text-primary" />
                  <span className="data-readout text-[10px] text-muted-foreground bg-secondary/60 px-2 py-0.5 rounded">
                    GPT-4o · {(d.confidence * 100).toFixed(0)}%
                  </span>
                </div>
              </div>

              {/* LLM Recommendation */}
              <div className="bg-secondary/25 border border-border/30 rounded-lg p-3 mb-4">
                <div className="flex items-start gap-2">
                  <Siren className="w-3.5 h-3.5 text-warning mt-0.5 shrink-0" />
                  <p className="text-xs text-foreground leading-relaxed">{d.recommendation}</p>
                </div>
                <div className="flex items-center gap-1 mt-2 text-[10px] text-muted-foreground">
                  <Clock className="w-3 h-3" />
                  <span>{new Date().toLocaleTimeString("en-IN", { hour12: false })}</span>
                </div>
              </div>

              {/* Circular Progress Meters */}
              <div className="flex items-center justify-between">
                {DIRECTIONS.map((dir) => {
                  const key = dir.toLowerCase() as keyof typeof d.timings;
                  const colors: Record<string, string> = {
                    North: "hsl(174 72% 46%)",
                    South: "hsl(142 70% 45%)",
                    East: "hsl(38 92% 55%)",
                    West: "hsl(0 72% 55%)",
                  };
                  return (
                    <CircularMeter
                      key={dir}
                      value={d.timings[key]}
                      max={maxTiming}
                      label={dir}
                      color={colors[dir]}
                    />
                  );
                })}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
    </>
  );
}

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Server, Cpu, Shield, ArrowUp, ArrowRight, Radio, ChevronRight } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, Legend, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from "recharts";
import { JUNCTIONS } from "@/context/AreaContext";
import { Helmet } from "react-helmet";

const EDGE_NODES = JUNCTIONS.map((j) => ({
  id: `Edge-${j.id}`,
  junctionId: j.id,
  location: j.name,
  localAccuracy: 85 + Math.random() * 10,
  samples: 8000 + Math.floor(Math.random() * 12000),
}));

function generateTrainingData(rounds: number) {
  const data = [];
  for (let i = 1; i <= rounds; i++) {
    data.push({
      round: i,
      accuracy: Math.min(99.5, 85 + Math.log(i + 1) * 4.5 + (Math.random() - 0.5) * 1.5),
    });
  }
  return data;
}

const PIPELINE_STEPS = [
  { step: 1, title: "Local Training", desc: "Each edge node trains on local intersection data", icon: Cpu },
  { step: 2, title: "Weight Upload", desc: "Only model weights are sent — never raw data", icon: ArrowUp },
  { step: 3, title: "Global Aggregation", desc: "FedAvg merges weights into a global model", icon: Server },
  { step: 4, title: "Model Broadcast", desc: "Updated model is pushed back to all edge nodes", icon: Radio },
];

export default function FederatedLearning() {
  const [round, setRound] = useState(1);
  const [sending, setSending] = useState<string | null>(null);
  const [globalAccuracy, setGlobalAccuracy] = useState(92.4);
  const [trainingData, setTrainingData] = useState(() => generateTrainingData(10));
  const [nodeAccuracies, setNodeAccuracies] = useState(() =>
    EDGE_NODES.map((n) => ({ ...n, localAccuracy: n.localAccuracy }))
  );

  useEffect(() => {
    const iv = setInterval(() => {
      const node = EDGE_NODES[round % EDGE_NODES.length];
      setSending(node.id);
      setTimeout(() => {
        setSending(null);
        setRound((r) => r + 1);
        setGlobalAccuracy((a) => Math.min(99.5, a + Math.random() * 0.3));
        setTrainingData((prev) => [
          ...prev,
          { round: prev.length + 1, accuracy: Math.min(99.5, prev[prev.length - 1].accuracy + Math.random() * 0.8 - 0.2) },
        ]);
        setNodeAccuracies((prev) =>
          prev.map((n) => ({ ...n, localAccuracy: Math.min(99, n.localAccuracy + Math.random() * 0.2) }))
        );
      }, 1500);
    }, 4000);
    return () => clearInterval(iv);
  }, [round]);

  // Bar chart data: Global vs Local
  const barData = nodeAccuracies.map((n) => ({
    name: n.junctionId,
    Local: +n.localAccuracy.toFixed(1),
    Global: +globalAccuracy.toFixed(1),
  }));

  // Radar chart data
  const radarData = nodeAccuracies.map((n) => ({
    junction: n.junctionId,
    accuracy: +n.localAccuracy.toFixed(1),
  }));

  return (
    <>
      <Helmet>
        <title>ATMS - Federated Learning</title>
      </Helmet>
      <div className="min-h-screen pt-14">
      <div className="container py-12 max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 16, filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="font-mono text-xs tracking-[0.3em] uppercase text-primary mb-2">Privacy-Preserving Intelligence</p>
          <h1 className="text-3xl sm:text-4xl font-bold mb-3 leading-tight">Federated Learning</h1>
          <p className="text-muted-foreground max-w-xl mb-10" style={{ textWrap: "pretty" }}>
            Edge nodes train locally on intersection data and share only model weights — never raw data — to a global aggregator.
          </p>
        </motion.div>

        {/* FL Nodes + Aggregator */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.6 }} className="glass-panel glow-border p-6 mb-8">
          <h2 className="font-mono text-xs tracking-widest uppercase text-muted-foreground mb-6">Edge Nodes — Round {round}</h2>
          <div className="flex flex-col lg:flex-row items-start gap-8">
            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {nodeAccuracies.map((node) => (
                <motion.div key={node.id} animate={sending === node.id ? { borderColor: "hsl(174, 72%, 46%)" } : {}} className="relative p-4 rounded-lg border border-border/50 bg-secondary/20">
                  <div className="flex items-center gap-2 mb-2">
                    <Cpu className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium">{node.id}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mb-1">{node.location}</p>
                  <div className="flex justify-between data-readout text-xs">
                    <span className="text-muted-foreground">{node.samples.toLocaleString()} samples</span>
                    <span className="text-success font-semibold">{node.localAccuracy.toFixed(1)}%</span>
                  </div>
                  {sending === node.id && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute -top-2 -right-2">
                      <div className="flex items-center gap-1 bg-primary/20 text-primary px-2 py-0.5 rounded-full text-[10px] font-mono">
                        <ArrowUp className="w-3 h-3" /> Sending
                      </div>
                    </motion.div>
                  )}
                  <div className="mt-2 flex items-center gap-1 text-[10px] text-muted-foreground">
                    <Shield className="w-3 h-3" />
                    <span>Data stays local</span>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="flex flex-col items-center gap-2 self-center">
              <div className="font-mono text-[10px] text-primary tracking-wider">WEIGHTS</div>
              <div className="w-px h-8 lg:h-px lg:w-12 bg-gradient-to-b lg:bg-gradient-to-r from-primary/60 to-primary/10" />
              <ChevronRight className="w-4 h-4 text-primary hidden lg:block" />
            </div>

            <div className="w-full lg:w-56">
              <div className="glass-panel glow-border p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Server className="w-5 h-5 text-primary" />
                  <span className="font-medium text-sm">Aggregator</span>
                </div>
                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Global Accuracy</p>
                    <p className="data-readout text-2xl font-bold text-primary">{globalAccuracy.toFixed(1)}%</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Method</p>
                    <p className="data-readout text-sm text-foreground">FedAvg</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Round</p>
                    <p className="data-readout text-sm text-foreground">{round}</p>
                  </div>
                  <div className="pt-3 border-t border-border/50 flex items-center gap-1 text-[10px] text-success">
                    <Shield className="w-3 h-3" /> Zero raw data
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* 4-Step Pipeline */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.6 }} className="glass-panel glow-border p-6 mb-8">
          <h2 className="font-mono text-xs tracking-widest uppercase text-muted-foreground mb-5">Federated Learning Pipeline</h2>
          <div className="flex flex-col md:flex-row items-stretch gap-0">
            {PIPELINE_STEPS.map((s, i) => (
              <div key={s.step} className="flex items-center flex-1">
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + i * 0.12, duration: 0.5 }}
                  className="flex-1 p-4 rounded-lg border border-border/40 bg-secondary/15"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-7 h-7 rounded-full bg-primary/15 flex items-center justify-center">
                      <s.icon className="w-3.5 h-3.5 text-primary" />
                    </div>
                    <span className="font-mono text-[10px] text-primary font-semibold">STEP {s.step}</span>
                  </div>
                  <p className="text-sm font-medium text-foreground mb-1">{s.title}</p>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">{s.desc}</p>
                </motion.div>
                {i < PIPELINE_STEPS.length - 1 && (
                  <ArrowRight className="w-4 h-4 text-primary/40 shrink-0 mx-1 hidden md:block" />
                )}
              </div>
            ))}
          </div>
        </motion.div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Training Progress */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.6 }} className="glass-panel glow-border p-6 lg:col-span-1">
            <h2 className="font-mono text-xs tracking-widest uppercase text-muted-foreground mb-4">Training Progress</h2>
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trainingData}>
                  <XAxis dataKey="round" tick={{ fontSize: 10, fill: "hsl(215 12% 52%)" }} tickLine={false} axisLine={false} />
                  <YAxis domain={[84, 100]} tick={{ fontSize: 10, fill: "hsl(215 12% 52%)" }} tickLine={false} axisLine={false} width={32} />
                  <Tooltip contentStyle={{ background: "hsl(220 18% 10%)", border: "1px solid hsl(220 14% 18%)", borderRadius: 8, fontSize: 12 }} />
                  <Line type="monotone" dataKey="accuracy" stroke="hsl(174 72% 46%)" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Global vs Local Bar Chart */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.6 }} className="glass-panel glow-border p-6 lg:col-span-1">
            <h2 className="font-mono text-xs tracking-widest uppercase text-muted-foreground mb-4">Global vs Local Accuracy</h2>
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData}>
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: "hsl(215 12% 52%)" }} tickLine={false} axisLine={false} />
                  <YAxis domain={[80, 100]} tick={{ fontSize: 10, fill: "hsl(215 12% 52%)" }} tickLine={false} axisLine={false} width={32} />
                  <Tooltip contentStyle={{ background: "hsl(220 18% 10%)", border: "1px solid hsl(220 14% 18%)", borderRadius: 8, fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 10 }} />
                  <Bar dataKey="Local" fill="hsl(174 72% 46%)" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="Global" fill="hsl(38 92% 55%)" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Accuracy Radar */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.6 }} className="glass-panel glow-border p-6 lg:col-span-1">
            <h2 className="font-mono text-xs tracking-widest uppercase text-muted-foreground mb-4">Accuracy Radar</h2>
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData} outerRadius="70%">
                  <PolarGrid stroke="hsl(220 14% 22%)" />
                  <PolarAngleAxis dataKey="junction" tick={{ fontSize: 10, fill: "hsl(215 12% 52%)" }} />
                  <PolarRadiusAxis domain={[80, 100]} tick={{ fontSize: 9, fill: "hsl(215 12% 52%)" }} axisLine={false} />
                  <Radar name="Accuracy" dataKey="accuracy" stroke="hsl(174 72% 46%)" fill="hsl(174 72% 46%)" fillOpacity={0.2} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
    </>
  );
}

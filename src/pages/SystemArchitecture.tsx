import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import {
  Database,
  Cpu,
  Zap,
  Activity,
  Brain,
  MessageSquare,
  History,
  Map,
} from "lucide-react";
import { Helmet } from "react-helmet";

interface Module {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
  row: number;
  col: number;
}

const modules: Module[] = [
  {
    id: "traffic-collection",
    label: "Traffic Data Collection",
    icon: Database,
    description: "Collects real-time traffic data such as vehicle count, queue length, and incoming vehicles.",
    row: 0,
    col: 0
  },
  {
    id: "traffic-processing",
    label: "Traffic Data Processing",
    icon: Cpu,
    description: "Processes and analyzes traffic data to calculate traffic density and congestion level.",
    row: 1,
    col: 0
  },
  {
    id: "signal-decision",
    label: "Adaptive Signal Decision System",
    icon: Zap,
    description: "Determines which traffic signal should turn green based on traffic conditions.",
    row: 2,
    col: 0
  },
  {
    id: "light-control",
    label: "Traffic Light Control System",
    icon: Activity,
    description: "Controls the traffic lights based on the decision from the adaptive system.",
    row: 3,
    col: 0
  },
  {
    id: "dashboard",
    label: "Dashboard Simulation",
    icon: Activity,
    description: "Displays real-time traffic signals, vehicles, and traffic statistics on the dashboard.",
    row: 4,
    col: 0
  },
  {
    id: "ai-llm",
    label: "AI Decision Explanation (LLM)",
    icon: MessageSquare,
    description: "Explains why a particular traffic signal decision was made.",
    row: 5,
    col: -1
  },
  {
    id: "federated",
    label: "Federated Learning Module",
    icon: Brain,
    description: "Improves traffic prediction using distributed machine learning from multiple areas.",
    row: 5,
    col: 0
  },
  {
    id: "storage",
    label: "Historical Data Storage",
    icon: History,
    description: "Stores past traffic data and traffic events for analysis and reporting.",
    row: 5,
    col: 1
  },
  {
    id: "traffic-map",
    label: "Traffic Density Map",
    icon: Map,
    description: "Shows traffic congestion levels across different areas using color indicators.",
    row: 6,
    col: 1
  }
];

interface Connection {
  from: string;
  to: string;
  label: string;
  type: "main" | "branch";
}

const connections: Connection[] = [
  { from: "traffic-collection", to: "traffic-processing", label: "Traffic Data", type: "main" },
  { from: "traffic-processing", to: "signal-decision", label: "Analytics", type: "main" },
  { from: "signal-decision", to: "light-control", label: "Signal Decision", type: "main" },
  { from: "light-control", to: "dashboard", label: "Control Command", type: "main" },
  { from: "dashboard", to: "ai-llm", label: "Analytics Data", type: "branch" },
  { from: "dashboard", to: "federated", label: "Analytics Data", type: "branch" },
  { from: "dashboard", to: "storage", label: "Analytics Data", type: "branch" },
  { from: "storage", to: "traffic-map", label: "Historical Data", type: "branch" }
];

function ModuleBox({ module, isHovered, onHover }: { module: Module; isHovered: boolean; onHover: (id: string | null) => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      onHoverStart={() => onHover(module.id)}
      onHoverEnd={() => onHover(null)}
      className="cursor-pointer"
    >
      <motion.div
        animate={{ scale: isHovered ? 1.08 : 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className={`
          relative p-6 rounded-lg border-2 transition-all duration-300
          ${isHovered
            ? "bg-primary/20 border-primary shadow-[0_0_30px_hsl(var(--primary)/0.4)]"
            : "glass-panel border-border/50 glow-border"
          }
        `}
      >
        <div className="flex items-center gap-3 mb-2">
          <div className={`p-2 rounded-lg transition-colors ${isHovered ? "bg-primary/30" : "bg-primary/10"}`}>
            <module.icon className="w-6 h-6 text-primary" />
          </div>
          <h3 className="font-semibold text-sm leading-tight text-foreground">{module.label}</h3>
        </div>
        <AnimatePresence>
          {isHovered && (
            <motion.p
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="text-xs text-muted-foreground mt-2 pl-11"
            >
              {module.description}
            </motion.p>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}

export default function SystemArchitecture() {
  const [hoveredModule, setHoveredModule] = useState<string | null>(null);

  const gridCols = Math.max(...modules.map(m => m.col)) - Math.min(...modules.map(m => m.col)) + 1;
  const gridRows = Math.max(...modules.map(m => m.row)) - Math.min(...modules.map(m => m.row)) + 1;
  const minCol = Math.min(...modules.map(m => m.col));

  return (
    <>
      <Helmet>
        <title>ATMS - System Architecture</title>
      </Helmet>
      <div className="min-h-screen pt-14 pb-12">
        <div className="container py-12 max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 16, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="text-center mb-16"
          >
            <p className="font-mono text-xs tracking-[0.3em] uppercase text-primary mb-2">Technical Overview</p>
            <h1 className="text-4xl sm:text-5xl font-bold mb-4 leading-tight">System Architecture</h1>
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto" style={{ textWrap: "pretty" }}>
              Adaptive Traffic Management System
            </p>
            <p className="text-sm text-muted-foreground max-w-2xl mx-auto mt-2">
              Visual representation of the system's data flow and component interactions. Hover on boxes to see detailed descriptions.
            </p>
          </motion.div>

          {/* Architecture Diagram */}
          <div className="glass-panel glow-border p-8 lg:p-12 rounded-lg">
            <div className="overflow-x-auto">
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: `repeat(${gridCols}, 1fr)`,
                  gridTemplateRows: `repeat(${gridRows}, auto)`,
                  gap: "40px 60px",
                  minWidth: "800px",
                  padding: "20px"
                }}
              >
                {modules.map((module) => (
                  <div
                    key={module.id}
                    style={{
                      gridRow: module.row + 1,
                      gridColumn: module.col - minCol + 1,
                      minWidth: "220px"
                    }}
                  >
                    {/* Connection line above */}
                    {module.row > 0 && (
                      <motion.div
                        initial={{ scaleY: 0 }}
                        animate={{ scaleY: 1 }}
                        transition={{ delay: module.row * 0.1 }}
                        className="flex flex-col items-center"
                      >
                        <div className="h-8 w-0.5 bg-gradient-to-b from-primary to-primary/30 relative mb-2">
                          {/* Arrow marker */}
                          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1 w-2 h-2 bg-primary rounded-full" />
                        </div>
                        {/* Connection label */}
                        <motion.span
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: module.row * 0.1 + 0.3 }}
                          className="text-xs text-primary/75 font-mono mb-2 whitespace-nowrap"
                        >
                          {connections.find(c => c.to === module.id)?.label || ""}
                        </motion.span>
                      </motion.div>
                    )}
                    <ModuleBox
                      module={module}
                      isHovered={hoveredModule === module.id}
                      onHover={setHoveredModule}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Legend Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            className="mt-12 glass-panel p-8 rounded-lg"
          >
            <h3 className="text-lg font-semibold mb-4 text-foreground flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-primary"></div>
              Legend
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 bg-primary/10 rounded-lg border border-primary/30 flex items-center justify-center mt-0.5 flex-shrink-0">
                  <Database className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">System Module</p>
                  <p className="text-xs text-muted-foreground">Individual components</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="mt-1.5 flex-shrink-0">
                  <div className="w-8 h-0.5 bg-gradient-to-r from-primary to-primary/30 relative">
                    <div className="absolute -right-1 top-1/2 -translate-y-1/2 w-2 h-2 bg-primary rounded-full" />
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">Data Flow</p>
                  <p className="text-xs text-muted-foreground">Main system flow</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="mt-1.5 flex-shrink-0">
                  <div className="w-8 h-0.5 bg-gradient-to-r from-primary/60 to-primary/20 relative border-t border-dashed border-primary/40">
                    <div className="absolute -right-1 top-1/2 -translate-y-1/2 w-2 h-2 bg-primary/60 rounded-full" />
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">Branch Connection</p>
                  <p className="text-xs text-muted-foreground">Secondary flows</p>
                </div>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-6 p-4 bg-secondary/20 rounded border border-border/30">
              💡 Hover over any module box to see its detailed description
            </p>
          </motion.div>
        </div>
      </div>
    </>
  );
}
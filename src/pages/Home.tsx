import { motion } from "framer-motion";
import { ArrowRight, Cpu, Radio, Brain } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet";
import heroBg from "@/assets/hero-bg.jpg";

export default function Home() {
  const navigate = useNavigate();

  return (
    <>
      <Helmet>
        <title>ATMS - Home</title>
      </Helmet>
      <div className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <img src={heroBg} alt="" className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 bg-background/70" />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/40" />
      <div className="absolute inset-0 scan-line pointer-events-none" />

      <div className="relative z-10 container max-w-4xl text-center px-6">
        <motion.div
          initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="font-mono text-xs tracking-[0.3em] uppercase text-primary mb-6">
            Adaptive Traffic Intelligence
          </p>
          <h1
            className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold leading-[1.08] text-foreground mb-6"
            style={{ textWrap: "balance" }}
          >
            Real-Time Adaptive Traffic Management System using{" "}
            <span className="text-primary glow-text">Internet of Vehicle</span>,{" "}
            <span className="text-primary glow-text">Federated Learning</span>,{" "}
            <span className="text-primary glow-text">LLM-Based Decision Intelligence</span>
          </h1>
          <div className="mb-10" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-wrap items-center justify-center gap-4"
        >
          <button
            onClick={() => navigate("/dashboard")}
            className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-lg font-medium transition-transform duration-200 hover:scale-[1.03] active:scale-[0.97]"
          >
            Open Dashboard <ArrowRight className="w-4 h-4" />
          </button>
        </motion.div>

        {/* Feature pills */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.8 }}
          className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto"
        >
          {[
            { icon: Radio, label: "V2I Communication", desc: "Real-time vehicle data exchange" },
            { icon: Cpu, label: "Federated Learning", desc: "Privacy-preserving edge training" },
            { icon: Brain, label: "LLM Intelligence", desc: "Explainable signal decisions" },
          ].map((f, i) => (
            <motion.div
              key={f.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 + i * 0.1, duration: 0.5 }}
              className="glass-panel glow-border p-4 text-left"
            >
              <f.icon className="w-5 h-5 text-primary mb-2" />
              <p className="text-sm font-medium text-foreground">{f.label}</p>
              <p className="text-xs text-muted-foreground mt-1">{f.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
    </>
  );
}

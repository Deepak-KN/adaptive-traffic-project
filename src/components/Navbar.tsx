import { NavLink } from "react-router-dom";
import { Activity, Radio, Brain, Home, Clock, Zap, Podcast, Map, Award, CircuitBoard } from "lucide-react";
import { useState, useEffect } from "react";

const links = [
  { to: "/", label: "Home", icon: Home },
  { to: "/dashboard", label: "Dashboard", icon: Activity },
  { to: "/traffic-map", label: "Traffic Map", icon: Map },
  { to: "/iov", label: "IoV", icon: Radio },
  { to: "/federated", label: "Fed. Learning", icon: Brain },
  { to: "/llm-engine", label: "LLM Engine", icon: Zap },
  { to: "/history", label: "History", icon: Clock },
  { to: "/architecture", label: "System Architecture", icon: CircuitBoard },
  { to: "/features", label: "Features", icon: Award },
];

export default function Navbar() {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const iv = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(iv);
  }, []);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-panel border-b border-border/40">
      <div className="container flex items-center justify-between h-14">
        <span className="font-mono text-sm font-semibold text-primary tracking-widest uppercase">
          ATMS
        </span>
        <div className="flex items-center gap-1">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === "/"}
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 py-1.5 rounded-md text-sm transition-colors duration-200 ${
                  isActive
                    ? "bg-primary/15 text-primary font-medium"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
                }`
              }
            >
              <l.icon className="w-4 h-4" />
              <span className="hidden sm:inline">{l.label}</span>
            </NavLink>
          ))}
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground font-mono">
          <div className="relative flex items-center gap-1.5">
            <Podcast className="w-3.5 h-3.5 text-primary broadcast-pulse" />
            <span className="hidden md:inline text-primary text-[10px] tracking-wider uppercase">Live</span>
          </div>
          <span className="data-readout text-[11px]">{time.toLocaleTimeString("en-IN", { hour12: false })}</span>
        </div>
      </div>
    </nav>
  );
}

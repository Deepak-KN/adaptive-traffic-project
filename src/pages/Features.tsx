import { motion } from "framer-motion";
import {
  Database,
  Zap,
  Car,
  Radio,
  Brain,
  MessageSquare,
  Siren,
  BarChart3,
  History,
  CheckCircle
} from "lucide-react";
import { Helmet } from "react-helmet";

const features = [
  {
    icon: Database,
    title: "Traffic Data Collection",
    description: "Traffic data is collected from a Traffic API. The data includes vehicle count, queue length, and incoming traffic for each road at the intersection. This data is continuously sent to the traffic management system where it is processed and used to make traffic signal decisions. Real-time data collection helps the system understand current traffic conditions and respond accordingly."
  },
  {
    icon: Zap,
    title: "Adaptive Signal Control",
    description: "The system continuously monitors traffic conditions on all four roads. The signal timing is not fixed and changes dynamically based on traffic density. Roads with more vehicles and longer queues are given a longer green signal, while roads with less traffic are given a shorter green signal. This adaptive method helps in reducing traffic congestion and waiting time."
  },
  {
    icon: Car,
    title: "Smart Traffic Simulation",
    description: "The project includes a realistic traffic simulation of a four-road intersection. Vehicles move along lanes, follow direction arrows, stop at red signals, and move when the signal turns green. The simulation includes lane markings, zebra crossings, and traffic lights to represent a real-world traffic junction environment."
  },
  {
    icon: Radio,
    title: "Internet of Vehicles (IoV)",
    description: "The Internet of Vehicles allows vehicles to communicate with the traffic management system. Vehicles send information such as speed, location, and traffic density to the server. This real-time communication helps the system monitor traffic conditions and make better traffic control decisions."
  },
  {
    icon: Brain,
    title: "Federated Learning",
    description: "Federated learning is used to improve traffic prediction and traffic management. In this method, each traffic area trains its own local model using local traffic data. Only the model updates are shared with the central server instead of sharing raw data. This improves prediction accuracy while maintaining data privacy and security."
  },
  {
    icon: MessageSquare,
    title: "AI Decision Explanation",
    description: "The system includes an AI-based explanation module that explains why a particular traffic signal was turned green. It analyzes traffic conditions and provides a simple explanation for the signal decision. This makes the system transparent and easy to understand."
  },
  {
    icon: Siren,
    title: "Emergency Vehicle Priority",
    description: "The system can detect emergency vehicles such as ambulances and fire trucks. When an emergency vehicle is detected, the system automatically gives a green signal to that road so that the emergency vehicle can pass quickly without delay. This helps in reducing emergency response time."
  },
  {
    icon: BarChart3,
    title: "Traffic Density Monitoring",
    description: "The system monitors traffic density in different areas and displays the traffic level using colored indicators. This helps in identifying high traffic areas and low traffic areas so that traffic can be managed more efficiently."
  },
  {
    icon: History,
    title: "Historical Data Storage",
    description: "The system stores past traffic data and traffic events. Users can view historical traffic data, filter data by date, search for specific traffic events, and export the data for analysis. This helps in traffic planning and performance evaluation."
  },
  {
    icon: CheckCircle,
    title: "System Benefits",
    description: "The Adaptive Traffic Management System reduces traffic congestion, reduces waiting time at signals, saves fuel, reduces air pollution, improves emergency vehicle movement, and improves overall traffic management efficiency."
  }
];

export default function Features() {
  return (
    <>
      <Helmet>
        <title>ATMS - Features</title>
      </Helmet>
      <div className="min-h-screen pt-14">
        <div className="container py-12 max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 16, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="text-center mb-12"
          >
            <p className="font-mono text-xs tracking-[0.3em] uppercase text-primary mb-2">Project Overview</p>
            <h1 className="text-3xl sm:text-4xl font-bold mb-3 leading-tight">Features – Adaptive Traffic Management System</h1>
            <p className="text-muted-foreground max-w-2xl mx-auto" style={{ textWrap: "pretty" }}>
              Discover the comprehensive features that make our Adaptive Traffic Management System a cutting-edge solution for intelligent traffic control.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
                className="glass-panel glow-border p-6 hover:scale-[1.02] transition-all duration-300 hover:shadow-[0_0_30px_hsl(var(--primary)/0.2)] cursor-pointer"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 rounded-lg bg-primary/10 border border-primary/20">
                    <feature.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground">{feature.title}</h3>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
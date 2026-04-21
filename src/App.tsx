import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AreaProvider } from "./context/AreaContext";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import IoV from "./pages/IoV";
import FederatedLearning from "./pages/FederatedLearning";
import LLMEngine from "./pages/LLMEngine";
import History from "./pages/History";
import LiveTrafficDensityMap from "./pages/LiveTrafficDensityMap";
import Features from "./pages/Features";
import SystemArchitecture from "./pages/SystemArchitecture";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AreaProvider>
        <BrowserRouter>
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/iov" element={<IoV />} />
            <Route path="/federated" element={<FederatedLearning />} />
            <Route path="/fl-llm" element={<FederatedLearning />} />
            <Route path="/llm-engine" element={<LLMEngine />} />
            <Route path="/history" element={<History />} />
            <Route path="/architecture" element={<SystemArchitecture />} />
            <Route path="/features" element={<Features />} />
            <Route path="/traffic-map" element={<LiveTrafficDensityMap />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AreaProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

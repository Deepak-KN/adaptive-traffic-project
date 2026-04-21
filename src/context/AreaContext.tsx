import { createContext, useContext, useState, type ReactNode } from "react";

export const JUNCTIONS = [
  { id: "HBL", name: "Hebbal", congestion: 67, vehicles: 342, lat: 13.0358, lng: 77.5970 },
  { id: "SKB", name: "Silk Board", congestion: 89, vehicles: 518, lat: 12.9170, lng: 77.6230 },
  { id: "KRP", name: "KR Puram", congestion: 52, vehicles: 278, lat: 13.0012, lng: 77.6960 },
  { id: "ELC", name: "Electronic City", congestion: 74, vehicles: 401, lat: 12.8399, lng: 77.6771 },
  { id: "WFD", name: "Whitefield", congestion: 72, vehicles: 389, lat: 12.9698, lng: 77.7500 },
] as const;

// Keep backward compat
export const AREAS_DATA = JUNCTIONS.map((j) => ({
  name: j.name as string,
  congestion: j.congestion,
  vehicles: j.vehicles,
  lat: j.lat,
  lng: j.lng,
}));

export type JunctionId = (typeof JUNCTIONS)[number]["id"];
export type AreaName = string;

interface AreaContextType {
  selectedArea: AreaName | null;
  setSelectedArea: (area: AreaName | null) => void;
  selectedJunction: JunctionId;
  setSelectedJunction: (j: JunctionId) => void;
}

const AreaContext = createContext<AreaContextType>({
  selectedArea: null,
  setSelectedArea: () => {},
  selectedJunction: "HBL",
  setSelectedJunction: () => {},
});

export function AreaProvider({ children }: { children: ReactNode }) {
  const [selectedArea, setSelectedArea] = useState<AreaName | null>(null);
  const [selectedJunction, setSelectedJunction] = useState<JunctionId>("HBL");
  return (
    <AreaContext.Provider value={{ selectedArea, setSelectedArea, selectedJunction, setSelectedJunction }}>
      {children}
    </AreaContext.Provider>
  );
}

export function useArea() {
  return useContext(AreaContext);
}

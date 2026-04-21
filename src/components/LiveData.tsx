import { useEffect, useState } from "react";

type TrafficData = {
  flowSegmentData?: {
    currentSpeed?: number;
    freeFlowSpeed?: number;
    currentTravelTime?: number;
    freeFlowTravelTime?: number;
    confidence?: number;
    roadClosure?: boolean;
  };
};

export default function LiveData() {
  const [data, setData] = useState<TrafficData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("http://127.0.0.1:5000/api/traffic")
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to fetch traffic data");
        }
        return res.json();
      })
      .then((result) => {
        setData(result);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) return <p>Loading live traffic data...</p>;
  if (error) return <p>Error: {error}</p>;

  const flow = data?.flowSegmentData;

  return (
    <div style={{ padding: "20px" }}>
      <h2>Live Traffic Data</h2>
      <p><strong>Current Speed:</strong> {flow?.currentSpeed ?? "N/A"} km/h</p>
      <p><strong>Free Flow Speed:</strong> {flow?.freeFlowSpeed ?? "N/A"} km/h</p>
      <p><strong>Current Travel Time:</strong> {flow?.currentTravelTime ?? "N/A"} sec</p>
      <p><strong>Free Flow Travel Time:</strong> {flow?.freeFlowTravelTime ?? "N/A"} sec</p>
      <p><strong>Confidence:</strong> {flow?.confidence ?? "N/A"}</p>
      <p><strong>Road Closure:</strong> {flow?.roadClosure ? "Yes" : "No"}</p>
    </div>
  );
}
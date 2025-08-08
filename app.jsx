import React, { useEffect, useState } from "react";

export default function App() {
  const [propsList, setPropsList] = useState([]);
  const [selectedProp, setSelectedProp] = useState(null);
  const [result, setResult] = useState(null);
  const [loadingProps, setLoadingProps] = useState(false);
  const [loadingEval, setLoadingEval] = useState(false);
  const [error, setError] = useState("");

  // Fetch live props on mount
  useEffect(() => {
    async function fetchProps() {
      setLoadingProps(true);
      setError("");
      try {
        const res = await fetch("http://localhost:8000/props");
        if (!res.ok) throw new Error("Failed to fetch props");
        const data = await res.json();
        setPropsList(data);
      } catch (e) {
        setError(e.message);
      }
      setLoadingProps(false);
    }
    fetchProps();
  }, []);

  // Evaluate selected prop
  async function evaluateProp(prop) {
    setSelectedProp(prop);
    setLoadingEval(true);
    setResult(null);
    setError("");
    try {
      // Use default values for hs_line, salary, map_count for now
      const body = {
        player_name: prop.player,
        kill_line: prop.value,
        hs_line: 10,    // You can make this dynamic later
        salary: 15,     // Adjust as needed or get user input
        map_count: 2,
      };
      const res = await fetch("http://localhost:8000/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || "Evaluation failed");
      }
      const data = await res.json();
      setResult(data);
    } catch (e) {
      setError(e.message);
    }
    setLoadingEval(false);
  }

  return (
    <div style={{ padding: 20, fontFamily: "Arial, sans-serif" }}>
      <h2>PrizePicks CS2 Props</h2>
      {loadingProps && <p>Loading props...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      <ul style={{ listStyle: "none", padding: 0 }}>
        {propsList.map((prop, i) => (
          <li
            key={i}
            style={{
              marginBottom: 8,
              padding: 8,
              border: "1px solid #ccc",
              borderRadius: 4,
              cursor: "pointer",
              backgroundColor: selectedProp === prop ? "#eef" : "white",
            }}
            onClick={() => evaluateProp(prop)}
          >
            <strong>{prop.player}</strong> — {prop.stat}: {prop.value}
          </li>
        ))}
      </ul>

      {loadingEval && <p>Evaluating prop...</p>}

      {result && (
        <div
          style={{
            marginTop: 20,
            padding: 15,
            border: "2px solid green",
            borderRadius: 6,
            backgroundColor: "#f0fff0",
            maxWidth: 400,
          }}
        >
          <h3>Evaluation Result</h3>
          <p><strong>Verdict:</strong> {result.verdict}</p>
          <p><strong>Value Score:</strong> {result.value_score}</p>
          <p><strong>Expected Kills:</strong> {result.expected_kills}</p>
          <p><strong>Kills Per Round (KPR):</strong> {result.used_kpr}</p>
          <p><strong>Headshot %:</strong> {result.used_hs}</p>
          <p><em>{result.notes}</em></p>
        </div>
      )}
    </div>
  );
}

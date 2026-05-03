import { useState } from "react";
import DrugPipeline from "./DrugPipeline.jsx";
import CascadeSimulator from "./CascadeSimulator.jsx";

const C = {
  bg: "#0d0f14",
  panel: "#13161d",
  border: "#1e2535",
  gold: "#d4a843",
  goldDim: "#7a6025",
  text: "#d8d4cc",
  textDim: "#6a7080",
  mono: "'Courier New', monospace",
  sans: "'Palatino Linotype', 'Book Antiqua', Palatino, serif",
};

export default function App() {
  const [tool, setTool] = useState("pipeline");

  return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: C.sans }}>
      {/* Top nav */}
      <div style={{
        background: C.panel,
        borderBottom: `1px solid ${C.border}`,
        padding: "10px 24px",
        display: "flex", alignItems: "center", gap: 24,
      }}>
        <div>
          <div style={{ fontSize: 9, fontFamily: C.mono, color: C.goldDim, letterSpacing: 3, textTransform: "uppercase" }}>
            Alpha Link Project
          </div>
          <div style={{ fontSize: 13, color: C.text, fontWeight: 700, letterSpacing: -0.2 }}>
            alphalinkproject.org
          </div>
        </div>
        <div style={{ display: "flex", gap: 4, marginLeft: 16 }}>
          {[
            { id: "pipeline", label: "Drug Pipeline" },
            { id: "cascade", label: "Cascade Simulator" },
          ].map(t => (
            <button key={t.id} onClick={() => setTool(t.id)} style={{
              padding: "6px 14px", fontSize: 10, fontFamily: C.mono,
              background: tool === t.id ? C.gold : "transparent",
              color: tool === t.id ? C.bg : C.textDim,
              border: `1px solid ${tool === t.id ? C.gold : C.border}`,
              borderRadius: 4, cursor: "pointer", letterSpacing: 0.5,
              transition: "all 0.15s",
            }}>{t.label}</button>
          ))}
        </div>
        <div style={{ marginLeft: "auto", fontSize: 10, fontFamily: C.mono, color: C.textDim }}>
          HαT Research Tools · Tryptase Place
        </div>
      </div>

      {tool === "pipeline" && <DrugPipeline />}
      {tool === "cascade" && <CascadeSimulator />}
    </div>
  );
}

import { useState } from "react";

const NAVY = "#0a1628";
const GOLD = "#c9a84c";
const GOLD_LIGHT = "#e8c97a";
const GOLD_DIM = "#7a6030";
const RED = "#c94c4c";
const GREEN = "#4cc97a";
const AMBER = "#c98a4c";
const SLATE = "#1e2d45";
const SLATE2 = "#263650";
const TEXT = "#e8e0d0";
const TEXT_DIM = "#8a8070";

const CASCADE_NODES = [
  { id: "tpsab1", label: "TPSAB1 Copy Number Gain", short: "Gene", section: "Genetic", description: "Extra copies of TPSAB1 produce constitutively elevated alpha-tryptase. This is the root of the entire cascade.", evidenceLevel: "established", citations: ["Lyons et al. 2021 (PMID 34400315)", "Hernández-Hernández et al. 2021 (PMC8076508)"], gaps: [], inputs: ["copyNumber", "bst"] },
  { id: "tryptase_elevation", label: "Chronic Tryptase Elevation", short: "Tryptase", section: "Genetic", description: "BST remains persistently elevated. The α/β heterotetramer activates PAR-2 and EMR2 with distinct potency from β/β homotetramers.", evidenceLevel: "established", citations: ["Koch et al. Blood 2025", "Alheraky et al. Clinical Chemistry 2024"], gaps: [], inputs: ["bst"] },
  { id: "par2_mmp", label: "PAR-2 Activation + MMP Cascade", short: "PAR-2/MMP", section: "Tissue", description: "Tryptase activates PAR-2 on vasculature, nerves, epithelia. Activates MMP-3 → collagenase, degrades type I/IV collagen, activates proMMP-9.", evidenceLevel: "established", citations: ["PMID 2553780 (MMP-3/collagenase)", "PMID 17968569 (collagen/proMMP-9)"], gaps: [], inputs: ["bst", "triggers"] },
  { id: "cci", label: "Craniocervical Ligamentous Degradation → CCI", short: "CCI", section: "Structural", description: "Proteolytic remodeling produces progressive ligamentous laxity — not from trauma or collagen variants, but from chronic enzymatic pressure.", evidenceLevel: "hypothesis", citations: ["Griggs et al. ImmunoHorizons 2025", "Gap 6"], gaps: [6], inputs: ["bst", "generation", "triggers"] },
  { id: "glymphatic", label: "Glymphatic Drainage Impairment", short: "Glymphatic", section: "Neurological", description: "CCI compresses meningeal lymphatic outflow at C0–C1–C2. PAR-2 simultaneously disrupts the blood-brain barrier.", evidenceLevel: "hypothesis", citations: ["Nedergaard lab (glymphatic)", "Rosa et al. 2015 (CCI/CSF)", "Gap 11"], gaps: [11], inputs: ["bst", "generation"] },
  { id: "sleep_loop", label: "Sleep-Glymphatic Failure Loop", short: "Sleep Loop", section: "Neurological", description: "Elevated histamine drives H1-mediated wakefulness, impairing slow-wave sleep — when glymphatic clearance is most active. Self-sustaining loop.", evidenceLevel: "hypothesis", citations: ["Tuberomammillary H1 literature", "Nedergaard lab", "Gap 33"], gaps: [33], inputs: ["bst", "triggers"] },
  { id: "neuroinflammation", label: "Chronic Neuroinflammation", short: "Neuro-inflam", section: "Neurological", description: "Inflammatory mediators accumulate in posterior fossa. Microglia activate. Brainstem autonomic nuclei bathe in chronically inflamed environment.", evidenceLevel: "emerging", citations: ["Glymphatic literature", "PAR-2/BBB permeability", "Gap 11"], gaps: [11, 15], inputs: ["bst", "generation", "triggers"] },
  { id: "hpa_loop", label: "HPA–Mast Cell Feedback Loop", short: "HPA Loop", section: "Neurological", description: "Stress → CRH → mast cell activation → histamine/tryptase/cytokines → further HPA activation. Self-sustaining. The fire is upstream.", evidenceLevel: "established", citations: ["PMC8354134 (CRH receptors on mast cells)"], gaps: [10], inputs: ["triggers", "generation"] },
  { id: "autonomic", label: "Autonomic Dysregulation", short: "Dysautonomia", section: "Systemic", description: "Brainstem neuroinflammation disrupts NTS and dorsal vagal complex. Vagus nerve bathed in tryptase along its entire course.", evidenceLevel: "emerging", citations: ["CCI/dysautonomia literature", "Koch et al. ASH 2025"], gaps: [6, 11], inputs: ["bst", "generation", "triggers"] },
  { id: "pots", label: "POTS + Multi-System Expression", short: "POTS", section: "Systemic", description: "PAR-2 vascular permeability → chronic relative hypovolemia. Salt loading addresses intake, not retention. The vessels are leaky.", evidenceLevel: "emerging", citations: ["PAR-2 vascular permeability literature", "Caullery et al. 2025"], gaps: [5, 2], inputs: ["bst", "triggers"] },
];

const EVIDENCE_COLORS = { established: GREEN, emerging: AMBER, hypothesis: RED };
const EVIDENCE_LABELS = { established: "Established", emerging: "Emerging", hypothesis: "Hypothesis" };

function cascadeStrength(node, params) {
  const { bst, copyNumber, triggers, generation } = params;
  let base = 0;
  if (node.inputs.includes("bst")) base += Math.min((bst - 5) / 15, 1) * 40;
  if (node.inputs.includes("copyNumber")) base += Math.min((copyNumber - 2) / 4, 1) * 30;
  if (node.inputs.includes("triggers")) base += (triggers / 10) * 20;
  if (node.inputs.includes("generation")) base += ((generation - 1) / 3) * 10;
  const discount = node.evidenceLevel === "established" ? 1 : node.evidenceLevel === "emerging" ? 0.85 : 0.65;
  return Math.min(Math.round(base * discount), 100);
}

async function callAPI(prompt) {
  const isProd = window.location.hostname !== "localhost";
  if (isProd) {
    const res = await fetch("/api/analyze", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prompt }) });
    return res.json();
  } else {
    const key = import.meta.env.VITE_ANTHROPIC_KEY;
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 1000, messages: [{ role: "user", content: prompt }] }),
    });
    return res.json();
  }
}

export default function CascadeSimulator() {
  const [bst, setBst] = useState(10.8);
  const [copyNumber, setCopyNumber] = useState(3);
  const [triggers, setTriggers] = useState(5);
  const [generation, setGeneration] = useState(3);
  const [selected, setSelected] = useState(null);
  const [aiAnalysis, setAiAnalysis] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [showAnalysis, setShowAnalysis] = useState(false);

  const params = { bst, copyNumber, triggers, generation };
  const strengths = {};
  CASCADE_NODES.forEach(n => { strengths[n.id] = cascadeStrength(n, params); });
  const overallLoad = Math.round(CASCADE_NODES.reduce((s, n) => s + strengths[n.id], 0) / CASCADE_NODES.length);
  const weakestNode = CASCADE_NODES.reduce((a, b) => strengths[a.id] < strengths[b.id] ? a : b);
  const strongestNode = CASCADE_NODES.reduce((a, b) => strengths[a.id] > strengths[b.id] ? a : b);
  const hypothesisNodes = CASCADE_NODES.filter(n => n.evidenceLevel === "hypothesis");
  const hypothesisAvg = Math.round(hypothesisNodes.reduce((s, n) => s + strengths[n.id], 0) / hypothesisNodes.length);

  const bstZone = bst >= 11.4 ? { label: "Above standard range", color: RED }
    : bst >= 9.2 ? { label: "HαT flag zone (Alheraky 2024)", color: AMBER }
    : bst >= 8.0 ? { label: "HαT zone (misread as normal)", color: GOLD }
    : { label: "Below HαT threshold", color: GREEN };

  async function runAiAnalysis() {
    setAiLoading(true); setShowAnalysis(true); setAiAnalysis("");
    const prompt = `You are analyzing the HαT cascade hypothesis from "The Generational Load" by Sarah Anderson (Tryptase Place).

Parameters: BST ${bst} ng/mL | TPSAB1 Copy Number: ${copyNumber} | Trigger Load: ${triggers}/10 | Generation: ${generation}/4

Cascade activation: ${CASCADE_NODES.map(n => `${n.label}: ${strengths[n.id]}% (${n.evidenceLevel})`).join("; ")}

Overall cascade load: ${overallLoad}% | Weakest: ${weakestNode.label} (${strengths[weakestNode.id]}%) | Hypothesis avg: ${hypothesisAvg}%

Provide a concise scientific analysis (4 paragraphs): (1) what these parameters suggest about this individual's biological state, (2) where the cascade is strongest and why, (3) which links need the most research validation, (4) one specific actionable clinical or research observation. Be direct, precise, acknowledge uncertainty. Speak to a parent advocate who understands the literature deeply.`;
    try {
      const data = await callAPI(prompt);
      setAiAnalysis(data.content?.find(b => b.type === "text")?.text || "Analysis unavailable.");
    } catch { setAiAnalysis("Analysis failed."); }
    setAiLoading(false);
  }

  const sliderStyle = { width: "100%", accentColor: GOLD, cursor: "pointer" };
  const panelStyle = { background: SLATE, border: `1px solid ${GOLD_DIM}`, borderRadius: 8, padding: "12px 14px" };

  return (
    <div style={{ background: NAVY, color: TEXT, fontFamily: "'Georgia', serif", display: "flex", minHeight: "calc(100vh - 60px)" }}>
      {/* Left */}
      <div style={{ width: 270, minWidth: 270, background: "#06101e", borderRight: `1px solid ${GOLD_DIM}30`, padding: "20px 18px", overflowY: "auto" }}>
        <div style={{ fontSize: 10, fontFamily: "monospace", color: GOLD, letterSpacing: 2, textTransform: "uppercase", marginBottom: 16 }}>Parameters</div>

        {[
          { label: "Basal Serum Tryptase", val: bst, set: setBst, min: 4, max: 20, step: 0.1, unit: " ng/mL" },
          { label: "TPSAB1 Copy Number", val: copyNumber, set: setCopyNumber, min: 2, max: 6, step: 1, unit: "" },
          { label: "Trigger Accumulation", val: triggers, set: setTriggers, min: 0, max: 10, step: 1, unit: "/10" },
          { label: "Generation in Cascade", val: generation, set: setGeneration, min: 1, max: 4, step: 1, unit: "" },
        ].map(({ label, val, set, min, max, step, unit }) => (
          <div key={label} style={{ marginBottom: 18 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
              <span style={{ fontSize: 12, color: TEXT }}>{label}</span>
              <span style={{ fontFamily: "monospace", fontSize: 12, color: GOLD }}>{val}{unit}</span>
            </div>
            <input type="range" min={min} max={max} step={step} value={val} onChange={e => set(Number(e.target.value))} style={sliderStyle} />
          </div>
        ))}

        {/* BST zone */}
        <div style={{ background: `${bstZone.color}15`, border: `1px solid ${bstZone.color}40`, borderRadius: 5, padding: "5px 8px", marginBottom: 16, fontSize: 10, color: bstZone.color, fontFamily: "monospace" }}>
          {bstZone.label}
        </div>

        <div style={panelStyle}>
          <div style={{ fontSize: 10, fontFamily: "monospace", color: GOLD, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>Overall Cascade Load</div>
          <div style={{ fontSize: 32, fontWeight: 700, color: overallLoad > 60 ? RED : overallLoad > 35 ? AMBER : GREEN }}>{overallLoad}%</div>
        </div>

        <div style={{ marginTop: 10, display: "flex", gap: 6, flexDirection: "column" }}>
          {[
            ["Weakest", weakestNode.short, strengths[weakestNode.id], RED],
            ["Strongest", strongestNode.short, strengths[strongestNode.id], GREEN],
            ["Hypothesis avg", "", hypothesisAvg, hypothesisAvg > 50 ? AMBER : GREEN],
          ].map(([k, v, num, col]) => (
            <div key={k} style={{ background: SLATE, borderRadius: 6, padding: "7px 10px", fontSize: 11 }}>
              <span style={{ color: TEXT_DIM }}>{k}: </span>
              <span style={{ color: col }}>{v ? `${v} ` : ""}{num}%</span>
            </div>
          ))}
        </div>

        <button onClick={runAiAnalysis} disabled={aiLoading} style={{
          width: "100%", marginTop: 14, background: aiLoading ? SLATE : GOLD,
          color: aiLoading ? TEXT_DIM : NAVY, border: "none", borderRadius: 6,
          padding: "10px 0", fontFamily: "Georgia, serif", fontSize: 12, fontWeight: 700,
          cursor: aiLoading ? "not-allowed" : "pointer",
        }}>
          {aiLoading ? "Analyzing..." : "Run AI Analysis →"}
        </button>

        <div style={{ marginTop: 18 }}>
          <div style={{ fontSize: 10, fontFamily: "monospace", color: TEXT_DIM, textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>Evidence Level</div>
          {Object.entries(EVIDENCE_LABELS).map(([k, v]) => (
            <div key={k} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
              <div style={{ width: 10, height: 10, borderRadius: 2, background: EVIDENCE_COLORS[k] }} />
              <span style={{ fontSize: 11, color: TEXT_DIM }}>{v}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Center */}
      <div style={{ flex: 1, padding: "20px 18px", overflowY: "auto" }}>
        <div style={{ fontSize: 10, fontFamily: "monospace", color: GOLD, letterSpacing: 2, textTransform: "uppercase", marginBottom: 14 }}>Cascade Nodes — Click to Inspect</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {CASCADE_NODES.map((node, i) => {
            const strength = strengths[node.id];
            const evColor = EVIDENCE_COLORS[node.evidenceLevel];
            const isSelected = selected?.id === node.id;
            return (
              <div key={node.id} style={{ display: "flex", alignItems: "stretch", gap: 6 }}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 20 }}>
                  <div style={{ fontSize: 14, color: i === 0 ? "transparent" : `${GOLD}50` }}>▼</div>
                </div>
                <div style={{ flex: 1, background: isSelected ? SLATE2 : SLATE, border: `1px solid ${isSelected ? GOLD : "#2a3f60"}`, borderLeft: `3px solid ${evColor}`, borderRadius: 8, padding: "10px 14px", cursor: "pointer", transition: "all 0.2s" }}
                  onClick={() => setSelected(isSelected ? null : node)}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                      <div style={{ fontSize: 10, fontFamily: "monospace", color: evColor, textTransform: "uppercase", letterSpacing: 1, marginBottom: 3 }}>
                        {EVIDENCE_LABELS[node.evidenceLevel]} · {node.section}
                      </div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: TEXT }}>{node.label}</div>
                    </div>
                    {node.gaps.length > 0 && (
                      <div style={{ background: "#c94c4c22", border: "1px solid #c94c4c44", borderRadius: 4, padding: "2px 6px", fontSize: 10, color: RED, fontFamily: "monospace", marginLeft: 8 }}>Gap {node.gaps.join(",")}</div>
                    )}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 6 }}>
                    <div style={{ flex: 1, height: 5, background: "#1a2840", borderRadius: 2, overflow: "hidden" }}>
                      <div style={{ width: `${strength}%`, height: "100%", background: strength > 70 ? RED : strength > 40 ? AMBER : GREEN, borderRadius: 2, transition: "width 0.6s" }} />
                    </div>
                    <span style={{ fontFamily: "monospace", fontSize: 11, color: TEXT_DIM, minWidth: 32 }}>{strength}%</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {showAnalysis && (
          <div style={{ marginTop: 20, background: SLATE, border: `1px solid ${GOLD_DIM}`, borderRadius: 8, padding: "16px 18px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <div style={{ fontSize: 10, fontFamily: "monospace", color: GOLD, textTransform: "uppercase", letterSpacing: 2 }}>AI Analysis</div>
              <button onClick={() => setShowAnalysis(false)} style={{ background: "none", border: "none", color: TEXT_DIM, cursor: "pointer", fontSize: 18 }}>×</button>
            </div>
            {aiLoading
              ? <div style={{ fontSize: 12, color: TEXT_DIM, fontStyle: "italic" }}>Analyzing cascade parameters...</div>
              : <div style={{ fontSize: 13, color: TEXT, lineHeight: 1.7, whiteSpace: "pre-wrap" }}>{aiAnalysis}</div>
            }
          </div>
        )}
      </div>

      {/* Right */}
      <div style={{ width: 270, minWidth: 270, background: "#06101e", borderLeft: `1px solid ${GOLD_DIM}30`, padding: "20px 18px", overflowY: "auto" }}>
        {selected ? (
          <>
            <div style={{ fontSize: 10, fontFamily: "monospace", color: GOLD, textTransform: "uppercase", letterSpacing: 2, marginBottom: 10 }}>Node Detail</div>
            <div style={{ display: "inline-block", background: `${EVIDENCE_COLORS[selected.evidenceLevel]}20`, border: `1px solid ${EVIDENCE_COLORS[selected.evidenceLevel]}50`, borderRadius: 4, padding: "2px 8px", fontSize: 10, color: EVIDENCE_COLORS[selected.evidenceLevel], fontFamily: "monospace", marginBottom: 8 }}>
              {EVIDENCE_LABELS[selected.evidenceLevel]}
            </div>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: TEXT, margin: "0 0 10px", lineHeight: 1.3 }}>{selected.label}</h3>
            <div style={{ background: SLATE, borderRadius: 6, padding: "10px 12px", marginBottom: 12 }}>
              <div style={{ fontSize: 9, color: TEXT_DIM, fontFamily: "monospace", textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>Activation</div>
              <div style={{ fontSize: 28, fontWeight: 700, color: strengths[selected.id] > 60 ? RED : strengths[selected.id] > 35 ? AMBER : GREEN }}>{strengths[selected.id]}%</div>
            </div>
            <p style={{ fontSize: 12, color: TEXT_DIM, lineHeight: 1.6, marginBottom: 12 }}>{selected.description}</p>
            <div style={{ fontSize: 9, fontFamily: "monospace", color: GOLD, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>Citations</div>
            {selected.citations.map((c, i) => (
              <div key={i} style={{ fontSize: 11, color: TEXT_DIM, marginBottom: 4, lineHeight: 1.4 }}>{c}</div>
            ))}
            {selected.gaps.length > 0 && (
              <div style={{ marginTop: 12 }}>
                <div style={{ fontSize: 9, fontFamily: "monospace", color: RED, textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>Research Gaps Required</div>
                {selected.gaps.map(g => (
                  <div key={g} style={{ background: "#c94c4c15", border: "1px solid #c94c4c30", borderRadius: 5, padding: "5px 8px", marginBottom: 5, fontSize: 11, color: RED }}>Gap {g}</div>
                ))}
              </div>
            )}
          </>
        ) : (
          <div style={{ color: TEXT_DIM, fontSize: 12, lineHeight: 1.7, marginTop: 12 }}>
            <div style={{ fontSize: 10, fontFamily: "monospace", color: GOLD, letterSpacing: 2, textTransform: "uppercase", marginBottom: 10 }}>How to Use</div>
            <p>Adjust parameters on the left. Each cascade node shows live activation strength responding to your inputs.</p>
            <p style={{ marginTop: 10 }}>Click any node to inspect its mechanism, citations, and research gaps.</p>
            <p style={{ marginTop: 10 }}>Run AI Analysis for a scientific interpretation of the full cascade at your current parameters.</p>
          </div>
        )}
      </div>
    </div>
  );
}

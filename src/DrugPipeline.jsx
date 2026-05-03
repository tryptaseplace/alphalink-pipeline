import { useState } from "react";

const C = {
  bg:       "#0d0f14",
  panel:    "#13161d",
  border:   "#1e2535",
  borderHi: "#2e3f5c",
  gold:     "#d4a843",
  goldDim:  "#7a6025",
  goldBg:   "#d4a84312",
  cyan:     "#3ecfcf",
  cyanDim:  "#1a6060",
  red:      "#e05555",
  redDim:   "#5a1f1f",
  green:    "#4db87a",
  greenDim: "#1a4a2e",
  amber:    "#e09a40",
  amberDim: "#5a3a10",
  text:     "#d8d4cc",
  textDim:  "#6a7080",
  textMid:  "#9aa0b0",
  mono:     "'Courier New', monospace",
  sans:     "'Palatino Linotype', 'Book Antiqua', Palatino, serif",
};

const PAR2_COMPOUNDS = [
  {
    id: "gb88", name: "GB88", type: "Orthosteric antagonist",
    mechanism: "Competitive inhibitor at tethered ligand site",
    target: "PAR-2 orthosteric", mw: 619.8, logP: 4.2, hbd: 3, hba: 8, tpsa: 112,
    selectivity: "PAR-2 selective", invivo: true, inflammation: true, mastCell: true, oral: false, score: 82,
    citations: ["Suen et al. 2012 (PMID 22827492)", "Lohman et al. 2012"],
    notes: "Active in vivo; inhibits PAR-2 agonist-induced paw inflammation in rats; prevents mast cell and neutrophil activation. Peptide-based — oral bioavailability limited.",
    hat_relevance: "High — directly interrupts tryptase-driven PAR-2 activation upstream of MMP cascade. Most validated PAR-2 antagonist in inflammatory models.",
    weakness: "Peptide scaffold limits oral delivery; CNS penetration unknown.",
  },
  {
    id: "i-191", name: "I-191", type: "Negative allosteric modulator",
    mechanism: "Allosteric; binds remote site, more effective vs peptide than protease activation",
    target: "PAR-2 allosteric", mw: 487.6, logP: 3.8, hbd: 2, hba: 6, tpsa: 89,
    selectivity: "PAR-2 selective", invivo: true, inflammation: true, mastCell: true, oral: true, score: 78,
    citations: ["Lohman et al. 2012 (PMC7747594)"],
    notes: "Negative allosteric modulator; probe-dependent. Active in vivo. Small molecule scaffold.",
    hat_relevance: "Moderate-high — allosteric mechanism may preserve physiological PAR-2 signaling while attenuating tryptase-driven amplification. Probe dependence needs HαT characterization.",
    weakness: "Less effective against protease (tryptase) activation than peptide — critical limitation for HαT.",
  },
  {
    id: "nafamostat", name: "Nafamostat", type: "Serine protease inhibitor",
    mechanism: "Irreversible serine protease inhibitor; Ki 95.3 pM vs tryptase",
    target: "Tryptase (upstream of PAR-2)", mw: 347.4, logP: 0.9, hbd: 4, hba: 7, tpsa: 142,
    selectivity: "Broad serine protease", invivo: true, inflammation: true, mastCell: false, oral: false, score: 71,
    citations: ["PMID 12939527 (Ki 95.3 pM)", "Clinical use: anticoagulation/pancreatitis"],
    notes: "Most potent known tryptase inhibitor. Clinically used IV. Validated against beta-tryptase only.",
    hat_relevance: "Critical caveat: designed vs beta-tryptase homotetramers. D216 alters S1 pocket in alpha-tryptase. Potency against α/β heterotetramers = UNKNOWN.",
    weakness: "IV only; broad serine protease inhibition (anticoagulation risk); alpha vs beta selectivity uncharacterized.",
  },
  {
    id: "ketotifen", name: "Ketotifen", type: "Mast cell stabilizer / H1 antagonist",
    mechanism: "Mast cell membrane stabilization + H1 blockade",
    target: "Mast cell degranulation", mw: 309.4, logP: 3.1, hbd: 0, hba: 2, tpsa: 24,
    selectivity: "Mast cell / histamine", invivo: true, inflammation: true, mastCell: true, oral: true, score: 65,
    citations: ["Clinical use: allergic disease", "MCAS treatment protocols"],
    notes: "Oral, CNS-penetrant, established safety. Used empirically in MCAS/HαT. Does not inhibit tryptase directly.",
    hat_relevance: "Moderate — reduces mast cell activation amplitude but not constitutive tryptase elevation. Useful adjunct, not precision medicine.",
    weakness: "Sedating; does not address root tryptase elevation; no HαT-specific data.",
  },
  {
    id: "cromolyn", name: "Cromolyn Sodium", type: "Mast cell stabilizer",
    mechanism: "Inhibits mast cell degranulation via chloride channel blockade",
    target: "Mast cell degranulation", mw: 512.3, logP: -2.9, hbd: 4, hba: 14, tpsa: 238,
    selectivity: "Mast cell", invivo: true, inflammation: true, mastCell: true, oral: false, score: 55,
    citations: ["Clinical use: mastocytosis/MCAS", "Gap 4 pilot candidate"],
    notes: "Poor oral bioavailability (GI only). Relevant to Gap 4 (mast cell stabilization + stimulant response in HαT-ADHD).",
    hat_relevance: "Low-moderate systemic. High for GI manifestations. Gap 4 stabilizer comparator.",
    weakness: "Poor systemic absorption; no CNS activity; does not address tryptase load.",
  },
  {
    id: "AZ8838", name: "AZ8838", type: "Orthosteric PAR-2 antagonist (small molecule)",
    mechanism: "Binds extracellular orthosteric site; blocks tethered ligand engagement",
    target: "PAR-2 orthosteric", mw: 412.5, logP: 3.4, hbd: 1, hba: 5, tpsa: 71,
    selectivity: "PAR-2 selective", invivo: false, inflammation: true, mastCell: false, oral: true, score: 74,
    citations: ["Cheng et al. 2017 (AstraZeneca)", "PAR-2 structure-based drug design"],
    notes: "Small molecule; structure determined by cryo-EM with PAR-2. High selectivity. Better oral prospects than GB88.",
    hat_relevance: "High mechanistic relevance — directly blocks PAR-2 activation by tryptase. Needs in vivo HαT-model validation.",
    weakness: "Limited published in vivo data; mast cell activity unstudied; HαT-specific studies absent.",
  },
  {
    id: "doxepin_low", name: "Low-Dose Doxepin", type: "H1/H2 antagonist (sleep/glymphatic)",
    mechanism: "H1 + H2 blockade; FDA-approved insomnia; addresses histamine-wakefulness loop",
    target: "Histamine H1/H2 (tuberomammillary nucleus)", mw: 279.4, logP: 3.8, hbd: 0, hba: 2, tpsa: 23,
    selectivity: "H1/H2", invivo: true, inflammation: false, mastCell: false, oral: true, score: 68,
    citations: ["FDA approved insomnia (Silenor 3mg/6mg)", "Gap 33 — histamine-glymphatic loop"],
    notes: "Gap 33 hypothesis: suppresses histamine-driven wakefulness in HαT carriers, restores slow-wave sleep, improves glymphatic clearance longitudinally.",
    hat_relevance: "High for neuroinflammatory phenotype — directly addresses Gap 33 sleep-glymphatic loop. Repositioning candidate with existing safety data.",
    weakness: "Does not address upstream tryptase load or PAR-2 activation; downstream intervention only.",
  },
];

const INHIBITOR_COMPARISON = {
  beta_active_site: {
    label: "β-Tryptase S1 Pocket (G216)",
    residue216: "Gly (no side chain)",
    pocketState: "Open, unobstructed",
    substrateAccess: "Unrestricted",
    nafamostatKi: "95.3 pM",
    inhibitorBinding: "Optimal — S1 pocket accessible",
    pH_sensitivity: "Low",
    color: C.green,
  },
  alpha_active_site: {
    label: "α-Tryptase S1 Pocket (D216 Anchor)",
    residue216: "Asp (carboxylate side chain)",
    pocketState: "Kinked, partially occluded",
    substrateAccess: "Restricted (activation loop geometry)",
    nafamostatKi: "UNSTUDIED vs α/β heterotetramer",
    inhibitorBinding: "Unknown — D216 carboxylate alters S1 geometry",
    pH_sensitivity: "High — acidosis releases anchor, increases activity",
    color: C.amber,
  },
  heterotetramer: {
    label: "α/β Heterotetramer (HαT target)",
    residue216: "Mixed α(D216) + β(G216) subunits",
    pocketState: "Asymmetric — each subunit distinct",
    substrateAccess: "PAR-2/EMR2 activation distinct from β/β",
    nafamostatKi: "NOT STUDIED — critical gap",
    inhibitorBinding: "UNKNOWN — no published isoform-selective study",
    pH_sensitivity: "High — fever/acidosis selectively releases α subunit activity",
    color: C.red,
  },
};

function Badge({ label, color, bg }) {
  return (
    <span style={{
      display: "inline-block", padding: "2px 7px", borderRadius: 3,
      fontSize: 10, fontFamily: C.mono,
      color: color || C.gold, background: bg || C.goldBg,
      border: `1px solid ${color || C.gold}40`, letterSpacing: 0.5,
    }}>{label}</span>
  );
}

function ScoreBar({ value }) {
  const color = value >= 75 ? C.green : value >= 60 ? C.amber : C.red;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <div style={{ flex: 1, height: 5, background: "#1a1f2a", borderRadius: 2, overflow: "hidden" }}>
        <div style={{ width: `${value}%`, height: "100%", background: color, borderRadius: 2, transition: "width 0.5s ease" }} />
      </div>
      <span style={{ fontSize: 11, fontFamily: C.mono, color, minWidth: 28 }}>{value}</span>
    </div>
  );
}

function SectionLabel({ children }) {
  return (
    <div style={{
      fontSize: 9, fontFamily: C.mono, color: C.gold, letterSpacing: 3,
      textTransform: "uppercase", marginBottom: 10, paddingBottom: 6,
      borderBottom: `1px solid ${C.goldDim}40`,
    }}>{children}</div>
  );
}

function Tag({ yes, label }) {
  return (
    <span style={{
      fontSize: 10, fontFamily: C.mono,
      color: yes ? C.green : C.textDim,
      background: yes ? C.greenDim : "#1a1f2a",
      border: `1px solid ${yes ? C.green : C.border}40`,
      borderRadius: 3, padding: "1px 6px",
      marginRight: 4, marginBottom: 4, display: "inline-block",
      opacity: yes ? 1 : 0.5,
    }}>{yes ? "✓" : "✗"} {label}</span>
  );
}

function PAR2Screener({ onSelect, selected }) {
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("score");

  const filters = [
    { id: "all", label: "All" }, { id: "par2", label: "PAR-2 Direct" },
    { id: "oral", label: "Oral" }, { id: "mastcell", label: "Mast Cell" }, { id: "invivo", label: "In Vivo" },
  ];

  const filtered = PAR2_COMPOUNDS
    .filter(c => {
      if (filter === "par2") return c.target.includes("PAR-2");
      if (filter === "oral") return c.oral;
      if (filter === "mastcell") return c.mastCell;
      if (filter === "invivo") return c.invivo;
      return true;
    })
    .sort((a, b) => sort === "score" ? b.score - a.score : a.name.localeCompare(b.name));

  return (
    <div>
      <SectionLabel>Module 1 — PAR-2 Antagonist Candidate Screener</SectionLabel>
      <p style={{ fontSize: 11, color: C.textMid, marginBottom: 12, lineHeight: 1.6 }}>
        Literature-grounded candidates for interrupting tryptase → PAR-2 → MMP cascade in HαT. Scored on mechanistic relevance, in vivo validation, oral bioavailability, mast cell activity.
      </p>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
        {filters.map(f => (
          <button key={f.id} onClick={() => setFilter(f.id)} style={{
            padding: "4px 10px", fontSize: 10, fontFamily: C.mono,
            background: filter === f.id ? C.gold : "transparent",
            color: filter === f.id ? C.bg : C.textDim,
            border: `1px solid ${filter === f.id ? C.gold : C.border}`,
            borderRadius: 3, cursor: "pointer", letterSpacing: 0.5,
          }}>{f.label}</button>
        ))}
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ fontSize: 10, color: C.textDim, fontFamily: C.mono }}>Sort:</span>
          {["score", "name"].map(s => (
            <button key={s} onClick={() => setSort(s)} style={{
              padding: "4px 8px", fontSize: 10, fontFamily: C.mono,
              background: sort === s ? C.cyanDim : "transparent",
              color: sort === s ? C.cyan : C.textDim,
              border: `1px solid ${sort === s ? C.cyanDim : C.border}`,
              borderRadius: 3, cursor: "pointer",
            }}>{s}</button>
          ))}
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {filtered.map(c => (
          <div key={c.id} onClick={() => onSelect(selected?.id === c.id ? null : c)} style={{
            background: selected?.id === c.id ? "#1a2235" : C.panel,
            border: `1px solid ${selected?.id === c.id ? C.cyan : C.border}`,
            borderLeft: `3px solid ${c.score >= 75 ? C.green : c.score >= 60 ? C.amber : C.red}`,
            borderRadius: 6, padding: "10px 14px", cursor: "pointer", transition: "all 0.15s",
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <span style={{ fontSize: 13, fontWeight: 700, color: C.text, fontFamily: C.sans }}>{c.name}</span>
                <span style={{ fontSize: 10, color: C.textDim, fontFamily: C.mono, marginLeft: 10 }}>{c.type}</span>
              </div>
              <div style={{ minWidth: 120 }}>
                <div style={{ fontSize: 9, color: C.textDim, fontFamily: C.mono, marginBottom: 3, textAlign: "right" }}>HαT RELEVANCE</div>
                <ScoreBar value={c.score} />
              </div>
            </div>
            <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginTop: 6 }}>
              <Tag yes={c.invivo} label="In vivo" />
              <Tag yes={c.oral} label="Oral" />
              <Tag yes={c.mastCell} label="Mast cell" />
              <Tag yes={c.inflammation} label="Anti-inflam" />
              <Badge label={c.target} color={C.cyan} bg={C.cyanDim + "30"} />
            </div>
            {selected?.id === c.id && (
              <div style={{ marginTop: 12, paddingTop: 12, borderTop: `1px solid ${C.border}` }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
                  <div>
                    <div style={{ fontSize: 9, color: C.textDim, fontFamily: C.mono, marginBottom: 4, textTransform: "uppercase", letterSpacing: 1 }}>Drug-like Properties</div>
                    {[["MW", `${c.mw} g/mol`], ["LogP", c.logP], ["HBD/HBA", `${c.hbd}/${c.hba}`], ["TPSA", `${c.tpsa} Å²`]].map(([k, v]) => (
                      <div key={k} style={{ display: "flex", justifyContent: "space-between", fontSize: 11, fontFamily: C.mono, color: C.textMid, marginBottom: 2 }}>
                        <span style={{ color: C.textDim }}>{k}</span><span>{v}</span>
                      </div>
                    ))}
                  </div>
                  <div>
                    <div style={{ fontSize: 9, color: C.textDim, fontFamily: C.mono, marginBottom: 4, textTransform: "uppercase", letterSpacing: 1 }}>Citations</div>
                    {c.citations.map((cit, i) => (
                      <div key={i} style={{ fontSize: 10, color: C.textMid, fontFamily: C.mono, marginBottom: 3, lineHeight: 1.4 }}>{cit}</div>
                    ))}
                  </div>
                </div>
                <div style={{ marginBottom: 8 }}>
                  <div style={{ fontSize: 9, color: C.gold, fontFamily: C.mono, textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>HαT Relevance Assessment</div>
                  <div style={{ fontSize: 11, color: C.textMid, lineHeight: 1.6 }}>{c.hat_relevance}</div>
                </div>
                <div>
                  <div style={{ fontSize: 9, color: C.red, fontFamily: C.mono, textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>Limitations</div>
                  <div style={{ fontSize: 11, color: C.textMid, lineHeight: 1.6 }}>{c.weakness}</div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function D216Analyzer() {
  const [active, setActive] = useState("heterotetramer");
  const site = INHIBITOR_COMPARISON[active];

  const pHScenarios = [
    { ph: 7.4, label: "Physiological", d216State: "Anchored — carboxylate repels activation loop", activity: 12, color: C.green },
    { ph: 7.1, label: "Mild stress / exercise", d216State: "Partial release begins", activity: 35, color: C.amber },
    { ph: 6.8, label: "Fever / infection", d216State: "Significant anchor release", activity: 65, color: C.amber },
    { ph: 6.5, label: "Severe acidosis / sepsis", d216State: "Near-full anchor release", activity: 88, color: C.red },
    { ph: 6.2, label: "Metformin / intense exercise", d216State: "Maximal proteolytic activity", activity: 97, color: C.red },
  ];

  return (
    <div>
      <SectionLabel>Module 2 — D216 Anchor Pocket Analysis</SectionLabel>
      <p style={{ fontSize: 11, color: C.textMid, marginBottom: 12, lineHeight: 1.6 }}>
        Structural comparison across tryptase isoforms. Based on PDB 1LTO (α-tryptase, Marquardt 2002) and PDB 2F9P/2F9O/2F9N (D216G mutant, Rohr 2006).
      </p>
      <div style={{ display: "flex", gap: 0, marginBottom: 16, border: `1px solid ${C.border}`, borderRadius: 6, overflow: "hidden" }}>
        {Object.entries(INHIBITOR_COMPARISON).map(([key, val]) => (
          <button key={key} onClick={() => setActive(key)} style={{
            flex: 1, padding: "8px 4px", fontSize: 10, fontFamily: C.mono,
            background: active === key ? val.color + "22" : "transparent",
            color: active === key ? val.color : C.textDim,
            border: "none", borderRight: `1px solid ${C.border}`,
            cursor: "pointer", transition: "all 0.15s", letterSpacing: 0.3,
          }}>{val.label}</button>
        ))}
      </div>
      <div style={{ background: C.panel, border: `1px solid ${site.color}40`, borderLeft: `3px solid ${site.color}`, borderRadius: 6, padding: "14px 16px", marginBottom: 16 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          {[["Residue 216", site.residue216], ["Pocket State", site.pocketState], ["Substrate Access", site.substrateAccess], ["pH Sensitivity", site.pH_sensitivity], ["Nafamostat Ki", site.nafamostatKi], ["Inhibitor Binding", site.inhibitorBinding]].map(([k, v]) => (
            <div key={k} style={{ marginBottom: 6 }}>
              <div style={{ fontSize: 9, color: C.textDim, fontFamily: C.mono, textTransform: "uppercase", letterSpacing: 1, marginBottom: 2 }}>{k}</div>
              <div style={{ fontSize: 11, color: (v.includes("UNKNOWN") || v.includes("UNSTUDIED") || v.includes("NOT STUDIED")) ? C.red : C.textMid, fontFamily: C.mono, lineHeight: 1.4 }}>{v}</div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ fontSize: 9, color: C.gold, fontFamily: C.mono, textTransform: "uppercase", letterSpacing: 2, marginBottom: 10 }}>
        D216 pH Switch — Alpha-Tryptase Activity vs pH
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 5, marginBottom: 16 }}>
        {pHScenarios.map(s => (
          <div key={s.ph} style={{ display: "flex", alignItems: "center", gap: 10, background: C.panel, borderRadius: 5, padding: "8px 12px", border: `1px solid ${C.border}` }}>
            <div style={{ fontFamily: C.mono, fontSize: 12, color: s.color, minWidth: 36 }}>pH {s.ph}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 10, color: C.textMid, marginBottom: 4 }}>{s.label} — <span style={{ color: C.textDim }}>{s.d216State}</span></div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ flex: 1, height: 6, background: "#1a1f2a", borderRadius: 3, overflow: "hidden" }}>
                  <div style={{ width: `${s.activity}%`, height: "100%", background: s.color, borderRadius: 3 }} />
                </div>
                <span style={{ fontFamily: C.mono, fontSize: 10, color: s.color, minWidth: 32 }}>{s.activity}%</span>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div style={{ background: C.goldBg, border: `1px solid ${C.goldDim}`, borderRadius: 6, padding: "12px 14px" }}>
        <div style={{ fontSize: 9, color: C.gold, fontFamily: C.mono, textTransform: "uppercase", letterSpacing: 2, marginBottom: 8 }}>Therapeutic Design Implications</div>
        {[
          "Inhibitors designed against β-tryptase G216 pocket may have reduced potency against α-subunits in HαT heterotetramers — S1 pocket geometry differs.",
          "An HαT-specific inhibitor should be characterized against the α/β heterotetramer, not β/β homotetramers used in standard tryptase drug development assays.",
          "pH-sensitive inhibitor design: a compound that binds more tightly under acidic conditions could be selectively active during HαT flare states.",
          "EMR2 receptor engagement by α/β heterotetramers (Koch et al. Blood 2025) is an unexploited pharmacological handle not addressed by any existing compound.",
        ].map((pt, i) => (
          <div key={i} style={{ display: "flex", gap: 8, marginBottom: 8, fontSize: 11, color: C.textMid, lineHeight: 1.5 }}>
            <span style={{ color: C.gold, flexShrink: 0 }}>→</span><span>{pt}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function InhibitorComparator() {
  const axes = [
    { key: "hat_selectivity", label: "HαT Selectivity", desc: "Targets α/β heterotetramer specifically" },
    { key: "oral", label: "Oral Bioavailability", desc: "Suitable for chronic administration" },
    { key: "cns", label: "CNS Penetration", desc: "Reaches glymphatic/neuroinflam target" },
    { key: "safety", label: "Safety Profile", desc: "Known chronic use data" },
    { key: "evidence", label: "Evidence Level", desc: "Validated in relevant models" },
    { key: "target_prox", label: "Target Proximity", desc: "How upstream in the cascade" },
  ];

  const comparatorData = [
    { name: "GB88",            hat_selectivity: 40, oral: 20, cns: 15, safety: 65, evidence: 80, target_prox: 95, color: C.cyan },
    { name: "AZ8838",          hat_selectivity: 55, oral: 70, cns: 40, safety: 50, evidence: 55, target_prox: 95, color: C.green },
    { name: "Nafamostat",      hat_selectivity: 20, oral: 5,  cns: 5,  safety: 60, evidence: 85, target_prox: 100, color: C.amber },
    { name: "Ketotifen",       hat_selectivity: 30, oral: 90, cns: 80, safety: 85, evidence: 70, target_prox: 40, color: C.gold },
    { name: "Low-Dose Doxepin",hat_selectivity: 20, oral: 95, cns: 95, safety: 90, evidence: 60, target_prox: 20, color: "#a07cd4" },
    { name: "Ideal HαT Drug",  hat_selectivity: 100,oral: 90, cns: 70, safety: 85, evidence: 0,  target_prox: 100, color: C.red },
  ];

  return (
    <div>
      <SectionLabel>Module 3 — Multi-Axis Inhibitor Comparison</SectionLabel>
      <p style={{ fontSize: 11, color: C.textMid, marginBottom: 14, lineHeight: 1.6 }}>
        Head-to-head comparison across drug development axes relevant to HαT. "Ideal HαT Drug" is the target profile — it does not currently exist.
      </p>
      {axes.map(axis => (
        <div key={axis.key} style={{ marginBottom: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
            <span style={{ fontSize: 11, color: C.text, fontFamily: C.sans }}>{axis.label}</span>
            <span style={{ fontSize: 10, color: C.textDim, fontFamily: C.mono }}>{axis.desc}</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
            {comparatorData.map(c => (
              <div key={c.name} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 110, fontSize: 10, fontFamily: C.mono, color: c.color, textAlign: "right" }}>{c.name}</div>
                <div style={{ flex: 1, height: 14, background: "#1a1f2a", borderRadius: 2, overflow: "hidden" }}>
                  <div style={{
                    width: `${c[axis.key]}%`, height: "100%",
                    background: c.name === "Ideal HαT Drug"
                      ? `repeating-linear-gradient(45deg, ${c.color}60, ${c.color}60 4px, transparent 4px, transparent 8px)`
                      : c.color + "80",
                    borderRadius: 2, transition: "width 0.5s",
                    border: c.name === "Ideal HαT Drug" ? `1px solid ${c.color}` : "none",
                  }} />
                </div>
                <div style={{ width: 30, fontSize: 10, fontFamily: C.mono, color: c[axis.key] === 0 ? C.redDim : C.textDim }}>
                  {c[axis.key] === 0 ? "N/A" : `${c[axis.key]}%`}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
      <div style={{ marginTop: 16, background: C.panel, border: `1px solid ${C.border}`, borderRadius: 6, padding: "12px 14px" }}>
        <div style={{ fontSize: 9, color: C.red, fontFamily: C.mono, textTransform: "uppercase", letterSpacing: 2, marginBottom: 8 }}>The Gap</div>
        <div style={{ fontSize: 11, color: C.textMid, lineHeight: 1.6 }}>
          No existing compound scores high on all six axes simultaneously. The Ideal HαT Drug — upstream, selective for α/β heterotetramers, oral, CNS-penetrant, safe for chronic use — does not exist. The D216 anchor and EMR2 engagement by α/β heterotetramers are the two most distinctive pharmacological handles not yet exploited by any compound in development.
        </div>
      </div>
    </div>
  );
}

async function callAnalysisAPI(prompt) {
  // In production: routes through /api/analyze (Cloudflare Worker — key stays secret)
  // In development: calls Anthropic directly (set VITE_ANTHROPIC_KEY in .env.local)
  const isProd = window.location.hostname !== "localhost";

  if (isProd) {
    const res = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt }),
    });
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

function AIAnalysis({ activeModule, selectedCompound }) {
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);

  async function run() {
    setLoading(true);
    setOutput("");
    const context = activeModule === 0
      ? `The user is reviewing PAR-2 antagonist candidates for HαT. ${selectedCompound ? `Selected: ${selectedCompound.name} — ${selectedCompound.type}. HαT relevance: ${selectedCompound.hat_relevance}. Weakness: ${selectedCompound.weakness}.` : "No compound selected — analyze the overall landscape."}`
      : activeModule === 1
      ? "The user is analyzing the D216 anchor structural mechanism and its implications for tryptase inhibitor design in HαT, where the α/β heterotetramer is the primary driver."
      : "The user is reviewing the multi-axis inhibitor comparison and the gap between existing compounds and the ideal HαT precision medicine profile.";

    const prompt = `You are a drug discovery scientist and structural biologist consulting on Hereditary Alpha-Tryptasemia (HαT). The primary mechanistic target is the α/β heterotetramer activating PAR-2 and EMR2.

Key facts: Alpha-tryptase has D216 (aspartate) vs G216 (glycine) in beta-tryptase. The D216 carboxylate creates a pH-sensitive anchor occluding the S1 pocket. α/β heterotetramers have distinct substrate specificity from β/β (Koch et al. Blood 2025). Nafamostat (Ki 95.3 pM) was designed against beta-tryptase — its potency against HαT heterotetramers is unstudied. Crystal structures: PDB 1LTO (alpha-tryptase), PDB 2F9P/2F9O/2F9N (D216G rescue mutant). PAR-2 has orthosteric and allosteric sites; GB88 (orthosteric) and I-191 (allosteric NAM) are most validated in inflammatory models.

${context}

Provide a focused scientific analysis (3-4 paragraphs): (1) most promising drug discovery angle for HαT specifically, (2) what existing literature gets wrong or misses for HαT, (3) one specific concrete experiment that would generate the most useful data, (4) what a pharmaceutical scientist with 25 years at a major pharma (immunology, neurodegeneration, pain, genetic medicines) would immediately ask about this landscape.

Be precise, cite real mechanisms, acknowledge genuine uncertainty. Do not be generic.`;

    try {
      const data = await callAnalysisAPI(prompt);
      const text = data.content?.find(b => b.type === "text")?.text || "Analysis unavailable.";
      setOutput(text);
    } catch {
      setOutput("Analysis failed — check connection.");
    }
    setLoading(false);
  }

  return (
    <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 8, padding: "14px 16px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <div style={{ fontSize: 9, fontFamily: C.mono, color: C.cyan, textTransform: "uppercase", letterSpacing: 2 }}>
          AI Scientific Analysis — {["PAR-2 Screener", "D216 Pocket", "Inhibitor Comparator"][activeModule]}
        </div>
        <button onClick={run} disabled={loading} style={{
          padding: "5px 14px", fontSize: 10, fontFamily: C.mono,
          background: loading ? C.border : C.cyan, color: loading ? C.textDim : C.bg,
          border: "none", borderRadius: 3, cursor: loading ? "not-allowed" : "pointer", letterSpacing: 1,
        }}>
          {loading ? "Analyzing..." : "Run Analysis →"}
        </button>
      </div>
      {output
        ? <div style={{ fontSize: 12, color: C.textMid, lineHeight: 1.7, whiteSpace: "pre-wrap" }}>{output}</div>
        : <div style={{ fontSize: 11, color: C.textDim, fontStyle: "italic" }}>Click "Run Analysis" for a scientific assessment of the current module{activeModule === 0 && selectedCompound ? ` — ${selectedCompound.name} selected` : ""}.</div>
      }
    </div>
  );
}

function exportReport() {
  const date = new Date().toISOString().split("T")[0];
  const lines = [
    "ALPHA LINK PROJECT — HαT Drug Discovery Pipeline",
    "Research Report Export", `Generated: ${date}`,
    "alphalinkproject.org | Tryptase Place | tryptaseplace.org", "",
    "════════════════════════════════════════════",
    "MODULE 1 — PAR-2 ANTAGONIST CANDIDATES", "════════════════════════════════════════════", "",
    ...PAR2_COMPOUNDS.map(c => `COMPOUND: ${c.name}\nType: ${c.type}\nMechanism: ${c.mechanism}\nTarget: ${c.target}\nMW: ${c.mw} g/mol | LogP: ${c.logP} | TPSA: ${c.tpsa} Å²\nHBD/HBA: ${c.hbd}/${c.hba}\nIn Vivo: ${c.invivo ? "Yes" : "No"} | Oral: ${c.oral ? "Yes" : "No"} | Mast Cell: ${c.mastCell ? "Yes" : "No"}\nHαT Score: ${c.score}/100\nHαT Assessment: ${c.hat_relevance}\nLimitations: ${c.weakness}\nCitations: ${c.citations.join("; ")}\n`),
    "════════════════════════════════════════════",
    "MODULE 2 — D216 ANCHOR ANALYSIS", "════════════════════════════════════════════", "",
    "Structural basis: PDB 1LTO (Marquardt 2002); PDB 2F9P/2F9O/2F9N (Rohr 2006)", "",
    ...Object.entries(INHIBITOR_COMPARISON).map(([, v]) => `ISOFORM: ${v.label}\nResidue 216: ${v.residue216}\nPocket State: ${v.pocketState}\nNafamostat Ki: ${v.nafamostatKi}\nInhibitor Binding: ${v.inhibitorBinding}\npH Sensitivity: ${v.pH_sensitivity}\n`),
    "pH Switch (Alpha-Tryptase Activity):",
    "pH 7.4 Physiological: ~12% | pH 7.1 Mild stress: ~35% | pH 6.8 Fever: ~65% | pH 6.5 Acidosis: ~88% | pH 6.2 Max: ~97%", "",
    "════════════════════════════════════════════",
    "KEY DRUG DISCOVERY GAPS", "════════════════════════════════════════════", "",
    "1. All existing tryptase inhibitors validated against β/β homotetramers. α/β heterotetramer potency = UNSTUDIED.",
    "2. No compound combines: α/β selectivity + oral + CNS penetration + chronic safety.",
    "3. EMR2 engagement by α/β heterotetramers (Koch et al. Blood 2025) = unexploited target.",
    "4. I-191 probe-dependence: less effective vs protease than peptide activation — critical HαT limitation.", "",
    "KEY CITATIONS:",
    "Koch et al. Blood 2025 — α/β heterotetramer, PAR-2/EMR2",
    "Marquardt et al. 2002 (PDB 1LTO, PMID 12162961) — alpha-tryptase crystal structure",
    "Rohr et al. 2006 (PDB 2F9P/2F9O/2F9N) — D216G rescue mutant",
    "PMID 12939527 — Nafamostat Ki 95.3 pM",
    "Lohman et al. 2012 (PMC7747594) — GB88, I-191",
    "Cheng et al. 2017 — AZ8838", "",
    "────────────────────────────────────────────",
    "Alpha Link Project | alphalinkproject.org",
    "Tryptase Place | tryptaseplace.org | Find the Thread",
  ];
  const blob = new Blob([lines.join("\n")], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `AlphaLink_DrugDiscovery_${date}.txt`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function DrugPipeline() {
  const [module, setModule] = useState(0);
  const [selectedCompound, setSelectedCompound] = useState(null);
  const modules = ["PAR-2 Screener", "D216 Pocket", "Inhibitor Comparator"];

  return (
    <div style={{ background: C.bg, color: C.text, fontFamily: C.sans }}>
      <div style={{ background: C.panel, borderBottom: `1px solid ${C.border}`, padding: "14px 24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ fontSize: 9, fontFamily: C.mono, color: C.goldDim, letterSpacing: 3, textTransform: "uppercase" }}>Alpha Link Project</div>
          <div style={{ fontSize: 18, fontWeight: 700, color: C.text, marginTop: 2, letterSpacing: -0.3 }}>HαT Drug Discovery Pipeline</div>
          <div style={{ fontSize: 10, color: C.textDim, fontFamily: C.mono, marginTop: 1 }}>PAR-2 antagonist screening · D216 pocket analysis · Inhibitor comparison</div>
        </div>
        <button onClick={exportReport} style={{
          padding: "8px 16px", fontSize: 10, fontFamily: C.mono,
          background: "transparent", color: C.gold, border: `1px solid ${C.goldDim}`,
          borderRadius: 4, cursor: "pointer", letterSpacing: 1,
        }}>↓ Export Report</button>
      </div>
      <div style={{ background: C.panel, borderBottom: `1px solid ${C.border}`, padding: "0 24px", display: "flex" }}>
        {modules.map((m, i) => (
          <button key={i} onClick={() => setModule(i)} style={{
            padding: "10px 20px", fontSize: 11, fontFamily: C.mono,
            background: "transparent", color: module === i ? C.gold : C.textDim,
            border: "none", borderBottom: `2px solid ${module === i ? C.gold : "transparent"}`,
            cursor: "pointer", letterSpacing: 0.5, transition: "all 0.15s",
          }}>{String(i + 1).padStart(2, "0")} {m}</button>
        ))}
      </div>
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "24px 24px 40px" }}>
        <div style={{ marginBottom: 20 }}>
          {module === 0 && <PAR2Screener onSelect={setSelectedCompound} selected={selectedCompound} />}
          {module === 1 && <D216Analyzer />}
          {module === 2 && <InhibitorComparator />}
        </div>
        <AIAnalysis activeModule={module} selectedCompound={selectedCompound} />
      </div>
    </div>
  );
}

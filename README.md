# Alpha Link Project — HαT Drug Discovery Pipeline

**alphalinkproject.org**
Tryptase Place | tryptaseplace.org

A research-grade drug discovery and biological cascade simulation tool for
Hereditary Alpha-Tryptasemia (HαT). Built for clinical researchers, policy
advocates, and pharmaceutical scientists.

---

## Tools Included

1. **Drug Discovery Pipeline** — PAR-2 antagonist screener, D216 pocket
   analyzer, multi-axis inhibitor comparator with AI scientific analysis
   and report export.

2. **Cascade Simulator** — Interactive biological cascade model with
   adjustable parameters (BST, copy number, trigger load, generation)
   and AI analysis.

---

## Local Development

### 1. Install dependencies
```bash
npm install
```

### 2. Create a local environment file
```bash
cp .env.example .env.local
```
Edit `.env.local` and add your Anthropic API key:
```
VITE_ANTHROPIC_KEY=sk-ant-...your key here...
```
⚠️ This key is used ONLY in local development. In production (Cloudflare),
the key is stored as a secret in Cloudflare's dashboard — never in code.

### 3. Run locally
```bash
npm run dev
```
Open http://localhost:5173

---

## Deploy to Cloudflare Pages (alphalinkproject.org)

### Step 1 — Push to GitHub
1. Create a new repo at github.com (e.g. `alphalink-pipeline`)
2. In this folder, run:
```bash
git init
git add .
git commit -m "Initial deploy"
git remote add origin https://github.com/YOUR_USERNAME/alphalink-pipeline.git
git push -u origin main
```

### Step 2 — Connect to Cloudflare Pages
1. Go to dash.cloudflare.com → Workers & Pages → Create → Pages
2. Connect to Git → select your repo
3. Build settings:
   - Framework preset: **Vite**
   - Build command: `npm run build`
   - Build output directory: `dist`
4. Click **Save and Deploy**

### Step 3 — Add your API key as a secret
1. In Cloudflare Pages → your project → Settings → Environment Variables
2. Add variable:
   - Name: `ANTHROPIC_API_KEY`
   - Value: `sk-ant-...your key...`
   - ✅ Check **"Encrypt"** (makes it a secret — never visible again)
3. Redeploy

### Step 4 — Connect your domain
1. In Cloudflare Pages → Custom Domains → Add domain
2. Enter: `alphalinkproject.org`
3. Cloudflare handles DNS automatically if your domain is already in Cloudflare

---

## How the API Key Stays Secret

In production, the AI analysis buttons call `/api/analyze` — a Cloudflare
Pages Function (`functions/api/analyze.js`) that runs server-side on
Cloudflare's edge network. Your `ANTHROPIC_API_KEY` is stored as an
encrypted Cloudflare secret and injected at runtime. It never appears
in the browser, in your GitHub repo, or in any client-side code.

In local development, the app calls the Anthropic API directly using
the key from `.env.local` (which is gitignored).

---

## Project Structure

```
alphalink/
├── index.html                  # Entry point
├── vite.config.js              # Vite config
├── package.json
├── .env.example                # Template for local dev key
├── public/
│   └── favicon.svg
├── src/
│   ├── main.jsx                # React root
│   ├── App.jsx                 # Nav + tool switcher
│   ├── DrugPipeline.jsx        # Drug discovery tool
│   ├── CascadeSimulator.jsx    # Biological cascade model
│   └── index.css
└── functions/
    └── api/
        └── analyze.js          # Cloudflare Worker (API proxy)
```

---

## Key Scientific Sources

- Lyons et al. 2021 (PMID 34400315) — HαT prevalence and mechanism
- Koch et al. Blood 2025 — α/β heterotetramer, PAR-2/EMR2
- Marquardt et al. 2002 (PDB 1LTO, PMID 12162961) — alpha-tryptase structure
- Rohr et al. 2006 (PDB 2F9P/2F9O/2F9N) — D216G rescue mutant
- PMID 12939527 — Nafamostat Ki 95.3 pM vs tryptase
- Lohman et al. 2012 (PMC7747594) — GB88, I-191 PAR-2 antagonists
- Griggs et al. ImmunoHorizons 2025 — hEDS as immune disorder
- Alheraky et al. Clinical Chemistry 2024 — BST threshold ≥9.2 ng/mL

---

*"We are not treating ten diseases. We are missing one modifier."*
Tryptase Place | Find the Thread

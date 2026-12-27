# GA3 3D Biochemistry & Malting Lab

An interactive, mobile-first web application built as a QR-code digital companion for science competition booths (**YSC / OBEC Thailand**).

## Modules

1. **3D Molecular & Signaling Lab** — Interactive `3Dmol.js` WebGL viewer for Gibberellic Acid (GA3, PubChem CID `6466`) with functional group highlights (`-COOH`, C-3/C-13 `-OH`, γ-lactone ring) and the **GID1–GA3–DELLA** ternary receptor complex (RCSB PDB `2ZSH`, with Cartoon/Surface/Stick views and offline fallbacks), paired with an interactive 5-step cereal aleurone signaling cascade.
2. **Matched-Solvent Casting Spray Calculator** — Computes COA-adjusted Stock A (`1,000 mg/L`), Stock B (`100 mg/L`), and a 5-group working spray table equalizing all treatments (`T0–T4`) to identical final `% v/v` ethanol (`0.08% v/v` at default settings), plus a **No-Scale School Hack** mode for whole `1 g` bottles and pharmacy syringes (`1, 5, 10 mL`).
3. **Virtual α-Amylase & GA3 Stability Simulator** — Interactive Recharts dose-response curves (`24h / 48h / 72h`) with a `70 °C / 15 min + CaCl₂` heat-pretreatment toggle, `30 °C` first-order aqueous GA3 decay calculator (`pH 5.0` vs `pH 7.0`, plus `114 °C` autoclaving loss warning), and a KaTeX logistic growth ODE visualizer.
4. **Thai Crops & Bioassay Explorer** — Filterable agronomic guide for 10 cereals and Thai cash crops with red-badge contraindication warnings, plus a log-scale Barley Half-Seed Bioassay comparison chart (`13.09 ng/mL` coconut water vs. `0.35–34.64 ng/mL` linear range vs. `5,000–40,000 ng/mL` malting sprays).
5. **Biosafety & Lab Checklist** — Persisted pre-lab PPE & compliance checklist covering WHO Class U, GHS H319, Thailand DOA Type 3 educational exemption (`Form Wo./KS./KWK. 16`), and YSC/ISEF PHBA justification excluding live *Fusarium fujikuroi*.

## Features

- Full bilingual **Thai / English (`TH / EN`)** switch
- **Light / Dark** scientific instrument theme
- Mobile-first bottom tab bar + desktop top tab navigation

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Scientific Attribution

- **RCSB PDB `2ZSH`** (CC0 1.0 Public Domain) — Murase, K. et al., *Nature* 456, 459–463 (2008).
- **PubChem CID `6466`** (NIH / NLM Open Data) — Gibberellic Acid (GA3), C₁₉H₂₂O₆, MW 346.38 g/mol, CAS 77-06-5.

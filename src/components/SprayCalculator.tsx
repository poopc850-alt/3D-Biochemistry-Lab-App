import { useMemo, useState } from 'react';
import {
  Beaker,
  CheckCircle2,
  FlaskConical,
  Info,
  RotateCcw,
  Scale,
  Syringe,
} from 'lucide-react';
import { GA3_SPECS } from '../data/ga3Sdf';
import { UI_TEXT, pickText } from '../data/i18n';
import type { Language } from '../types/lab';
import { KaTeXMath } from './KaTeXMath';

interface SprayCalculatorProps {
  lang: Language;
}

type InputMode = 'mass' | 'seeds';

interface CropTkwPreset {
  id: string;
  labelEn: string;
  labelTh: string;
  tkwG: number;
}

const TKW_PRESETS: CropTkwPreset[] = [
  { id: 'barley', labelEn: 'Barley (40 g)', labelTh: 'ข้าวบาร์เลย์ (40 g)', tkwG: 40 },
  { id: 'kdml', labelEn: 'KDML 105 (26 g)', labelTh: 'หอมมะลิ 105 (26 g)', tkwG: 26 },
  { id: 'riceberry', labelEn: 'Riceberry (22 g)', labelTh: 'ไรซ์เบอร์รี่ (22 g)', tkwG: 22 },
  { id: 'jobs', labelEn: "Job's Tears (95 g)", labelTh: 'ลูกเดือย (95 g)', tkwG: 95 },
];

const DEFAULT_DOSES = [0, 0.25, 0.5, 1.0, 2.0];
const STOCK_A_CONC_MG_L = 1000;
const STOCK_A_ETOH_FRAC = 0.02; // 2.0% v/v of 95% ethanol in Stock A
const STOCK_B_CONC_MG_L = 100; // 10x dilution of Stock A -> 0.20% v/v EtOH
const SPRAY_ML_PER_G = 10 / 200; // 10 mL per 200 g grain = 0.05 mL/g

function syringeSuggestion(ml: number, lang: Language): string {
  if (ml <= 0.001) return lang === 'th' ? 'ไม่ต้องเติม' : 'None';
  if (ml <= 1.0) return lang === 'th' ? 'ไซริงค์ 1 mL' : '1 mL syringe';
  if (ml <= 5.0) return lang === 'th' ? 'ไซริงค์ 5 mL' : '5 mL syringe';
  if (ml <= 10.0) return lang === 'th' ? 'ไซริงค์ 10 mL' : '10 mL syringe';
  const tens = Math.floor(ml / 10);
  const rem = ml - tens * 10;
  if (rem < 0.05) {
    return lang === 'th' ? `ไซริงค์ 10 mL × ${tens}` : `${tens}× 10 mL syringe`;
  }
  const remText = Number.isInteger(rem) ? `${rem}` : rem.toFixed(1);
  return lang === 'th'
    ? `ไซริงค์ 10 mL (${tens}×10 + ${remText} mL)`
    : `${tens}×10 mL + ${remText} mL (10 mL syr.)`;
}

export function SprayCalculator({ lang }: SprayCalculatorProps) {
  const [inputMode, setInputMode] = useState<InputMode>('mass');
  const [grainMassG, setGrainMassG] = useState<number>(200);
  const [seedCount, setSeedCount] = useState<number>(5000);
  const [tkwG, setTkwG] = useState<number>(40);
  const [replicates, setReplicates] = useState<number>(4);
  const [coaPurityPct, setCoaPurityPct] = useState<number>(90);
  const [doses, setDoses] = useState<number[]>([...DEFAULT_DOSES]);
  const [noScaleHack, setNoScaleHack] = useState<boolean>(false);

  const handleReset = () => {
    setInputMode('mass');
    setGrainMassG(200);
    setSeedCount(5000);
    setTkwG(40);
    setReplicates(4);
    setCoaPurityPct(90);
    setDoses([...DEFAULT_DOSES]);
    setNoScaleHack(false);
  };

  const updateDose = (index: number, raw: string) => {
    const val = parseFloat(raw);
    setDoses((prev) =>
      prev.map((d, idx) => (idx === index ? (Number.isFinite(val) && val >= 0 ? val : 0) : d))
    );
  };

  const calc = useMemo(() => {
    const safePurity = Math.min(100, Math.max(10, coaPurityPct || 90));
    const safeReplicates = Math.max(1, Math.min(50, Math.round(replicates || 1)));
    const effectiveMassG =
      inputMode === 'mass'
        ? Math.max(10, grainMassG || 200)
        : Math.max(10, (Math.max(100, seedCount || 5000) / 1000) * Math.max(5, tkwG || 40));

    // Spray per replicate (10 mL per 200 g)
    const sprayPerRepMl = effectiveMassG * SPRAY_ML_PER_G;
    const totalSprayNeededMl = sprayPerRepMl * safeReplicates;
    // Working batch volume includes 10 mL priming overage (defaults: 4*10 + 10 = 50 mL exact)
    const primingOverageMl = 10;
    const rawBatchMl = totalSprayNeededMl + primingOverageMl;
    const batchVolumeMl = Math.max(25, Math.ceil(rawBatchMl / 5) * 5);

    // Spray concentrations (mg/L) = dose (mg/kg) / 0.05 (L/kg) = dose * 20
    const sprayConcsMgL = doses.map((d) => d / SPRAY_ML_PER_G);
    const maxConcMgL = Math.max(...sprayConcsMgL, 0);

    // Matched EtOH % v/v anchored by the highest GA3 treatment (at 40 mg/L -> 40/1000 * 2% = 0.08% v/v)
    const matchedEtohPct = (maxConcMgL / STOCK_A_CONC_MG_L) * (STOCK_A_ETOH_FRAC * 100);
    // Target total 95% ethanol volume per working batch (µL)
    const targetEtohUl = (matchedEtohPct / 100) * batchVolumeMl * 1000;

    let totalStockAMlUsed = 0;
    let totalStockBMlUsed = 0;

    const rows = doses.map((doseMgKg, idx) => {
      const concMgL = sprayConcsMgL[idx];
      const molarityUm = (concMgL / GA3_SPECS.mw) * 1000;

      // Choose Stock B (100 mg/L) for <= 20 mg/L and Stock A (1,000 mg/L) for > 20 mg/L
      let stockUsed: 'none' | 'B' | 'A' = 'none';
      let stockVolumeMl = 0;
      if (concMgL > 0 && concMgL <= 20) {
        stockUsed = 'B';
        stockVolumeMl = (concMgL / STOCK_B_CONC_MG_L) * batchVolumeMl;
        totalStockBMlUsed += stockVolumeMl;
      } else if (concMgL > 20) {
        stockUsed = 'A';
        stockVolumeMl = (concMgL / STOCK_A_CONC_MG_L) * batchVolumeMl;
        totalStockAMlUsed += stockVolumeMl;
      }

      // Ethanol carried in from GA3 stock (µL) — invariant to A vs B since B is 10x dilution of A
      const etohFromStockUl = (concMgL / STOCK_A_CONC_MG_L) * STOCK_A_ETOH_FRAC * batchVolumeMl * 1000;
      const suppEtohUl = Math.max(0, targetEtohUl - etohFromStockUl);

      // For No-Scale School Hack: 2% v/v EtOH blank carries 20 µL of 95% EtOH per 1.0 mL
      const blank2PctMl = suppEtohUl / 20;

      // DI water top-up (mL)
      const diWaterLabMl = Math.max(0, batchVolumeMl - stockVolumeMl - suppEtohUl / 1000);
      const diWaterHackMl = Math.max(0, batchVolumeMl - stockVolumeMl - blank2PctMl);

      const finalEtohPct =
        batchVolumeMl > 0
          ? ((etohFromStockUl + suppEtohUl) / (batchVolumeMl * 1000)) * 100
          : 0;

      return {
        group: `T${idx}`,
        doseMgKg,
        concMgL,
        molarityUm,
        stockUsed,
        stockVolumeMl,
        etohFromStockUl,
        suppEtohUl,
        blank2PctMl,
        diWaterLabMl,
        diWaterHackMl,
        finalEtohPct,
      };
    });

    // Stock B preparation volume (at least 100 mL, scales up if needed)
    const stockBVolumeMl = Math.max(100, Math.ceil((totalStockBMlUsed + 20) / 50) * 50);
    const stockAForStockBMl = stockBVolumeMl / 10;
    const waterForStockBMl = stockBVolumeMl - stockAForStockBMl;

    // Stock A preparation
    const minStockANeededMl = totalStockAMlUsed + stockAForStockBMl + 20;
    const stockALabVolumeMl = Math.max(100, Math.ceil(minStockANeededMl / 50) * 50);
    const stockALabPureGa3Mg = stockALabVolumeMl * (STOCK_A_CONC_MG_L / 1000);
    const stockALabPowderMg = stockALabPureGa3Mg / (safePurity / 100);
    const stockALabEtohMl = stockALabVolumeMl * STOCK_A_ETOH_FRAC;
    const stockALabWaterMl = stockALabVolumeMl - stockALabEtohMl;

    // No-Scale School Hack: whole 1.0 g pre-weighed bottle of coaPurityPct% powder
    const hackPureGa3Mg = 1000 * (safePurity / 100); // e.g., 900 mg for 90%
    const hackStockAVolumeMl = hackPureGa3Mg; // 900 mL -> exact 1,000 mg/L!
    const hackStockAEtohMl = hackStockAVolumeMl * STOCK_A_ETOH_FRAC; // 18.0 mL of 95% EtOH
    const hackStockAWaterMl = hackStockAVolumeMl - hackStockAEtohMl; // 882.0 mL DI water

    return {
      safePurity,
      safeReplicates,
      effectiveMassG,
      sprayPerRepMl,
      totalSprayNeededMl,
      batchVolumeMl,
      matchedEtohPct,
      targetEtohUl,
      rows,
      stockBVolumeMl,
      stockAForStockBMl,
      waterForStockBMl,
      stockALabVolumeMl,
      stockALabPureGa3Mg,
      stockALabPowderMg,
      stockALabEtohMl,
      stockALabWaterMl,
      hackPureGa3Mg,
      hackStockAVolumeMl,
      hackStockAEtohMl,
      hackStockAWaterMl,
    };
  }, [inputMode, grainMassG, seedCount, tkwG, replicates, coaPurityPct, doses]);

  return (
    <div className="space-y-6">
      {/* Header & No-Scale School Hack Banner */}
      <section className="lab-panel rounded-2xl p-4 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-[var(--lab-ink)] sm:text-xl">
              {pickText(
                {
                  en: UI_TEXT.tabs.calculator.fullEn,
                  th: UI_TEXT.tabs.calculator.fullTh,
                },
                lang
              )}
            </h2>
            <p className="mt-1 text-xs text-[var(--lab-ink-muted)] sm:text-sm">
              {pickText(UI_TEXT.calculator.subtitle, lang)}
            </p>
          </div>
          <button
            id="calc-reset-btn"
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 self-start rounded-lg border border-[var(--lab-border)] bg-[var(--lab-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--lab-ink-secondary)] transition hover:border-[var(--lab-accent)] hover:text-[var(--lab-ink)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {pickText(UI_TEXT.calculator.resetDefaults, lang)}
          </button>
        </div>

        {/* No-Scale School Hack Toggle Switch */}
        <div
          className={`mt-4 flex flex-col gap-3 rounded-xl border p-3.5 transition sm:flex-row sm:items-center sm:justify-between ${
            noScaleHack
              ? 'border-amber-500/50 bg-amber-500/10'
              : 'border-[var(--lab-border)] bg-[var(--lab-elevated)]'
          }`}
        >
          <div className="flex items-start gap-3">
            <div
              className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                noScaleHack
                  ? 'bg-amber-500 text-white'
                  : 'bg-[var(--lab-surface)] text-[var(--lab-ink-secondary)]'
              }`}
            >
              {noScaleHack ? <Syringe className="h-5 w-5" /> : <Scale className="h-5 w-5" />}
            </div>
            <div>
              <div className="text-sm font-bold text-[var(--lab-ink)]">
                {pickText(UI_TEXT.calculator.noScaleTitle, lang)}
              </div>
              <p className="mt-0.5 text-xs leading-relaxed text-[var(--lab-ink-secondary)]">
                {pickText(UI_TEXT.calculator.noScaleDesc, lang)}
              </p>
            </div>
          </div>

          <button
            id="no-scale-hack-toggle"
            type="button"
            role="switch"
            aria-checked={noScaleHack}
            onClick={() => setNoScaleHack((v) => !v)}
            className={`relative inline-flex h-7 w-13 shrink-0 items-center rounded-full transition-colors ${
              noScaleHack ? 'bg-amber-500' : 'bg-[var(--lab-border-strong)]'
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                noScaleHack ? 'translate-x-7' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Parameters Form Grid */}
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Grain Batch Mode + Input */}
          <div className="lab-subpanel rounded-xl p-3.5 sm:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[var(--lab-ink)]">
                {inputMode === 'mass'
                  ? pickText(UI_TEXT.calculator.grainMassLabel, lang)
                  : pickText(UI_TEXT.calculator.seedCountLabel, lang)}
              </span>
              <div className="inline-flex rounded-lg border border-[var(--lab-border)] bg-[var(--lab-surface)] p-0.5 text-[11px] font-semibold">
                <button
                  id="mode-mass-btn"
                  type="button"
                  onClick={() => setInputMode('mass')}
                  className={`rounded-md px-2.5 py-1 transition ${
                    inputMode === 'mass'
                      ? 'bg-[var(--lab-accent)] text-white'
                      : 'text-[var(--lab-ink-muted)]'
                  }`}
                >
                  {pickText(UI_TEXT.calculator.inputModeMass, lang)}
                </button>
                <button
                  id="mode-seeds-btn"
                  type="button"
                  onClick={() => setInputMode('seeds')}
                  className={`rounded-md px-2.5 py-1 transition ${
                    inputMode === 'seeds'
                      ? 'bg-[var(--lab-accent)] text-white'
                      : 'text-[var(--lab-ink-muted)]'
                  }`}
                >
                  {pickText(UI_TEXT.calculator.inputModeSeeds, lang)}
                </button>
              </div>
            </div>

            {inputMode === 'mass' ? (
              <div className="mt-2.5 flex items-center gap-3">
                <input
                  id="grain-mass-input"
                  type="number"
                  min={10}
                  max={5000}
                  step={10}
                  value={grainMassG}
                  onChange={(e) => setGrainMassG(Number(e.target.value))}
                  className="w-28 rounded-lg border border-[var(--lab-border-strong)] bg-[var(--lab-surface)] px-3 py-2 font-mono text-sm font-bold text-[var(--lab-ink)] outline-none focus:border-[var(--lab-accent)]"
                />
                <span className="text-xs text-[var(--lab-ink-muted)]">
                  g →{' '}
                  <strong className="font-mono text-[var(--lab-ink)]">
                    {calc.sprayPerRepMl.toFixed(1)} mL
                  </strong>{' '}
                  {lang === 'th' ? 'สเปรย์/ซ้ำ' : 'spray/rep'}
                </span>
              </div>
            ) : (
              <div className="mt-2.5 space-y-2.5">
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label
                      htmlFor="seed-count-input"
                      className="text-[11px] text-[var(--lab-ink-muted)]"
                    >
                      {lang === 'th' ? 'จำนวนเมล็ด' : 'Seeds'}
                    </label>
                    <input
                      id="seed-count-input"
                      type="number"
                      min={100}
                      max={100000}
                      step={500}
                      value={seedCount}
                      onChange={(e) => setSeedCount(Number(e.target.value))}
                      className="mt-1 w-full rounded-lg border border-[var(--lab-border-strong)] bg-[var(--lab-surface)] px-2.5 py-1.5 font-mono text-sm font-bold text-[var(--lab-ink)] outline-none focus:border-[var(--lab-accent)]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="tkw-input"
                      className="text-[11px] text-[var(--lab-ink-muted)]"
                    >
                      {pickText(UI_TEXT.calculator.tkwLabel, lang)}
                    </label>
                    <input
                      id="tkw-input"
                      type="number"
                      min={5}
                      max={300}
                      step={1}
                      value={tkwG}
                      onChange={(e) => setTkwG(Number(e.target.value))}
                      className="mt-1 w-full rounded-lg border border-[var(--lab-border-strong)] bg-[var(--lab-surface)] px-2.5 py-1.5 font-mono text-sm font-bold text-[var(--lab-ink)] outline-none focus:border-[var(--lab-accent)]"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {TKW_PRESETS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setTkwG(p.tkwG)}
                      className={`rounded-md border px-2 py-0.5 text-[11px] font-medium transition ${
                        tkwG === p.tkwG
                          ? 'border-[var(--lab-accent)] bg-[var(--lab-accent-soft)] text-[var(--lab-accent)]'
                          : 'border-[var(--lab-border)] bg-[var(--lab-surface)] text-[var(--lab-ink-muted)]'
                      }`}
                    >
                      {lang === 'th' ? p.labelTh : p.labelEn}
                    </button>
                  ))}
                  <span className="ml-auto font-mono text-xs font-semibold text-[var(--lab-accent)]">
                    ≈ {calc.effectiveMassG.toFixed(1)} g
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Replicates */}
          <div className="lab-subpanel rounded-xl p-3.5">
            <label
              htmlFor="replicates-input"
              className="block text-xs font-bold text-[var(--lab-ink)]"
            >
              {pickText(UI_TEXT.calculator.replicatesLabel, lang)}
            </label>
            <input
              id="replicates-input"
              type="number"
              min={1}
              max={50}
              value={replicates}
              onChange={(e) => setReplicates(Number(e.target.value))}
              className="mt-2.5 w-full rounded-lg border border-[var(--lab-border-strong)] bg-[var(--lab-surface)] px-3 py-2 font-mono text-sm font-bold text-[var(--lab-ink)] outline-none focus:border-[var(--lab-accent)]"
            />
            <p className="mt-1.5 font-mono text-[11px] text-[var(--lab-ink-muted)]">
              {calc.totalSprayNeededMl.toFixed(0)} mL + 10 mL →{' '}
              <strong className="text-[var(--lab-ink)]">{calc.batchVolumeMl} mL</strong>
            </p>
          </div>

          {/* COA Purity % */}
          <div className="lab-subpanel rounded-xl p-3.5">
            <label
              htmlFor="purity-input"
              className="block text-xs font-bold text-[var(--lab-ink)]"
            >
              {pickText(UI_TEXT.calculator.purityLabel, lang)}
            </label>
            <div className="mt-2.5 flex items-center gap-2">
              <input
                id="purity-input"
                type="number"
                min={10}
                max={100}
                step={0.5}
                value={coaPurityPct}
                onChange={(e) => setCoaPurityPct(Number(e.target.value))}
                className="w-full rounded-lg border border-[var(--lab-border-strong)] bg-[var(--lab-surface)] px-3 py-2 font-mono text-sm font-bold text-[var(--lab-ink)] outline-none focus:border-[var(--lab-accent)]"
              />
              <span className="font-mono text-sm font-bold text-[var(--lab-ink-muted)]">%</span>
            </div>
            <p className="mt-1.5 text-[11px] text-[var(--lab-ink-muted)]">
              {lang === 'th' ? 'มาตรฐาน GA3 ผง = 90%' : 'Standard reagent = 90%'}
            </p>
          </div>
        </div>

        {/* Editable 5 Target Doses */}
        <div className="mt-4">
          <div className="mb-2 text-xs font-bold text-[var(--lab-ink)]">
            {pickText(UI_TEXT.calculator.targetDosesLabel, lang)}
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {doses.map((dose, idx) => (
              <div
                key={`dose-${idx}`}
                className="rounded-xl border border-[var(--lab-border)] bg-[var(--lab-elevated)] p-2.5"
              >
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span className="font-mono text-[var(--lab-accent)]">
                    T{idx} {idx === 0 ? (lang === 'th' ? '(ควบคุม)' : '(Ctrl)') : ''}
                  </span>
                  <span className="font-mono text-[var(--lab-ink-muted)]">
                    {(dose * 20).toFixed(1)} mg/L
                  </span>
                </div>
                <div className="mt-1.5 flex items-center gap-1.5">
                  <input
                    id={`dose-input-t${idx}`}
                    type="number"
                    min={0}
                    max={25}
                    step={0.05}
                    value={dose}
                    onChange={(e) => updateDose(idx, e.target.value)}
                    className="w-full rounded-md border border-[var(--lab-border-strong)] bg-[var(--lab-surface)] px-2 py-1 font-mono text-sm font-bold text-[var(--lab-ink)] outline-none focus:border-[var(--lab-accent)]"
                  />
                  <span className="shrink-0 font-mono text-[10px] text-[var(--lab-ink-muted)]">
                    mg/kg
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stock A & Stock B Preparation Cards */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Stock A */}
        <section className="lab-panel rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--lab-accent-soft)] text-[var(--lab-accent)]">
                <FlaskConical className="h-4 w-4" />
              </div>
              <h3 className="text-sm font-bold text-[var(--lab-ink)] sm:text-base">
                {pickText(UI_TEXT.calculator.stockATitle, lang)}
              </h3>
            </div>
            <span className="rounded-md bg-[var(--lab-elevated)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--lab-ink-secondary)]">
              2.0% v/v EtOH
            </span>
          </div>

          {!noScaleHack ? (
            <div className="mt-4 space-y-3">
              <div className="grid grid-cols-3 gap-2.5">
                <div className="lab-subpanel rounded-xl p-3">
                  <div className="text-[10px] font-semibold uppercase text-[var(--lab-ink-muted)]">
                    {lang === 'th' ? `ผง GA3 (${calc.safePurity}%)` : `GA3 Powder (${calc.safePurity}%)`}
                  </div>
                  <div
                    id="stock-a-powder-mg"
                    className="mt-1 font-mono text-base font-extrabold text-[var(--lab-accent)] tabular-nums"
                  >
                    {calc.stockALabPowderMg.toFixed(2)} mg
                  </div>
                </div>
                <div className="lab-subpanel rounded-xl p-3">
                  <div className="text-[10px] font-semibold uppercase text-[var(--lab-ink-muted)]">
                    {lang === 'th' ? 'เอทานอล 95%' : '95% Ethanol'}
                  </div>
                  <div
                    id="stock-a-etoh-ml"
                    className="mt-1 font-mono text-base font-extrabold text-[var(--lab-ink)] tabular-nums"
                  >
                    {calc.stockALabEtohMl.toFixed(2)} mL
                  </div>
                </div>
                <div className="lab-subpanel rounded-xl p-3">
                  <div className="text-[10px] font-semibold uppercase text-[var(--lab-ink-muted)]">
                    {lang === 'th' ? 'น้ำกลั่น DI ปรับปริมาตร' : 'DI Water Top-Up'}
                  </div>
                  <div className="mt-1 font-mono text-base font-extrabold text-[var(--lab-ink)] tabular-nums">
                    {calc.stockALabWaterMl.toFixed(2)} mL
                  </div>
                </div>
              </div>
              <p className="text-xs leading-relaxed text-[var(--lab-ink-secondary)]">
                {lang === 'th'
                  ? `ชั่งผง GA3 ความบริสุทธิ์ ${calc.safePurity}% จำนวน ${calc.stockALabPowderMg.toFixed(2)} mg (= GA3 บริสุทธิ์ ${calc.stockALabPureGa3Mg.toFixed(1)} mg) ละลายในเอทานอล 95% ปริมาตร ${calc.stockALabEtohMl.toFixed(2)} mL จนใส แล้วเติมน้ำกลั่น DI ให้ครบ ${calc.stockALabVolumeMl} mL`
                  : `Weigh ${calc.stockALabPowderMg.toFixed(2)} mg of ${calc.safePurity}% GA3 powder (= ${calc.stockALabPureGa3Mg.toFixed(1)} mg pure GA3), fully dissolve in ${calc.stockALabEtohMl.toFixed(2)} mL of 95% ethanol, then bring to ${calc.stockALabVolumeMl} mL with DI water.`}
              </p>
              <div className="rounded-lg bg-[var(--lab-elevated)] px-3 py-2 text-xs text-[var(--lab-ink-secondary)]">
                <KaTeXMath
                  math={`m_{\\text{powder}} = \\frac{${calc.stockALabPureGa3Mg.toFixed(0)}\\text{ mg}}{${(calc.safePurity / 100).toFixed(2)}} = ${calc.stockALabPowderMg.toFixed(2)}\\text{ mg}`}
                />
              </div>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              <div className="grid grid-cols-3 gap-2.5">
                <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3">
                  <div className="text-[10px] font-semibold uppercase text-amber-700 dark:text-amber-300">
                    {lang === 'th' ? 'ใช้ทั้งขวด 1 g' : 'Whole Bottle'}
                  </div>
                  <div className="mt-1 font-mono text-base font-extrabold text-amber-700 dark:text-amber-300 tabular-nums">
                    1.00 g
                  </div>
                  <div className="font-mono text-[10px] text-[var(--lab-ink-muted)]">
                    = {calc.hackPureGa3Mg.toFixed(0)} mg GA3
                  </div>
                </div>
                <div className="lab-subpanel rounded-xl p-3">
                  <div className="text-[10px] font-semibold uppercase text-[var(--lab-ink-muted)]">
                    {lang === 'th' ? 'เอทานอล 95%' : '95% Ethanol'}
                  </div>
                  <div className="mt-1 font-mono text-base font-extrabold text-[var(--lab-ink)] tabular-nums">
                    {calc.hackStockAEtohMl.toFixed(1)} mL
                  </div>
                  <div className="text-[10px] text-[var(--lab-ink-muted)]">
                    {syringeSuggestion(calc.hackStockAEtohMl, lang)}
                  </div>
                </div>
                <div className="lab-subpanel rounded-xl p-3">
                  <div className="text-[10px] font-semibold uppercase text-[var(--lab-ink-muted)]">
                    {lang === 'th' ? 'ปริมาตรรวมสุทธิ' : 'Final Volume'}
                  </div>
                  <div className="mt-1 font-mono text-base font-extrabold text-[var(--lab-accent)] tabular-nums">
                    {calc.hackStockAVolumeMl.toFixed(0)} mL
                  </div>
                  <div className="font-mono text-[10px] text-[var(--lab-ink-muted)]">
                    +{calc.hackStockAWaterMl.toFixed(0)} mL DI
                  </div>
                </div>
              </div>
              <p className="text-xs leading-relaxed text-[var(--lab-ink-secondary)]">
                {lang === 'th'
                  ? `เทผง GA3 ขวดสำเร็จรูป 1 กรัม (${calc.safePurity}% COA = ${calc.hackPureGa3Mg.toFixed(0)} mg GA3 แท้) ทั้งหมดลงในบีกเกอร์ ละลายด้วยเอทานอล 95% จำนวน ${calc.hackStockAEtohMl.toFixed(1)} mL (ดูดด้วยไซริงค์ 10 mL) แล้วเติมน้ำกลั่น DI ให้ได้ปริมาตรรวม ${calc.hackStockAVolumeMl.toFixed(0)} mL พอดี จะได้ Stock A 1,000 mg/L โดยไม่ต้องใช้เครื่องชั่งละเอียด!`
                  : `Empty an entire pre-weighed 1 g bottle (${calc.safePurity}% COA = ${calc.hackPureGa3Mg.toFixed(0)} mg active GA3), dissolve in ${calc.hackStockAEtohMl.toFixed(1)} mL of 95% ethanol (using a 10 mL pharmacy syringe), and dilute with DI water to exactly ${calc.hackStockAVolumeMl.toFixed(0)} mL final volume for exact 1,000 mg/L Stock A—zero balance required!`}
              </p>
            </div>
          )}
        </section>

        {/* Stock B (+ 2% EtOH Blank in No-Scale Mode) */}
        <section className="lab-panel rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/12 text-sky-600 dark:text-sky-400">
                <Beaker className="h-4 w-4" />
              </div>
              <h3 className="text-sm font-bold text-[var(--lab-ink)] sm:text-base">
                {pickText(UI_TEXT.calculator.stockBTitle, lang)}
              </h3>
            </div>
            <span className="rounded-md bg-[var(--lab-elevated)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--lab-ink-secondary)]">
              10× Dilution • 0.20% EtOH
            </span>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2.5">
            <div className="lab-subpanel rounded-xl p-3">
              <div className="text-[10px] font-semibold uppercase text-[var(--lab-ink-muted)]">
                {lang === 'th' ? 'ดูด Stock A' : 'Stock A Aliquot'}
              </div>
              <div className="mt-1 font-mono text-base font-extrabold text-[var(--lab-accent)] tabular-nums">
                {calc.stockAForStockBMl.toFixed(1)} mL
              </div>
              {noScaleHack && (
                <div className="text-[10px] text-[var(--lab-ink-muted)]">
                  {syringeSuggestion(calc.stockAForStockBMl, lang)}
                </div>
              )}
            </div>
            <div className="lab-subpanel rounded-xl p-3">
              <div className="text-[10px] font-semibold uppercase text-[var(--lab-ink-muted)]">
                {lang === 'th' ? 'น้ำกลั่น DI' : 'DI Water'}
              </div>
              <div className="mt-1 font-mono text-base font-extrabold text-[var(--lab-ink)] tabular-nums">
                {calc.waterForStockBMl.toFixed(1)} mL
              </div>
            </div>
            <div className="lab-subpanel rounded-xl p-3">
              <div className="text-[10px] font-semibold uppercase text-[var(--lab-ink-muted)]">
                {lang === 'th' ? 'รวม Stock B' : 'Total Stock B'}
              </div>
              <div className="mt-1 font-mono text-base font-extrabold text-[var(--lab-ink)] tabular-nums">
                {calc.stockBVolumeMl.toFixed(0)} mL
              </div>
            </div>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-[var(--lab-ink-secondary)]">
            {lang === 'th'
              ? `เจือจาง Stock A 10 เท่า (${calc.stockAForStockBMl.toFixed(1)} mL Stock A + ${calc.waterForStockBMl.toFixed(1)} mL น้ำกลั่น DI) เพื่อให้ตวงกลุ่มความเข้มข้นต่ำ T1–T3 ได้แม่นยำในหน่วยมิลลิลิตร`
              : `Dilute Stock A 10-fold (${calc.stockAForStockBMl.toFixed(1)} mL Stock A + ${calc.waterForStockBMl.toFixed(1)} mL DI water) so lower treatments T1–T3 can be accurately pipetted/syringed in mL.`}
          </p>

          {noScaleHack && (
            <div className="mt-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 text-xs text-[var(--lab-ink-secondary)]">
              <div className="font-bold text-amber-700 dark:text-amber-300">
                {lang === 'th'
                  ? '+ เตรียมน้ำยาปรับตัวทำละลาย EtOH Blank (2.0% v/v):'
                  : '+ Prepare 2.0% v/v Ethanol Matching Blank:'}
              </div>
              <p className="mt-1">
                {lang === 'th'
                  ? 'ดูดเอทานอล 95% ปริมาตร 2.0 mL (ไซริงค์ 5 mL) + น้ำกลั่น DI 98.0 mL = 100 mL → ทำให้เติมเอทานอลชดเชยใน T0–T3 เป็นหน่วย mL ด้วยไซริงค์ 1–5 mL ได้แม่นยำแทนไมโครปิเปต!'
                  : 'Mix 2.0 mL of 95% ethanol (5 mL syringe) + 98.0 mL DI water = 100 mL blank. Every 1.00 mL delivers exactly 20.0 µL of 95% ethanol—replacing micropipettes with pharmacy syringes!'}
              </p>
            </div>
          )}
        </section>
      </div>

      {/* Step 3: Full 5-Group Working Spray Table */}
      <section className="lab-panel overflow-hidden rounded-2xl">
        <div className="flex flex-col gap-2 border-b border-[var(--lab-border)] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <h3 className="text-base font-bold text-[var(--lab-ink)] sm:text-lg">
              {pickText(UI_TEXT.calculator.tableTitle, lang)}
            </h3>
            <p className="mt-0.5 text-xs text-[var(--lab-ink-muted)]">
              {lang === 'th'
                ? `ปริมาตรเตรียมต่อกลุ่ม = ${calc.batchVolumeMl} mL (ใช้จริง ${calc.safeReplicates} ซ้ำ × ${calc.sprayPerRepMl.toFixed(1)} mL = ${calc.totalSprayNeededMl.toFixed(1)} mL + เผื่อหัวพ่น)`
                : `Batch volume per group = ${calc.batchVolumeMl} mL (${calc.safeReplicates} reps × ${calc.sprayPerRepMl.toFixed(1)} mL = ${calc.totalSprayNeededMl.toFixed(1)} mL + priming overage)`}
            </p>
          </div>
          <div className="inline-flex items-center gap-2 self-start rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3 py-1.5 sm:self-auto">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <div className="text-xs">
              <span className="text-[var(--lab-ink-muted)]">
                {pickText(UI_TEXT.calculator.etohMatchedBadge, lang)}:{' '}
              </span>
              <strong
                id="matched-etoh-pct"
                className="font-mono font-bold text-emerald-700 dark:text-emerald-300"
              >
                {calc.matchedEtohPct.toFixed(2)}% v/v
              </strong>{' '}
              <span className="font-mono text-[11px] text-[var(--lab-ink-muted)]">
                ({calc.targetEtohUl.toFixed(1)} µL / {calc.batchVolumeMl} mL)
              </span>
            </div>
          </div>
        </div>

        {/* Responsive Table */}
        <div className="overflow-x-auto">
          <table id="spray-dilution-table" className="w-full min-w-[740px] border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[var(--lab-border)] bg-[var(--lab-elevated)] text-[11px] font-bold uppercase tracking-wider text-[var(--lab-ink-muted)]">
                <th className="px-4 py-3">{lang === 'th' ? 'กลุ่ม' : 'Group'}</th>
                <th className="px-3 py-3 text-right">{lang === 'th' ? 'ขนาดยา (mg/kg)' : 'Dose (mg/kg)'}</th>
                <th className="px-3 py-3 text-right">{lang === 'th' ? 'สเปรย์ (mg/L)' : 'Spray (mg/L)'}</th>
                <th className="px-3 py-3 text-right">{lang === 'th' ? 'โมลาริตี (µM)' : 'Molarity (µM)'}</th>
                <th className="px-3 py-3 text-right">
                  {lang === 'th' ? 'ปริมาตร Stock GA3' : 'GA3 Stock Vol.'}
                </th>
                <th className="px-3 py-3 text-right">
                  {noScaleHack
                    ? lang === 'th'
                      ? 'เติม 2% EtOH Blank (mL)'
                      : 'Add 2% EtOH Blank (mL)'
                    : lang === 'th'
                      ? 'เติม 95% EtOH เพิ่ม (µL)'
                      : 'Supp. 95% EtOH (µL)'}
                </th>
                <th className="px-3 py-3 text-right">{lang === 'th' ? 'น้ำกลั่น DI (mL)' : 'DI Water (mL)'}</th>
                <th className="px-4 py-3 text-right">{lang === 'th' ? 'EtOH สุทธิ' : 'Final EtOH'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--lab-border)] font-mono tabular-nums">
              {calc.rows.map((row) => (
                <tr
                  key={row.group}
                  id={`spray-row-${row.group.toLowerCase()}`}
                  className="transition-colors hover:bg-[var(--lab-elevated)]/60"
                >
                  <td className="px-4 py-3 font-sans font-bold text-[var(--lab-ink)]">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="inline-flex h-6 w-8 items-center justify-center rounded-md bg-[var(--lab-accent-soft)] font-mono text-xs font-bold text-[var(--lab-accent)]">
                        {row.group}
                      </span>
                      {row.group === 'T0' && (
                        <span className="text-[11px] font-medium text-[var(--lab-ink-muted)]">
                          {lang === 'th' ? 'ควบคุม' : 'Control'}
                        </span>
                      )}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-right font-semibold text-[var(--lab-ink)]">
                    {row.doseMgKg.toFixed(2)}
                  </td>
                  <td className="px-3 py-3 text-right text-[var(--lab-ink-secondary)]">
                    {row.concMgL.toFixed(1)}
                  </td>
                  <td className="px-3 py-3 text-right text-[var(--lab-ink-secondary)]">
                    {row.molarityUm.toFixed(2)}
                  </td>
                  <td className="px-3 py-3 text-right">
                    {row.stockUsed === 'none' ? (
                      <span className="text-[var(--lab-ink-muted)]">0.00 mL</span>
                    ) : (
                      <div className="flex flex-col items-end">
                        <span className="font-bold text-[var(--lab-ink)]">
                          {row.stockVolumeMl.toFixed(2)} mL{' '}
                          <span
                            className={`ml-0.5 rounded px-1.5 py-0.5 text-[10px] font-bold ${
                              row.stockUsed === 'A'
                                ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                                : 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
                            }`}
                          >
                            Stock {row.stockUsed}
                          </span>
                        </span>
                        {noScaleHack && (
                          <span className="font-sans text-[10px] text-[var(--lab-ink-muted)]">
                            {syringeSuggestion(row.stockVolumeMl, lang)}
                          </span>
                        )}
                      </div>
                    )}
                  </td>
                  <td
                    id={`supp-etoh-${row.group.toLowerCase()}`}
                    className="px-3 py-3 text-right"
                  >
                    {noScaleHack ? (
                      <div className="flex flex-col items-end">
                        <span className="font-bold text-amber-700 dark:text-amber-300">
                          {row.blank2PctMl.toFixed(2)} mL
                        </span>
                        <span className="font-sans text-[10px] text-[var(--lab-ink-muted)]">
                          ({row.suppEtohUl.toFixed(1)} µL 95% • {syringeSuggestion(row.blank2PctMl, lang)})
                        </span>
                      </div>
                    ) : (
                      <span
                        className={`font-bold ${
                          row.suppEtohUl > 0
                            ? 'text-[var(--lab-accent)]'
                            : 'text-[var(--lab-ink-muted)]'
                        }`}
                      >
                        {row.suppEtohUl.toFixed(1)} µL
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-3 text-right text-[var(--lab-ink)]">
                    {(noScaleHack ? row.diWaterHackMl : row.diWaterLabMl).toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className="inline-flex rounded-md bg-emerald-500/12 px-2 py-0.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                      {row.finalEtohPct.toFixed(2)}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Scientific Explanation Footer inside Table Card */}
        <div className="flex items-start gap-2.5 border-t border-[var(--lab-border)] bg-[var(--lab-elevated)]/70 px-4 py-3 text-xs text-[var(--lab-ink-secondary)] sm:px-5">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--lab-accent)]" />
          <p className="leading-relaxed">
            {lang === 'th'
              ? `เหตุผลทางสถิติ: เนื่องจาก GA3 ละลายน้ำได้จำกัดจึงต้องใช้เอทานอล 95% เป็นตัวทำละลายร่วมใน Stock A (2% v/v) หากไม่เติมเอทานอลชดเชยใน T0–T3 กลุ่มความเข้มข้นสูงจะมีเอทานอลมากกว่า ซึ่งอาจรบกวนเยื่อหุ้มเซลล์เมล็ด การปรับทุกกลุ่มให้เท่ากันที่ ${calc.matchedEtohPct.toFixed(2)}% v/v จึงทำให้ความแตกต่างที่วัดได้เกิดจาก GA3 เพียงอย่างเดียว`
              : `Experimental Control Rationale: Because GA3 requires 95% ethanol co-solvent in Stock A (2% v/v), uncompensated dilutions would confound hormone dose with solvent concentration. Equalizing T0–T4 at exactly ${calc.matchedEtohPct.toFixed(2)}% v/v isolates pure GA3 physiological response.`}
          </p>
        </div>
      </section>
    </div>
  );
}

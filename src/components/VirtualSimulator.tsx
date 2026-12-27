import { useMemo, useState } from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  AlertTriangle,
  Flame,
  ShieldCheck,
  Thermometer,
  TrendingUp,
} from 'lucide-react';
import { UI_TEXT, pickText } from '../data/i18n';
import type { Language, Theme } from '../types/lab';
import { KaTeXMath } from './KaTeXMath';

interface VirtualSimulatorProps {
  lang: Language;
  theme: Theme;
}

const DOSE_GRID = [0, 0.25, 0.5, 0.75, 1.0, 1.25, 1.5, 1.75, 2.0];
const K_PH5 = 0.016; // h^-1 at 30 °C -> t1/2 = 43.3 h
const K_PH7 = 0.032; // h^-1 at 30 °C -> t1/2 = 21.66 h

export function VirtualSimulator({ lang, theme }: VirtualSimulatorProps) {
  // 1. Enzyme Assay State
  const [heatPretreatment, setHeatPretreatment] = useState<boolean>(true);

  // 2. Aqueous Decay State
  const [storageHours, setStorageHours] = useState<number>(24);
  const [initialConcMgL, setInitialConcMgL] = useState<number>(40);
  const [simulateAutoclave, setSimulateAutoclave] = useState<boolean>(false);

  // 3. ODE Logistic Growth State
  const [odeGa3Dose, setOdeGa3Dose] = useState<number>(0.5);
  const [carryingCapacityK, setCarryingCapacityK] = useState<number>(45);
  const [odePlotMode, setOdePlotMode] = useState<'length' | 'rate'>('length');

  const chartColors = useMemo(
    () => ({
      grid: theme === 'dark' ? '#24332b' : '#dce3de',
      axis: theme === 'dark' ? '#8fa197' : '#526058',
      tooltipBg: theme === 'dark' ? '#121a16' : '#ffffff',
      tooltipBorder: theme === 'dark' ? '#32473c' : '#c4d0c8',
      emerald: theme === 'dark' ? '#2ec28b' : '#0f7b56',
      teal: theme === 'dark' ? '#38bdf8' : '#0284c7',
      amber: theme === 'dark' ? '#f59e0b' : '#d97706',
      crimson: theme === 'dark' ? '#fb7185' : '#be123c',
      mutedLine: theme === 'dark' ? '#64748b' : '#94a3b8',
    }),
    [theme]
  );

  // === 1. Enzyme Assay Dataset ===
  const enzymeData = useMemo(() => {
    return DOSE_GRID.map((dose) => {
      // True GA3-induced de novo alpha-amylase (U/g malt, Michaelis-Menten saturation)
      const pure24 = 7.5 + 42.5 * (dose / (0.45 + dose));
      const pure48 = 19.0 + 114.0 * (dose / (0.38 + dose));
      const pure72 = 34.0 + 186.0 * (dose / (0.34 + dose));

      // Native pre-existing beta-amylase interference (heat-labile, largely GA3-independent)
      const beta24 = 104 + 4.5 * dose;
      const beta48 = 114 + 5.0 * dose;
      const beta72 = 120 + 5.5 * dose;

      return {
        dose: dose.toFixed(2),
        doseNum: dose,
        h24: Number((heatPretreatment ? pure24 : pure24 + beta24).toFixed(1)),
        h48: Number((heatPretreatment ? pure48 : pure48 + beta48).toFixed(1)),
        h72: Number((heatPretreatment ? pure72 : pure72 + beta72).toFixed(1)),
      };
    });
  }, [heatPretreatment]);

  const enzymeMetrics = useMemo(() => {
    const t0 = enzymeData[0].h72;
    const t4 = enzymeData[enzymeData.length - 1].h72;
    const fold = t4 / t0;
    const betaPctAtT0 = heatPretreatment ? 0 : Math.round((120 / t0) * 100);
    return { t0, t4, fold, betaPctAtT0 };
  }, [enzymeData, heatPretreatment]);

  // === 2. GA3 Aqueous Decay Dataset (30 °C) ===
  const decayData = useMemo(() => {
    const pts = [];
    for (let t = 0; t <= 96; t += 4) {
      const ph5Pct = 100 * Math.exp(-K_PH5 * t);
      const ph7Pct = 100 * Math.exp(-K_PH7 * t);
      const autoclavedPct = 7.5 * Math.exp(-K_PH7 * t); // >90% destroyed immediately at 114 °C
      pts.push({
        hour: t,
        ph5Pct: Number(ph5Pct.toFixed(1)),
        ph7Pct: Number(ph7Pct.toFixed(1)),
        autoclavedPct: Number(autoclavedPct.toFixed(1)),
      });
    }
    return pts;
  }, []);

  const decayAtSelectedTime = useMemo(() => {
    const ph5RemPct = 100 * Math.exp(-K_PH5 * storageHours);
    const ph7RemPct = 100 * Math.exp(-K_PH7 * storageHours);
    const ph5MgL = (initialConcMgL * ph5RemPct) / 100;
    const ph7MgL = (initialConcMgL * ph7RemPct) / 100;
    const autoclavedMgL = initialConcMgL * 0.075;
    return {
      ph5RemPct,
      ph7RemPct,
      ph5MgL,
      ph7MgL,
      autoclavedMgL,
      halfLifePh5: Math.LN2 / K_PH5, // 43.3 h
      halfLifePh7: Math.LN2 / K_PH7, // 21.66 h (~21.6 h)
    };
  }, [storageHours, initialConcMgL]);

  // === 3. ODE Logistic Growth Dataset ===
  const odeModel = useMemo(() => {
    const L0 = 2.0; // Initial embryonic acrospire/coleoptile length (mm)
    const r0 = 0.062; // Control intrinsic growth rate (h^-1)
    const rTreated = r0 + 0.088 * (odeGa3Dose / (0.4 + odeGa3Dose));

    const tInflectCtrl = Math.log((carryingCapacityK - L0) / L0) / r0;
    const tInflectTreated = Math.log((carryingCapacityK - L0) / L0) / rTreated;

    const points = [];
    for (let t = 0; t <= 96; t += 3) {
      const lCtrl =
        carryingCapacityK / (1 + ((carryingCapacityK - L0) / L0) * Math.exp(-r0 * t));
      const lTreated =
        carryingCapacityK / (1 + ((carryingCapacityK - L0) / L0) * Math.exp(-rTreated * t));

      const rateCtrl = r0 * lCtrl * (1 - lCtrl / carryingCapacityK);
      const rateTreated = rTreated * lTreated * (1 - lTreated / carryingCapacityK);

      points.push({
        hour: t,
        lCtrl: Number(lCtrl.toFixed(2)),
        lTreated: Number(lTreated.toFixed(2)),
        rateCtrl: Number(rateCtrl.toFixed(3)),
        rateTreated: Number(rateTreated.toFixed(3)),
      });
    }

    return {
      L0,
      r0,
      rTreated,
      tInflectCtrl,
      tInflectTreated,
      maxRateTreated: (rTreated * carryingCapacityK) / 4,
      points,
    };
  }, [odeGa3Dose, carryingCapacityK]);

  return (
    <div className="space-y-6">
      {/* Intro Header */}
      <div className="px-1">
        <h2 className="text-lg font-bold tracking-tight text-[var(--lab-ink)] sm:text-xl">
          {pickText(
            { en: UI_TEXT.tabs.simulator.fullEn, th: UI_TEXT.tabs.simulator.fullTh },
            lang
          )}
        </h2>
        <p className="mt-1 text-xs text-[var(--lab-ink-muted)] sm:text-sm">
          {pickText(UI_TEXT.simulator.subtitle, lang)}
        </p>
      </div>

      {/* === PANEL 1: VIRTUAL ALPHA-AMYLASE ASSAY SIMULATOR === */}
      <section id="enzyme-simulator-card" className="lab-panel rounded-2xl p-4 sm:p-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--lab-accent-soft)] text-[var(--lab-accent)]">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[var(--lab-ink)]">
                {pickText(UI_TEXT.simulator.enzymeTitle, lang)}
              </h3>
              <p className="text-xs text-[var(--lab-ink-muted)]">
                {lang === 'th'
                  ? 'หน่วยกิจกรรมเอนไซม์ (U/g มอลต์แห้ง) เทียบขนาดการพ่น GA3 (0–2.00 mg/kg)'
                  : 'Enzyme activity (U/g dry malt) across GA3 cast doses (0–2.00 mg/kg)'}
              </p>
            </div>
          </div>

          {/* 70 °C / 15 min + CaCl2 Heat Pretreatment Switch */}
          <div
            className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 transition ${
              heatPretreatment
                ? 'border-emerald-500/40 bg-emerald-500/10'
                : 'border-rose-500/45 bg-rose-500/10'
            }`}
          >
            <div className="flex items-center gap-2">
              {heatPretreatment ? (
                <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
              )}
              <span className="text-xs font-bold text-[var(--lab-ink)]">
                {pickText(UI_TEXT.simulator.heatToggleLabel, lang)}
              </span>
            </div>
            <button
              id="heat-pretreatment-toggle"
              type="button"
              role="switch"
              aria-checked={heatPretreatment}
              onClick={() => setHeatPretreatment((v) => !v)}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                heatPretreatment ? 'bg-emerald-600' : 'bg-rose-600'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                  heatPretreatment ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Dynamic Status Bar */}
        <div
          id="heat-pretreatment-status"
          className={`mt-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold ${
            heatPretreatment
              ? 'bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
              : 'bg-rose-500/12 text-rose-800 dark:text-rose-300'
          }`}
        >
          {heatPretreatment
            ? pickText(UI_TEXT.simulator.heatOnStatus, lang)
            : pickText(UI_TEXT.simulator.heatOffStatus, lang)}
        </div>

        {/* KPI Readouts */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="lab-subpanel rounded-xl p-3">
            <div className="text-[10px] font-semibold uppercase text-[var(--lab-ink-muted)]">
              {lang === 'th' ? 'ฐาน T0 (72 ชม.)' : 'T0 Baseline (72h)'}
            </div>
            <div className="mt-0.5 font-mono text-base font-extrabold text-[var(--lab-ink)] tabular-nums">
              {enzymeMetrics.t0.toFixed(1)} U/g
            </div>
          </div>
          <div className="lab-subpanel rounded-xl p-3">
            <div className="text-[10px] font-semibold uppercase text-[var(--lab-ink-muted)]">
              {lang === 'th' ? 'ค่าสูงสุด T4 (72 ชม.)' : 'T4 Peak (72h)'}
            </div>
            <div className="mt-0.5 font-mono text-base font-extrabold text-[var(--lab-accent)] tabular-nums">
              {enzymeMetrics.t4.toFixed(1)} U/g
            </div>
          </div>
          <div className="lab-subpanel rounded-xl p-3">
            <div className="text-[10px] font-semibold uppercase text-[var(--lab-ink-muted)]">
              {lang === 'th' ? 'อัตราเพิ่ม (T4 / T0)' : 'Apparent Fold (T4/T0)'}
            </div>
            <div
              className={`mt-0.5 font-mono text-base font-extrabold tabular-nums ${
                heatPretreatment
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {enzymeMetrics.fold.toFixed(2)}×
            </div>
          </div>
          <div className="lab-subpanel rounded-xl p-3">
            <div className="text-[10px] font-semibold uppercase text-[var(--lab-ink-muted)]">
              {lang === 'th' ? 'สัญญาณรบกวน β-Amylase' : 'β-Amylase Noise @ T0'}
            </div>
            <div
              className={`mt-0.5 font-mono text-base font-extrabold tabular-nums ${
                heatPretreatment
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {enzymeMetrics.betaPctAtT0}%
            </div>
          </div>
        </div>

        {/* Recharts Line Chart */}
        <div className="mt-4 h-76 w-full sm:h-84">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={enzymeData} margin={{ top: 8, right: 18, left: 4, bottom: 26 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
              <XAxis
                dataKey="dose"
                stroke={chartColors.axis}
                tick={{ fontSize: 11, fontFamily: "'Sarabun', sans-serif" }}
                label={{
                  value: lang === 'th' ? 'ขนาด GA3 (mg/kg เมล็ด)' : 'GA3 Dose (mg/kg grain)',
                  position: 'insideBottom',
                  offset: -16,
                  fill: chartColors.axis,
                  fontSize: 11,
                  fontFamily: "'Sarabun', sans-serif",
                }}
              />
              <YAxis
                domain={[0, 340]}
                stroke={chartColors.axis}
                tick={{ fontSize: 11, fontFamily: "'Sarabun', sans-serif" }}
                label={{
                  value: 'U/g',
                  angle: -90,
                  position: 'insideLeft',
                  fill: chartColors.axis,
                  fontSize: 11,
                  fontFamily: "'Sarabun', sans-serif",
                }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: chartColors.tooltipBg,
                  borderColor: chartColors.tooltipBorder,
                  borderRadius: 12,
                  fontSize: 12,
                  fontFamily: "'Sarabun', sans-serif",
                }}
              />
              <Legend
                verticalAlign="top"
                height={38}
                wrapperStyle={{ fontSize: 12, fontFamily: "'Sarabun', sans-serif" }}
              />
              {!heatPretreatment && (
                <ReferenceLine
                  y={120}
                  stroke={chartColors.crimson}
                  strokeDasharray="5 4"
                  label={{
                    value:
                      lang === 'th'
                        ? 'ฐานรบกวน β-Amylase เดิม (~120 U/g)'
                        : 'Native β-Amylase Confounding Baseline (~120 U/g)',
                    position: 'insideBottomLeft',
                    fill: chartColors.crimson,
                    fontSize: 11,
                    fontFamily: "'Sarabun', sans-serif",
                  }}
                />
              )}
              <Line
                type="monotone"
                dataKey="h24"
                name={lang === 'th' ? '24 ชม. หลังพ่น' : '24h Post-Cast'}
                stroke={chartColors.amber}
                strokeWidth={2.4}
                dot={{ r: 3.5 }}
                activeDot={{ r: 5 }}
              />
              <Line
                type="monotone"
                dataKey="h48"
                name={lang === 'th' ? '48 ชม. หลังพ่น' : '48h Post-Cast'}
                stroke={chartColors.teal}
                strokeWidth={2.5}
                dot={{ r: 3.5 }}
                activeDot={{ r: 5 }}
              />
              <Line
                type="monotone"
                dataKey="h72"
                name={lang === 'th' ? '72 ชม. หลังพ่น' : '72h Post-Cast'}
                stroke={chartColors.emerald}
                strokeWidth={3}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-[var(--lab-ink-secondary)]">
          {lang === 'th'
            ? 'กลไกห้องแล็บ: เมล็ดธัญพืชมีเอนไซม์ β-amylase สะสมอยู่เดิมจำนวนมากซึ่งให้ผลบวกกับน้ำยา DNS เช่นกัน การเติม CaCl₂ (2 mM) และอบที่ 70 °C นาน 15 นาที จะทำลาย β-amylase ที่ไม่ทนความร้อนให้หมดไป ขณะที่ Ca²⁺ ช่วยยึดโครงสร้าง α-amylase ให้คงฤทธิ์ไว้ได้อย่างแม่นยำ'
            : 'Assay Biochemistry: Dry cereal endosperm already holds abundant stored β-amylase that interferes with reducing-sugar (DNS) assays. Pre-incubating extracts with 2 mM CaCl₂ at 70 °C for 15 min irreversibly denatures heat-labile β-amylase while Ca²⁺ stabilizes true de novo α-amylase.'}
        </p>
      </section>

      {/* === PANEL 2: GA3 AQUEOUS DECAY CALCULATOR === */}
      <section id="decay-calculator-card" className="lab-panel rounded-2xl p-4 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-500/12 text-sky-600 dark:text-sky-400">
              <Thermometer className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[var(--lab-ink)]">
                {pickText(UI_TEXT.simulator.decayTitle, lang)}
              </h3>
              <p className="text-xs text-[var(--lab-ink-muted)]">
                {lang === 'th'
                  ? 'เปรียบเทียบการไฮโดรไลซิสที่ pH 5.0 (k = 0.016 h⁻¹) กับ pH 7.0 (k = 0.032 h⁻¹, t½ = 21.6 ชม.)'
                  : 'First-order hydrolysis comparing pH 5.0 (k = 0.016 h⁻¹) vs. pH 7.0 (k = 0.032 h⁻¹, t½ = 21.6 h)'}
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-[var(--lab-elevated)] px-3 py-1.5 text-xs">
            <KaTeXMath math="C(t) = C_0\,e^{-kt}, \quad t_{1/2} = \frac{\ln 2}{k}" />
          </div>
        </div>

        {/* Thermal Destruction Autoclave Warning Banner + Toggle */}
        <div className="mt-4 flex flex-col gap-3 rounded-xl border border-rose-500/45 bg-rose-500/10 p-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            <Flame className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
            <div className="text-xs leading-relaxed text-[var(--lab-ink-secondary)]">
              <span className="font-bold text-rose-700 dark:text-rose-300">
                {lang === 'th'
                  ? 'คำเตือนการนึ่งฆ่าเชื้อ (114 °C Autoclave Warning): สูญเสียฤทธิ์ >90%!'
                  : 'Thermal Destruction Warning (114 °C Autoclaving): >90% Bioactivity Lost!'}
              </span>{' '}
              {lang === 'th'
                ? 'ความร้อนสูงทำลายวงแหวน γ-lactone ของ GA3 เปลี่ยนเป็น gibberellenic acid ที่ไม่ออกฤทธิ์ ต้องใช้วิธีกรองปลอดเชื้อ 0.22 µm เท่านั้น'
                : 'Steam autoclaving at 114 °C hydrolyzes the γ-lactone ring into inactive gibberellenic/allogibberic acid. Always cold-prepare or 0.22 µm filter-sterilize.'}
            </div>
          </div>
          <button
            id="autoclave-sim-toggle"
            type="button"
            onClick={() => setSimulateAutoclave((v) => !v)}
            className={`shrink-0 rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
              simulateAutoclave
                ? 'border-rose-600 bg-rose-600 text-white'
                : 'border-rose-500/40 bg-[var(--lab-surface)] text-rose-700 hover:bg-rose-500/15 dark:text-rose-300'
            }`}
          >
            {simulateAutoclave
              ? lang === 'th'
                ? 'ซ่อนเส้นนึ่ง 114 °C'
                : 'Hide 114 °C Curve'
              : lang === 'th'
                ? 'แสดงผลนึ่ง 114 °C'
                : 'Overlay 114 °C Loss'}
          </button>
        </div>

        {/* Sliders & Live Readouts */}
        <div className="mt-4 grid gap-4 md:grid-cols-12">
          <div className="space-y-4 md:col-span-5">
            <div className="lab-subpanel rounded-xl p-3.5">
              <div className="flex items-center justify-between text-xs font-bold">
                <label htmlFor="decay-hours-slider" className="text-[var(--lab-ink)]">
                  {lang === 'th' ? 'ระยะเวลาตั้งทิ้งไว้ที่ 30 °C' : 'Benchtop Hold Time (30 °C)'}
                </label>
                <span className="font-mono text-sm text-[var(--lab-accent)] tabular-nums">
                  {storageHours} h
                </span>
              </div>
              <input
                id="decay-hours-slider"
                type="range"
                min={0}
                max={96}
                step={2}
                value={storageHours}
                onChange={(e) => setStorageHours(Number(e.target.value))}
                className="lab-slider mt-3 w-full"
              />
              <div className="mt-1.5 flex justify-between font-mono text-[10px] text-[var(--lab-ink-muted)]">
                <span>0 h</span>
                <span>21.6 h (t½ pH 7)</span>
                <span>48 h</span>
                <span>96 h</span>
              </div>
            </div>

            <div className="lab-subpanel rounded-xl p-3.5">
              <div className="text-xs font-bold text-[var(--lab-ink)]">
                {lang === 'th' ? 'ความเข้มข้นเริ่มต้น (C₀)' : 'Initial Spray Conc. (C₀)'}
              </div>
              <div className="mt-2 grid grid-cols-3 gap-1.5">
                {[10, 20, 40].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setInitialConcMgL(c)}
                    className={`rounded-lg border py-1.5 font-mono text-xs font-bold transition ${
                      initialConcMgL === c
                        ? 'border-[var(--lab-accent)] bg-[var(--lab-accent-soft)] text-[var(--lab-accent)]'
                        : 'border-[var(--lab-border)] bg-[var(--lab-surface)] text-[var(--lab-ink-secondary)]'
                    }`}
                  >
                    {c} mg/L
                  </button>
                ))}
              </div>
            </div>

            {/* Live comparison metrics */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/8 p-3">
                <div className="font-mono text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-300">
                  pH 5.0 (t½ = 43.3 h)
                </div>
                <div className="mt-1 font-mono text-lg font-extrabold text-[var(--lab-ink)] tabular-nums">
                  {decayAtSelectedTime.ph5RemPct.toFixed(1)}%
                </div>
                <div className="font-mono text-xs text-[var(--lab-ink-muted)]">
                  {decayAtSelectedTime.ph5MgL.toFixed(1)} mg/L
                </div>
              </div>
              <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3">
                <div className="font-mono text-[10px] font-bold uppercase text-amber-700 dark:text-amber-300">
                  pH 7.0 (t½ = 21.6 h)
                </div>
                <div className="mt-1 font-mono text-lg font-extrabold text-[var(--lab-ink)] tabular-nums">
                  {decayAtSelectedTime.ph7RemPct.toFixed(1)}%
                </div>
                <div className="font-mono text-xs text-[var(--lab-ink-muted)]">
                  {decayAtSelectedTime.ph7MgL.toFixed(1)} mg/L
                </div>
              </div>
            </div>
          </div>

          {/* Decay Chart */}
          <div className="h-76 w-full md:col-span-7">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={decayData} margin={{ top: 8, right: 16, left: 2, bottom: 26 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
                <XAxis
                  dataKey="hour"
                  stroke={chartColors.axis}
                  tick={{ fontSize: 11, fontFamily: "'Sarabun', sans-serif" }}
                  label={{
                    value: lang === 'th' ? 'เวลา (ชั่วโมง ที่ 30 °C)' : 'Time (hours at 30 °C)',
                    position: 'insideBottom',
                    offset: -16,
                    fill: chartColors.axis,
                    fontSize: 11,
                    fontFamily: "'Sarabun', sans-serif",
                  }}
                />
                <YAxis
                  domain={[0, 100]}
                  stroke={chartColors.axis}
                  tick={{ fontSize: 11, fontFamily: "'Sarabun', sans-serif" }}
                  unit="%"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: chartColors.tooltipBg,
                    borderColor: chartColors.tooltipBorder,
                    borderRadius: 12,
                    fontSize: 12,
                    fontFamily: "'Sarabun', sans-serif",
                  }}
                />
                <Legend
                  verticalAlign="top"
                  height={40}
                  wrapperStyle={{ fontSize: 11.5, fontFamily: "'Sarabun', sans-serif" }}
                />
                <ReferenceLine y={50} stroke={chartColors.mutedLine} strokeDasharray="4 4" />
                <ReferenceLine
                  x={storageHours}
                  stroke={chartColors.teal}
                  strokeWidth={1.8}
                  strokeDasharray="3 3"
                />
                <Line
                  type="monotone"
                  dataKey="ph5Pct"
                  name="pH 5.0 (k = 0.016 h⁻¹)"
                  stroke={chartColors.emerald}
                  strokeWidth={2.8}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="ph7Pct"
                  name="pH 7.0 (k = 0.032 h⁻¹, t½ = 21.6 h)"
                  stroke={chartColors.amber}
                  strokeWidth={2.8}
                  dot={false}
                />
                {simulateAutoclave && (
                  <Line
                    type="monotone"
                    dataKey="autoclavedPct"
                    name={lang === 'th' ? 'หลังนึ่ง 114 °C (>90% สลาย)' : 'Autoclaved 114 °C (>90% loss)'}
                    stroke={chartColors.crimson}
                    strokeWidth={2.4}
                    strokeDasharray="6 3"
                    dot={false}
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* === PANEL 3: LOGISTIC GROWTH ODE VISUALIZER === */}
      <section id="ode-visualizer-card" className="lab-panel rounded-2xl p-4 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--lab-accent-soft)] text-[var(--lab-accent)]">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[var(--lab-ink)]">
                {pickText(UI_TEXT.simulator.odeTitle, lang)}
              </h3>
              <p className="text-xs text-[var(--lab-ink-muted)]">
                {lang === 'th'
                  ? 'เลื่อนความเข้มข้น GA3 เพื่อดูการเพิ่มขึ้นของอัตราการเติบโตจำเพาะ r และจุดเปลี่ยนเว้า'
                  : 'Adjust GA3 dose to observe how intrinsic growth rate r accelerates acrospire elongation.'}
              </p>
            </div>
          </div>

          <div className="inline-flex rounded-lg border border-[var(--lab-border)] bg-[var(--lab-elevated)] p-0.5 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setOdePlotMode('length')}
              className={`rounded-md px-2.5 py-1 transition ${
                odePlotMode === 'length'
                  ? 'bg-[var(--lab-accent)] text-white'
                  : 'text-[var(--lab-ink-muted)]'
              }`}
            >
              L(t) mm
            </button>
            <button
              type="button"
              onClick={() => setOdePlotMode('rate')}
              className={`rounded-md px-2.5 py-1 transition ${
                odePlotMode === 'rate'
                  ? 'bg-[var(--lab-accent)] text-white'
                  : 'text-[var(--lab-ink-muted)]'
              }`}
            >
              dL/dt (mm/h)
            </button>
          </div>
        </div>

        {/* KaTeX Logistic ODE Equation Strip */}
        <div className="mt-4 rounded-xl border border-[var(--lab-border)] bg-[var(--lab-elevated)] px-4 py-3 text-center">
          <KaTeXMath
            display
            math={`\\frac{dL}{dt} = r\\,L\\left(1 - \\frac{L}{K}\\right) \\quad\\Longrightarrow\\quad L(t) = \\frac{K}{1 + \\left(\\frac{K - L_0}{L_0}\\right)e^{-rt}}`}
          />
          <div className="mt-1 font-mono text-[11px] text-[var(--lab-ink-muted)]">
            L₀ = {odeModel.L0.toFixed(1)} mm • K = {carryingCapacityK} mm • r(GA₃) ={' '}
            <strong className="text-[var(--lab-accent)]">
              {odeModel.rTreated.toFixed(3)} h⁻¹
            </strong>{' '}
            vs. r₀ = {odeModel.r0.toFixed(3)} h⁻¹
          </div>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-12">
          {/* Controls */}
          <div className="space-y-4 md:col-span-5">
            <div className="lab-subpanel rounded-xl p-3.5">
              <div className="flex items-center justify-between text-xs font-bold">
                <label htmlFor="ode-ga3-slider" className="text-[var(--lab-ink)]">
                  {lang === 'th' ? 'ความเข้มข้น GA3' : 'GA3 Treatment Dose'}
                </label>
                <span className="font-mono text-sm text-[var(--lab-accent)] tabular-nums">
                  {odeGa3Dose.toFixed(2)} mg/kg ({(odeGa3Dose * 20).toFixed(0)} mg/L)
                </span>
              </div>
              <input
                id="ode-ga3-slider"
                type="range"
                min={0}
                max={2.0}
                step={0.05}
                value={odeGa3Dose}
                onChange={(e) => setOdeGa3Dose(Number(e.target.value))}
                className="lab-slider mt-3 w-full"
              />
              <div className="mt-1.5 flex justify-between font-mono text-[10px] text-[var(--lab-ink-muted)]">
                <span>0.00 (T0)</span>
                <span>0.50 (T2)</span>
                <span>1.00 (T3)</span>
                <span>2.00 (T4)</span>
              </div>
            </div>

            <div className="lab-subpanel rounded-xl p-3.5">
              <div className="flex items-center justify-between text-xs font-bold">
                <label htmlFor="ode-k-slider" className="text-[var(--lab-ink)]">
                  {lang === 'th' ? 'ขีดจำกัดความยาว (K)' : 'Carrying Capacity (K)'}
                </label>
                <span className="font-mono text-sm text-[var(--lab-ink)] tabular-nums">
                  {carryingCapacityK} mm
                </span>
              </div>
              <input
                id="ode-k-slider"
                type="range"
                min={30}
                max={70}
                step={1}
                value={carryingCapacityK}
                onChange={(e) => setCarryingCapacityK(Number(e.target.value))}
                className="lab-slider mt-3 w-full"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="lab-subpanel rounded-xl p-3">
                <div className="text-[10px] font-semibold uppercase text-[var(--lab-ink-muted)]">
                  {lang === 'th' ? 'จุดเติบโตเร็วสุด (t*)' : 'Inflection Time (t*)'}
                </div>
                <div className="mt-0.5 font-mono text-base font-extrabold text-[var(--lab-accent)] tabular-nums">
                  {odeModel.tInflectTreated.toFixed(1)} h
                </div>
                <div className="font-mono text-[10px] text-[var(--lab-ink-muted)]">
                  {lang === 'th' ? 'ชุดควบคุม' : 'Ctrl'}: {odeModel.tInflectCtrl.toFixed(1)} h
                </div>
              </div>
              <div className="lab-subpanel rounded-xl p-3">
                <div className="text-[10px] font-semibold uppercase text-[var(--lab-ink-muted)]">
                  {lang === 'th' ? 'อัตราสูงสุด (rK/4)' : 'Max Rate (rK/4)'}
                </div>
                <div className="mt-0.5 font-mono text-base font-extrabold text-[var(--lab-ink)] tabular-nums">
                  {odeModel.maxRateTreated.toFixed(2)} mm/h
                </div>
                <div className="font-mono text-[10px] text-[var(--lab-ink-muted)]">
                  r = {odeModel.rTreated.toFixed(3)} h⁻¹
                </div>
              </div>
            </div>
          </div>

          {/* ODE Chart */}
          <div className="h-76 w-full md:col-span-7">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={odeModel.points} margin={{ top: 8, right: 16, left: 2, bottom: 26 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
                <XAxis
                  dataKey="hour"
                  stroke={chartColors.axis}
                  tick={{ fontSize: 11, fontFamily: "'Sarabun', sans-serif" }}
                  label={{
                    value: lang === 'th' ? 'เวลาเพาะงอก (ชั่วโมง)' : 'Germination Time (h)',
                    position: 'insideBottom',
                    offset: -16,
                    fill: chartColors.axis,
                    fontSize: 11,
                    fontFamily: "'Sarabun', sans-serif",
                  }}
                />
                <YAxis
                  stroke={chartColors.axis}
                  tick={{ fontSize: 11, fontFamily: "'Sarabun', sans-serif" }}
                  unit={odePlotMode === 'length' ? ' mm' : ''}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: chartColors.tooltipBg,
                    borderColor: chartColors.tooltipBorder,
                    borderRadius: 12,
                    fontSize: 12,
                    fontFamily: "'Sarabun', sans-serif",
                  }}
                />
                <Legend
                  verticalAlign="top"
                  height={40}
                  wrapperStyle={{ fontSize: 11.5, fontFamily: "'Sarabun', sans-serif" }}
                />
                {odePlotMode === 'length' ? (
                  <>
                    <Line
                      type="monotone"
                      dataKey="lTreated"
                      name={
                        lang === 'th'
                          ? `GA3 ${odeGa3Dose.toFixed(2)} mg/kg (r = ${odeModel.rTreated.toFixed(3)})`
                          : `GA3 ${odeGa3Dose.toFixed(2)} mg/kg (r = ${odeModel.rTreated.toFixed(3)})`
                      }
                      stroke={chartColors.emerald}
                      strokeWidth={3}
                      dot={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="lCtrl"
                      name={
                        lang === 'th'
                          ? `ควบคุม T0 (r₀ = ${odeModel.r0.toFixed(3)})`
                          : `Control T0 (r₀ = ${odeModel.r0.toFixed(3)})`
                      }
                      stroke={chartColors.mutedLine}
                      strokeWidth={2}
                      strokeDasharray="5 4"
                      dot={false}
                    />
                  </>
                ) : (
                  <>
                    <Line
                      type="monotone"
                      dataKey="rateTreated"
                      name={
                        lang === 'th'
                          ? `อัตรา dL/dt (GA3 ${odeGa3Dose.toFixed(2)} mg/kg)`
                          : `Growth Rate dL/dt (GA3 ${odeGa3Dose.toFixed(2)} mg/kg)`
                      }
                      stroke={chartColors.teal}
                      strokeWidth={3}
                      dot={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="rateCtrl"
                      name={lang === 'th' ? 'อัตรา dL/dt ชุดควบคุม T0' : 'Control T0 dL/dt'}
                      stroke={chartColors.mutedLine}
                      strokeWidth={2}
                      strokeDasharray="5 4"
                      dot={false}
                    />
                  </>
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    </div>
  );
}

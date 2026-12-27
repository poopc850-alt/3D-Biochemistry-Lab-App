import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertOctagon,
  Clock,
  Droplets,
  FlaskRound,
  Search,
  Sprout,
  Wheat,
} from 'lucide-react';
import { BIOASSAY_REFERENCES, THAI_CROPS } from '../data/crops';
import { UI_TEXT, pickText } from '../data/i18n';
import type { CropCategory, Language, Theme } from '../types/lab';

interface ThaiCropsExplorerProps {
  lang: Language;
  theme: Theme;
}

type FilterMode = 'all' | CropCategory;

const DILUTION_STEPS = [1, 10, 50, 100, 500, 1000, 2000, 5000];

const TEST_SAMPLES = [
  {
    id: 'coconut',
    labelEn: 'Young Green Coconut Water (13.09 ng/mL)',
    labelTh: 'น้ำมะพร้าวอ่อน (13.09 ng/mL)',
    concNgMl: 13.09,
  },
  {
    id: 'spray-t1',
    labelEn: 'Malting Spray T1 — 5 mg/L (5,000 ng/mL)',
    labelTh: 'สเปรย์มอลต์ T1 — 5 mg/L (5,000 ng/mL)',
    concNgMl: 5000,
  },
  {
    id: 'spray-t2',
    labelEn: 'Malting Spray T2 — 10 mg/L (10,000 ng/mL)',
    labelTh: 'สเปรย์มอลต์ T2 — 10 mg/L (10,000 ng/mL)',
    concNgMl: 10000,
  },
  {
    id: 'spray-t4',
    labelEn: 'Malting Spray T4 — 40 mg/L (40,000 ng/mL)',
    labelTh: 'สเปรย์มอลต์ T4 — 40 mg/L (40,000 ng/mL)',
    concNgMl: 40000,
  },
];

export function ThaiCropsExplorer({ lang, theme }: ThaiCropsExplorerProps) {
  const [filter, setFilter] = useState<FilterMode>('all');
  const [query, setQuery] = useState('');
  const [selectedSampleId, setSelectedSampleId] = useState<string>('coconut');
  const [dilutionIdx, setDilutionIdx] = useState<number>(0);

  const filteredCrops = useMemo(() => {
    const q = query.trim().toLowerCase();
    return THAI_CROPS.filter((crop) => {
      if (filter !== 'all' && crop.category !== filter) return false;
      if (!q) return true;
      return (
        crop.name.en.toLowerCase().includes(q) ||
        crop.name.th.toLowerCase().includes(q) ||
        crop.scientificName.toLowerCase().includes(q) ||
        crop.warningBadge.en.toLowerCase().includes(q) ||
        crop.warningBadge.th.toLowerCase().includes(q) ||
        crop.effects.en.toLowerCase().includes(q)
      );
    });
  }, [filter, query]);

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
    }),
    [theme]
  );

  // Transform ng/mL to shifted log10 scale: log10(conc) + 1 so 0.35 ng/mL plots clearly above zero
  const bioassayChartData = useMemo(() => {
    return BIOASSAY_REFERENCES.map((ref) => ({
      id: ref.id,
      shortName:
        ref.id === 'linear-min'
          ? '0.35 ng/mL\n(1 nM Min)'
          : ref.id === 'coconut-water'
            ? lang === 'th'
              ? 'น้ำมะพร้าวอ่อน\n13.09 ng/mL'
              : 'Coconut Water\n13.09 ng/mL'
            : ref.id === 'linear-max'
              ? '34.64 ng/mL\n(100 nM Max)'
              : ref.id === 'spray-t1'
                ? 'T1 Spray\n5,000 ng/mL'
                : ref.id === 'spray-t2'
                  ? 'T2 Spray\n10,000 ng/mL'
                  : 'T4 Spray\n40,000 ng/mL',
      fullName: pickText(ref.label, lang),
      concentrationNgMl: ref.concentrationNgMl,
      molarityNm: ref.molarityNm,
      // Store actual log10(ng/mL) for clean scientific axis
      log10NgMl: Number(Math.log10(ref.concentrationNgMl).toFixed(2)),
      category: ref.category,
      note: pickText(ref.note, lang),
    }));
  }, [lang]);

  const activeSample =
    TEST_SAMPLES.find((s) => s.id === selectedSampleId) ?? TEST_SAMPLES[0];
  const dilutionFactor = DILUTION_STEPS[dilutionIdx];
  const dilutedConc = activeSample.concNgMl / dilutionFactor;
  const assayStatus: 'below' | 'linear' | 'saturated' =
    dilutedConc < 0.35
      ? 'below'
      : dilutedConc <= 34.64
        ? 'linear'
        : 'saturated';

  return (
    <div className="space-y-6">
      {/* Header + Filter Controls */}
      <section className="lab-panel rounded-2xl p-4 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-[var(--lab-ink)] sm:text-xl">
              {pickText(
                { en: UI_TEXT.tabs.crops.fullEn, th: UI_TEXT.tabs.crops.fullTh },
                lang
              )}
            </h2>
            <p className="mt-1 text-xs text-[var(--lab-ink-muted)] sm:text-sm">
              {pickText(UI_TEXT.crops.subtitle, lang)}
            </p>
          </div>

          {/* Search Input */}
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--lab-ink-muted)]" />
            <input
              id="crop-search-input"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                lang === 'th' ? 'ค้นหาพืช, PBZ, ข้าว, อ้อย...' : 'Search crop, PBZ, rice...'
              }
              className="w-full rounded-xl border border-[var(--lab-border-strong)] bg-[var(--lab-surface)] py-2 pl-9 pr-3 text-xs text-[var(--lab-ink)] outline-none placeholder:text-[var(--lab-ink-muted)] focus:border-[var(--lab-accent)] sm:text-sm"
            />
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-4 flex flex-wrap gap-2">
          {(
            [
              { id: 'all', label: UI_TEXT.crops.filterAll, icon: Sprout },
              { id: 'cereal', label: UI_TEXT.crops.filterCereals, icon: Wheat },
              { id: 'cash', label: UI_TEXT.crops.filterCash, icon: Droplets },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = filter === item.id;
            return (
              <button
                key={item.id}
                id={`crop-filter-${item.id}`}
                type="button"
                onClick={() => setFilter(item.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                  active
                    ? 'border-[var(--lab-accent)] bg-[var(--lab-accent)] text-white shadow-sm'
                    : 'border-[var(--lab-border)] bg-[var(--lab-elevated)] text-[var(--lab-ink-secondary)] hover:border-[var(--lab-border-strong)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {pickText(item.label, lang)}
              </button>
            );
          })}
        </div>

        {/* Filterable Crop Card Grid */}
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {filteredCrops.map((crop) => {
            const badgeStyle =
              crop.warningSeverity === 'critical'
                ? 'bg-rose-600 text-white'
                : crop.warningSeverity === 'research-gap'
                  ? 'bg-rose-500/15 text-rose-700 border border-rose-500/40 dark:text-rose-300'
                  : crop.warningSeverity === 'control'
                    ? 'bg-slate-600 text-white dark:bg-slate-700'
                    : 'bg-rose-500/15 text-rose-700 border border-rose-500/35 dark:text-rose-300';

            return (
              <article
                key={crop.id}
                id={`crop-card-${crop.id}`}
                className="flex flex-col justify-between rounded-2xl border border-[var(--lab-border)] bg-[var(--lab-surface)] p-4 transition hover:border-[var(--lab-border-strong)]"
              >
                <div>
                  {/* Top Title + Category Pill */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-bold text-[var(--lab-ink)]">
                        {pickText(crop.name, lang)}
                      </h3>
                      <p className="text-xs italic text-[var(--lab-ink-muted)]">
                        {crop.scientificName}
                        {crop.cultivarNote ? ` — ${pickText(crop.cultivarNote, lang)}` : ''}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-md px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                        crop.category === 'cereal'
                          ? 'bg-[var(--lab-accent-soft)] text-[var(--lab-accent)]'
                          : 'bg-sky-500/12 text-sky-700 dark:text-sky-300'
                      }`}
                    >
                      {crop.category === 'cereal'
                        ? lang === 'th'
                          ? 'ธัญพืช'
                          : 'Cereal'
                        : lang === 'th'
                          ? 'พืชเศรษฐกิจ'
                          : 'Cash Crop'}
                    </span>
                  </div>

                  {/* Optional Highlight Stat */}
                  {crop.highlightStat && (
                    <div className="mt-2.5 inline-flex items-center rounded-lg bg-emerald-500/12 px-2.5 py-1 font-mono text-xs font-bold text-emerald-700 dark:text-emerald-300">
                      {pickText(crop.highlightStat, lang)}
                    </div>
                  )}

                  {/* Dose & Timing Metadata */}
                  <div className="mt-3 space-y-2 text-xs">
                    <div className="flex items-start gap-2">
                      <FlaskRound className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--lab-accent)]" />
                      <div>
                        <span className="font-semibold text-[var(--lab-ink)]">
                          {lang === 'th' ? 'อัตราแนะนำ: ' : 'Recommended Rate: '}
                        </span>
                        <span className="font-mono text-[var(--lab-ink-secondary)]">
                          {pickText(crop.recommendedPpm, lang)}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-600 dark:text-sky-400" />
                      <div>
                        <span className="font-semibold text-[var(--lab-ink)]">
                          {lang === 'th' ? 'ระยะเวลาใช้: ' : 'Timing: '}
                        </span>
                        <span className="text-[var(--lab-ink-secondary)]">
                          {pickText(crop.timing, lang)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Physiological Effects */}
                  <p className="mt-3 text-xs leading-relaxed text-[var(--lab-ink-secondary)]">
                    {pickText(crop.effects, lang)}
                  </p>
                </div>

                {/* Red-Badge Agronomic Warning */}
                <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/8 p-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold ${badgeStyle}`}
                    >
                      <AlertOctagon className="h-3 w-3 shrink-0" />
                      {pickText(crop.warningBadge, lang)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--lab-ink-secondary)]">
                    {pickText(crop.warningDetail, lang)}
                  </p>
                </div>
              </article>
            );
          })}
        </div>

        {filteredCrops.length === 0 && (
          <div className="mt-6 rounded-xl border border-dashed border-[var(--lab-border-strong)] p-8 text-center text-sm text-[var(--lab-ink-muted)]">
            {lang === 'th' ? 'ไม่พบพืชที่ตรงกับคำค้นหา' : 'No crops matched your search query.'}
          </div>
        )}
      </section>

      {/* === BARLEY HALF-SEED BIOASSAY COMPARISON CHART === */}
      <section id="bioassay-chart-section" className="lab-panel rounded-2xl p-4 sm:p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="text-base font-bold text-[var(--lab-ink)] sm:text-lg">
              {pickText(UI_TEXT.crops.bioassayTitle, lang)}
            </h3>
            <p className="mt-1 text-xs text-[var(--lab-ink-muted)] sm:text-sm">
              {lang === 'th'
                ? 'แกน log₁₀ (ng/mL) เปรียบเทียบน้ำมะพร้าวอ่อน (13.09 ng/mL) ในช่วงเชิงเส้น 0.35–34.64 ng/mL กับสเปรย์มอลต์เชิงพาณิชย์ (5,000–40,000 ng/mL)'
                : 'Log₁₀ concentration scale (ng/mL) plotting young green coconut water (13.09 ng/mL) inside the linear half-seed bioassay window (0.35–34.64 ng/mL) vs. commercial malting sprays (5,000–40,000 ng/mL).'}
            </p>
          </div>
          <span className="self-start rounded-lg bg-emerald-500/12 px-3 py-1 font-mono text-xs font-bold text-emerald-700 dark:text-emerald-300">
            Linear: 0.35 – 34.64 ng/mL
          </span>
        </div>

        {/* Log-Scale Comparison Bar Chart */}
        <div className="mt-4 h-72 w-full sm:h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={bioassayChartData}
              margin={{ top: 14, right: 18, left: 6, bottom: 20 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
              <XAxis
                dataKey="shortName"
                stroke={chartColors.axis}
                tick={{ fontSize: 10.5, fontFamily: "'Sarabun', sans-serif" }}
                interval={0}
              />
              <YAxis
                domain={[-1, 5]}
                ticks={[-1, 0, 1, 2, 3, 4, 5]}
                tickFormatter={(v: number) =>
                  v === -1
                    ? '0.1'
                    : v === 0
                      ? '1'
                      : v === 1
                        ? '10'
                        : v === 2
                          ? '100'
                          : v === 3
                            ? '1k'
                            : v === 4
                              ? '10k'
                              : '100k'
                }
                stroke={chartColors.axis}
                tick={{ fontSize: 11, fontFamily: "'Sarabun', sans-serif" }}
                label={{
                  value: 'GA3 (ng/mL, log₁₀)',
                  angle: -90,
                  position: 'insideLeft',
                  fill: chartColors.axis,
                  fontSize: 11,
                  fontFamily: "'Sarabun', sans-serif",
                }}
              />
              {/* Shaded Linear Bioassay Window: log10(0.35) = -0.46 to log10(34.64) = 1.54 */}
              <ReferenceArea
                y1={-0.46}
                y2={1.54}
                fill={chartColors.emerald}
                fillOpacity={0.12}
                stroke={chartColors.emerald}
                strokeDasharray="4 4"
                label={{
                  value:
                    lang === 'th'
                      ? 'ช่วงเชิงเส้น (0.35–34.64 ng/mL)'
                      : 'Linear Window (0.35–34.64 ng/mL)',
                  position: 'insideTopLeft',
                  fill: chartColors.emerald,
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
                formatter={(_value, _name, item) => {
                  const row = item.payload as {
                    concentrationNgMl: number;
                    molarityNm: number;
                  };
                  return [
                    `${row.concentrationNgMl.toLocaleString()} ng/mL (${row.molarityNm.toLocaleString()} nM)`,
                    'GA3',
                  ];
                }}
                labelFormatter={(_label, payload) => {
                  const first = payload?.[0]?.payload as { fullName?: string } | undefined;
                  return first?.fullName ?? '';
                }}
              />
              <Bar dataKey="log10NgMl" radius={[8, 8, 0, 0]} maxBarSize={54}>
                {bioassayChartData.map((entry) => {
                  const fill =
                    entry.category === 'coconut'
                      ? chartColors.emerald
                      : entry.category === 'malting'
                        ? chartColors.amber
                        : chartColors.teal;
                  return <Cell key={entry.id} fill={fill} />;
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Interactive Bioassay Dilution Window Tester */}
        <div className="lab-subpanel mt-4 rounded-xl p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[var(--lab-accent)]">
                {lang === 'th'
                  ? 'เครื่องทดสอบการเจือจางเข้าช่วงไบโอแอสเซย์'
                  : 'Interactive Bioassay Dilution Tester'}
              </div>
              <p className="mt-0.5 text-xs text-[var(--lab-ink-secondary)]">
                {lang === 'th'
                  ? 'เลือกตัวอย่างและปรับอัตราเจือจาง เพื่อดูว่าต้องเจือจางกี่เท่าจึงจะวัดค่าได้ในช่วงเชิงเส้น 0.35–34.64 ng/mL'
                  : 'Pick a reference liquid and dial the dilution factor to land inside the 0.35–34.64 ng/mL barley half-seed linear window.'}
              </p>
            </div>

            <div
              className={`self-start rounded-xl px-3.5 py-2 font-mono text-xs font-bold lg:self-auto ${
                assayStatus === 'linear'
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : assayStatus === 'saturated'
                    ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                    : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
              }`}
            >
              {dilutedConc >= 10
                ? dilutedConc.toFixed(2)
                : dilutedConc.toFixed(3)}{' '}
              ng/mL —{' '}
              {assayStatus === 'linear'
                ? lang === 'th'
                  ? 'อยู่ในช่วงเชิงเส้น (วัดได้แม่นยำ!)'
                  : 'INSIDE LINEAR RANGE'
                : assayStatus === 'saturated'
                  ? lang === 'th'
                    ? 'เข้มข้นเกินอิ่มตัว (>34.64 ng/mL)'
                    : 'SATURATED (>34.64 ng/mL)'
                  : lang === 'th'
                    ? 'ต่ำกว่าขีดจำกัดการตรวจวัด (<0.35 ng/mL)'
                    : 'BELOW LOD (<0.35 ng/mL)'}
            </div>
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="bioassay-sample-select"
                className="text-[11px] font-bold text-[var(--lab-ink-muted)]"
              >
                {lang === 'th' ? 'เลือกตัวอย่างทดสอบ' : 'Reference Sample'}
              </label>
              <select
                id="bioassay-sample-select"
                value={selectedSampleId}
                onChange={(e) => {
                  setSelectedSampleId(e.target.value);
                  setDilutionIdx(e.target.value === 'coconut' ? 0 : 5);
                }}
                className="mt-1.5 w-full rounded-lg border border-[var(--lab-border-strong)] bg-[var(--lab-surface)] px-3 py-2 text-xs font-semibold text-[var(--lab-ink)] outline-none focus:border-[var(--lab-accent)]"
              >
                {TEST_SAMPLES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {lang === 'th' ? s.labelTh : s.labelEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between text-[11px] font-bold">
                <label htmlFor="bioassay-dilution-slider" className="text-[var(--lab-ink-muted)]">
                  {lang === 'th' ? 'อัตราการเจือจาง (Dilution Factor)' : 'Dilution Factor'}
                </label>
                <span className="font-mono text-xs text-[var(--lab-accent)]">
                  {dilutionFactor.toLocaleString()}×
                </span>
              </div>
              <input
                id="bioassay-dilution-slider"
                type="range"
                min={0}
                max={DILUTION_STEPS.length - 1}
                step={1}
                value={dilutionIdx}
                onChange={(e) => setDilutionIdx(Number(e.target.value))}
                className="lab-slider mt-3 w-full"
              />
              <div className="mt-1 flex justify-between font-mono text-[10px] text-[var(--lab-ink-muted)]">
                <span>1×</span>
                <span>100×</span>
                <span>1,000×</span>
                <span>5,000×</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

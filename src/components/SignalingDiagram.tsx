import { useEffect, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Sparkles,
} from 'lucide-react';
import { UI_TEXT, pickText } from '../data/i18n';
import { ALEURONE_SIGNALING_STEPS } from '../data/signaling';
import type { Language } from '../types/lab';

interface SignalingDiagramProps {
  lang: Language;
  onJumpToComplex?: () => void;
}

export function SignalingDiagram({ lang, onJumpToComplex }: SignalingDiagramProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const activeStep = ALEURONE_SIGNALING_STEPS[activeIndex];

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % ALEURONE_SIGNALING_STEPS.length);
    }, 3400);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const handlePrev = () => {
    setIsPlaying(false);
    setActiveIndex((prev) =>
      prev === 0 ? ALEURONE_SIGNALING_STEPS.length - 1 : prev - 1
    );
  };

  const handleNext = () => {
    setIsPlaying(false);
    setActiveIndex((prev) => (prev + 1) % ALEURONE_SIGNALING_STEPS.length);
  };

  return (
    <section
      id="aleurone-signaling-section"
      className="lab-panel rounded-2xl p-4 sm:p-6"
    >
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-[var(--lab-ink)] sm:text-xl">
            {pickText(UI_TEXT.molecular.signalingTitle, lang)}
          </h2>
          <p className="mt-1 text-xs text-[var(--lab-ink-muted)] sm:text-sm">
            {pickText(UI_TEXT.molecular.signalingSubtitle, lang)}
          </p>
        </div>

        {/* Playback Controls */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            id="signaling-prev-btn"
            type="button"
            onClick={handlePrev}
            aria-label={pickText(UI_TEXT.molecular.prevStep, lang)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--lab-border)] bg-[var(--lab-elevated)] text-[var(--lab-ink)] transition hover:border-[var(--lab-accent)]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            id="signaling-play-btn"
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition ${
              isPlaying
                ? 'bg-amber-600 text-white hover:bg-amber-700'
                : 'bg-[var(--lab-accent)] text-white hover:opacity-90'
            }`}
          >
            {isPlaying ? (
              <>
                <Pause className="h-3.5 w-3.5" />
                {pickText(UI_TEXT.molecular.pausePlay, lang)}
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" />
                {pickText(UI_TEXT.molecular.autoPlay, lang)}
              </>
            )}
          </button>
          <button
            id="signaling-next-btn"
            type="button"
            onClick={handleNext}
            aria-label={pickText(UI_TEXT.molecular.nextStep, lang)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--lab-border)] bg-[var(--lab-elevated)] text-[var(--lab-ink)] transition hover:border-[var(--lab-accent)]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Interactive 5-Node Flow Bar */}
      <div className="mt-5 overflow-x-auto pb-2 no-scrollbar">
        <div className="flex min-w-[620px] items-center justify-between gap-1.5 sm:min-w-0">
          {ALEURONE_SIGNALING_STEPS.map((step, idx) => {
            const isActive = idx === activeIndex;
            const isPast = idx < activeIndex;
            return (
              <div key={step.id} className="flex flex-1 items-center gap-1.5">
                <button
                  id={`signaling-step-${step.stepNumber}`}
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setActiveIndex(idx);
                  }}
                  className={`group flex w-full flex-col items-start rounded-xl border p-2.5 text-left transition-all ${
                    isActive
                      ? 'border-[var(--lab-accent)] bg-[var(--lab-accent-soft)] shadow-sm'
                      : isPast
                        ? 'border-[var(--lab-border-strong)] bg-[var(--lab-elevated)]/75 hover:border-[var(--lab-accent)]/60'
                        : 'border-[var(--lab-border)] bg-[var(--lab-surface)] hover:border-[var(--lab-border-strong)]'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-full font-mono text-xs font-bold ${
                        isActive
                          ? 'bg-[var(--lab-accent)] text-white'
                          : isPast
                            ? 'bg-emerald-600/20 text-emerald-700 dark:text-emerald-300'
                            : 'bg-[var(--lab-elevated)] text-[var(--lab-ink-muted)]'
                      }`}
                    >
                      {step.stepNumber}
                    </span>
                    <span className="font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--lab-ink-muted)]">
                      {idx === 0
                        ? 'GA3'
                        : idx === 1
                          ? 'GID1'
                          : idx === 2
                            ? 'SLN1'
                            : idx === 3
                              ? 'GAMYB'
                              : 'Amy1/2'}
                    </span>
                  </div>
                  <span
                    className={`mt-2 text-xs font-bold leading-relaxed ${
                      isActive ? 'text-[var(--lab-accent)]' : 'text-[var(--lab-ink)]'
                    }`}
                  >
                    {pickText(step.shortLabel, lang)}
                  </span>
                </button>

                {idx < ALEURONE_SIGNALING_STEPS.length - 1 && (
                  <ArrowRight
                    className={`h-4 w-4 shrink-0 transition-colors ${
                      idx < activeIndex
                        ? 'text-[var(--lab-accent)]'
                        : 'text-[var(--lab-ink-muted)]/50'
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Step Scientific Schematic + Detail Card */}
      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        {/* Visual Aleurone Cell Schematic SVG */}
        <div className="lab-subpanel flex flex-col justify-between rounded-xl p-4 lg:col-span-5">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[var(--lab-ink-muted)]">
            <span>
              {lang === 'th' ? 'แผนภาพเซลล์อะลิวโรนและเอนโดสเปิร์ม' : 'Aleurone & Endosperm Schematic'}
            </span>
            <span className="font-mono text-[var(--lab-accent)]">
              {activeStep.stepNumber} / 5
            </span>
          </div>

          <svg
            viewBox="0 0 360 195"
            className="my-2 h-44 w-full"
            style={{ fontFamily: "'Sarabun', 'TH Sarabun New', 'TH SarabunPSK', sans-serif" }}
            role="img"
            aria-label="Cereal aleurone GA3 signaling schematic"
          >
            {/* Outer Aleurone Cell Wall */}
            <rect
              x="12"
              y="14"
              width="222"
              height="166"
              rx="18"
              fill="none"
              stroke="currentColor"
              className="text-emerald-600/35 dark:text-emerald-400/35"
              strokeWidth="2.5"
              strokeDasharray="6 4"
            />
            <text
              x="24"
              y="32"
              className="fill-[var(--lab-ink-muted)] text-[10px] font-semibold"
            >
              {lang === 'th' ? 'เซลล์อะลิวโรน (Aleurone)' : 'Aleurone Cell'}
            </text>

            {/* Starchy Endosperm Compartment */}
            <rect
              x="248"
              y="14"
              width="100"
              height="166"
              rx="14"
              className={
                activeIndex === 4
                  ? 'fill-amber-500/18 stroke-amber-500'
                  : 'fill-[var(--lab-surface)] stroke-[var(--lab-border-strong)]'
              }
              strokeWidth={activeIndex === 4 ? 2.2 : 1.5}
            />
            <text
              x="298"
              y="34"
              textAnchor="middle"
              className="fill-[var(--lab-ink-secondary)] text-[10px] font-semibold"
            >
              {lang === 'th' ? 'เอนโดสเปิร์ม' : 'Endosperm'}
            </text>
            {/* Starch granules */}
            <circle cx="280" cy="78" r="14" className="fill-amber-500/25 stroke-amber-600/50" />
            <circle cx="316" cy="95" r="17" className="fill-amber-500/25 stroke-amber-600/50" />
            <circle cx="286" cy="132" r="15" className="fill-amber-500/25 stroke-amber-600/50" />
            <text
              x="298"
              y="168"
              textAnchor="middle"
              className="fill-[var(--lab-ink-muted)] text-[9px] font-mono"
            >
              {activeIndex === 4 ? 'Starch → Maltose' : 'Starch Granules'}
            </text>

            {/* Nucleus */}
            <ellipse
              cx="118"
              cy="102"
              rx="84"
              ry="56"
              className={
                activeIndex >= 1 && activeIndex <= 3
                  ? 'fill-emerald-500/12 stroke-emerald-500'
                  : 'fill-[var(--lab-surface)] stroke-[var(--lab-border-strong)]'
              }
              strokeWidth={activeIndex >= 1 && activeIndex <= 3 ? 2 : 1.4}
            />
            <text
              x="118"
              y="62"
              textAnchor="middle"
              className="fill-[var(--lab-ink-muted)] text-[9.5px] font-mono"
            >
              Nucleus
            </text>

            {/* Step 1: GA3 dot entering */}
            <g opacity={activeIndex >= 0 ? 1 : 0.35}>
              <circle
                cx={activeIndex === 0 ? 34 : 74}
                cy={activeIndex === 0 ? 102 : 96}
                r={activeIndex === 0 ? 11 : 8}
                className="fill-amber-500 transition-all duration-300"
              />
              <text
                x={activeIndex === 0 ? 34 : 74}
                y={activeIndex === 0 ? 105 : 99}
                textAnchor="middle"
                className="fill-white text-[8px] font-bold font-mono"
              >
                GA3
              </text>
            </g>

            {/* Step 2: GID1 receptor */}
            <g opacity={activeIndex >= 1 ? 1 : 0.35}>
              <rect
                x="62"
                y="78"
                width="48"
                height="34"
                rx="10"
                className={
                  activeIndex === 1
                    ? 'fill-emerald-600/25 stroke-emerald-500'
                    : 'fill-emerald-600/15 stroke-emerald-600/50'
                }
                strokeWidth={activeIndex === 1 ? 2.2 : 1.2}
              />
              <text
                x="86"
                y="89"
                textAnchor="middle"
                className="fill-emerald-700 dark:fill-emerald-300 text-[8.5px] font-bold font-mono"
              >
                GID1
              </text>
            </g>

            {/* Step 3: SLN1 DELLA repressor -> degraded */}
            <g opacity={activeIndex >= 2 ? 1 : 0.35}>
              <rect
                x="120"
                y="78"
                width="54"
                height="34"
                rx="8"
                className={
                  activeIndex === 2
                    ? 'fill-rose-500/20 stroke-rose-500'
                    : activeIndex > 2
                      ? 'fill-rose-500/5 stroke-rose-400/40'
                      : 'fill-sky-500/15 stroke-sky-500/60'
                }
                strokeDasharray={activeIndex >= 2 ? '4 2' : undefined}
                strokeWidth={activeIndex === 2 ? 2.2 : 1.2}
              />
              <text
                x="147"
                y="93"
                textAnchor="middle"
                className="fill-rose-600 dark:fill-rose-300 text-[8.5px] font-bold font-mono"
              >
                SLN1
              </text>
              <text
                x="147"
                y="104"
                textAnchor="middle"
                className="fill-[var(--lab-ink-muted)] text-[7.5px] font-mono"
              >
                {activeIndex >= 2 ? '→ 26S Ub' : 'DELLA'}
              </text>
            </g>

            {/* Step 4: GAMYB + GARE DNA */}
            <g opacity={activeIndex >= 3 ? 1 : 0.35}>
              <line
                x1="66"
                y1="138"
                x2="174"
                y2="138"
                className="stroke-[var(--lab-ink-muted)]"
                strokeWidth="2"
              />
              <rect
                x="92"
                y="124"
                width="56"
                height="18"
                rx="5"
                className={
                  activeIndex === 3
                    ? 'fill-sky-500 stroke-sky-300'
                    : 'fill-sky-600/70 stroke-sky-500'
                }
              />
              <text
                x="120"
                y="136"
                textAnchor="middle"
                className="fill-white text-[8px] font-bold font-mono"
              >
                GAMYB
              </text>
              <text
                x="120"
                y="151"
                textAnchor="middle"
                className="fill-[var(--lab-ink-muted)] text-[7.5px] font-mono"
              >
                GARE: TAACAAA
              </text>
            </g>

            {/* Step 5: Secreted alpha-Amylase arrow */}
            <g opacity={activeIndex === 4 ? 1 : 0.3}>
              <path
                d="M196 118 C222 118, 226 105, 256 105"
                fill="none"
                className="stroke-emerald-500"
                strokeWidth="2.8"
                strokeDasharray="4 3"
              />
              <polygon points="256,100 266,105 256,110" className="fill-emerald-500" />
              <text
                x="230"
                y="96"
                textAnchor="middle"
                className="fill-emerald-700 dark:fill-emerald-300 text-[8.5px] font-bold"
              >
                α-Amy
              </text>
            </g>
          </svg>

          <div className="flex items-center justify-between gap-2 border-t border-[var(--lab-border)] pt-2.5 text-xs">
            <span className="font-mono text-[11px] text-[var(--lab-ink-muted)]">
              {pickText(activeStep.location, lang)}
            </span>
            {activeIndex === 1 && onJumpToComplex && (
              <button
                type="button"
                onClick={onJumpToComplex}
                className="inline-flex items-center gap-1 rounded-md bg-[var(--lab-accent-soft)] px-2 py-1 text-[11px] font-semibold text-[var(--lab-accent)] transition hover:opacity-85"
              >
                <Sparkles className="h-3 w-3" />
                {lang === 'th' ? 'ดู 3D 2ZSH' : 'Inspect 2ZSH'}
              </button>
            )}
          </div>
        </div>

        {/* Active Step Biochemical Explanation */}
        <div className="flex flex-col justify-between rounded-xl border border-[var(--lab-border)] bg-[var(--lab-surface)] p-4 sm:p-5 lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-md bg-[var(--lab-accent-soft)] px-2.5 py-0.5 font-mono text-xs font-semibold text-[var(--lab-accent)]">
                {lang === 'th' ? `ขั้นตอนที่ ${activeStep.stepNumber}` : `STEP ${activeStep.stepNumber}`}
              </span>
              <span className="inline-flex items-center rounded-md bg-[var(--lab-elevated)] px-2.5 py-0.5 text-xs font-medium text-[var(--lab-ink-secondary)]">
                {pickText(activeStep.badge, lang)}
              </span>
            </div>

            <h3 className="mt-3 text-base font-bold text-[var(--lab-ink)] sm:text-lg">
              {pickText(activeStep.title, lang)}
            </h3>

            <p className="mt-2.5 text-sm leading-relaxed text-[var(--lab-ink-secondary)]">
              {pickText(activeStep.mechanism, lang)}
            </p>
          </div>

          <div className="mt-4 rounded-xl border border-[var(--lab-border)] bg-[var(--lab-elevated)] px-3.5 py-3">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--lab-accent)]">
              {lang === 'th' ? 'ประเด็นสำคัญทางชีวเคมี' : 'Key Biochemical Insight'}
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[var(--lab-ink-secondary)] sm:text-sm">
              {pickText(activeStep.molecularNote, lang)}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCheck,
  CheckCircle2,
  Circle,
  FileCheck2,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { BIOSAFETY_CHECKLIST } from '../data/biosafety';
import { UI_TEXT, pickText } from '../data/i18n';
import type { Language } from '../types/lab';

interface BiosafetyChecklistProps {
  lang: Language;
}

const STORAGE_KEY = 'ga3-lab-biosafety-v1';

export function BiosafetyChecklist({ lang }: BiosafetyChecklistProps) {
  const [checkedIds, setCheckedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed.filter((x): x is string => typeof x === 'string');
      }
    } catch {
      // ignore storage failure
    }
    return ['doa-form16', 'phba-exclusion'];
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(checkedIds));
    } catch {
      // ignore storage failure
    }
  }, [checkedIds]);

  const toggleItem = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const stats = useMemo(() => {
    const mandatoryItems = BIOSAFETY_CHECKLIST.filter((i) => i.mandatory);
    const checkedMandatory = mandatoryItems.filter((i) => checkedIds.includes(i.id)).length;
    const totalChecked = checkedIds.length;
    const total = BIOSAFETY_CHECKLIST.length;
    const pct = Math.round((totalChecked / total) * 100);
    const ready = checkedMandatory === mandatoryItems.length;
    return { mandatoryTotal: mandatoryItems.length, checkedMandatory, totalChecked, total, pct, ready };
  }, [checkedIds]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="px-1">
        <h2 className="text-lg font-bold tracking-tight text-[var(--lab-ink)] sm:text-xl">
          {pickText(
            { en: UI_TEXT.tabs.biosafety.fullEn, th: UI_TEXT.tabs.biosafety.fullTh },
            lang
          )}
        </h2>
        <p className="mt-1 text-xs text-[var(--lab-ink-muted)] sm:text-sm">
          {pickText(UI_TEXT.biosafety.subtitle, lang)}
        </p>
      </div>

      {/* 3 Regulatory & Hazard Reference Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        {/* Card 1: WHO Class U & GHS H319 */}
        <section className="lab-panel rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500/15 px-2.5 py-1 font-mono text-xs font-bold text-amber-700 dark:text-amber-300">
              <AlertTriangle className="h-3.5 w-3.5" />
              WHO Class U • H319
            </span>
            <span className="font-mono text-[11px] text-[var(--lab-ink-muted)]">CAS 77-06-5</span>
          </div>
          <h3 className="mt-3 text-sm font-bold text-[var(--lab-ink)]">
            {lang === 'th' ? 'พิษเฉียบพลันต่ำ แต่ระคายเคืองตา' : 'Low Acute Toxicity; Eye Irritant'}
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--lab-ink-secondary)]">
            {lang === 'th'
              ? 'องค์การอนามัยโลกจัด GA3 อยู่ในกลุ่ม Class U (โอกาสเกิดพิษเฉียบพลันต่ำมากในการใช้งานปกติ, LD₅₀ > 5,000 mg/kg) แต่มีคำเตือน GHS H319 (ระคายเคืองดวงตารุนแรง) จึงต้องสวมแว่นตานิรภัยเสมอ'
              : 'Classified by WHO as Class U (unlikely to present acute hazard in normal use; oral LD₅₀ > 5,000 mg/kg), but carries GHS Warning H319 (Causes serious eye irritation)—requiring splash goggles.'}
          </p>
        </section>

        {/* Card 2: DOA Type 3 Form Wo./KS./KWK. 16 */}
        <section className="lab-panel rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500/15 px-2.5 py-1 font-mono text-xs font-bold text-sky-700 dark:text-sky-300">
              <FileCheck2 className="h-3.5 w-3.5" />
              DOA Type 3
            </span>
            <span className="font-mono text-[11px] text-[var(--lab-ink-muted)]">
              วอ./กษ./กวก. 16
            </span>
          </div>
          <h3 className="mt-3 text-sm font-bold text-[var(--lab-ink)]">
            {lang === 'th'
              ? 'ข้อยกเว้นกรมวิชาการเกษตรเพื่อการศึกษา'
              : 'DOA Educational Exemption (Form Wo./KS./KWK. 16)'}
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--lab-ink-secondary)]">
            {lang === 'th'
              ? 'สารควบคุมการเจริญเติบโตของพืชเป็นวัตถุอันตรายชนิดที่ 3 แต่การใช้งานปริมาณน้อยในห้องปฏิบัติการโรงเรียนเพื่อการศึกษาวิจัยได้รับข้อยกเว้นภายใต้แบบฟอร์ม วอ./กษ./กวก. 16 (ไม่จำหน่ายเชิงพาณิชย์)'
              : 'Under Thailand’s Hazardous Substance Act, PGRs are DOA Type 3 regulated agents; non-commercial academic/school R&D using small lab reagent quantities operates under the DOA Educational Exemption (Form Wo./KS./KWK. 16).'}
          </p>
        </section>

        {/* Card 3: YSC / ISEF PHBA Justification */}
        <section className="lab-panel rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-rose-500/15 px-2.5 py-1 font-mono text-xs font-bold text-rose-700 dark:text-rose-300">
              <ShieldAlert className="h-3.5 w-3.5" />
              YSC / ISEF PHBA
            </span>
            <span className="font-mono text-[11px] text-[var(--lab-ink-muted)]">BSL-1 Safe</span>
          </div>
          <h3 className="mt-3 text-sm font-bold text-[var(--lab-ink)]">
            {lang === 'th'
              ? 'เหตุผลที่ไม่เพาะเลี้ยงเชื้อ Fusarium fujikuroi'
              : 'Why Fusarium fujikuroi Is Strictly Excluded'}
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--lab-ink-secondary)]">
            {lang === 'th'
              ? 'เชื้อรา Fusarium fujikuroi เป็นเชื้อก่อโรคถอดฝักดาบในนาข้าวและจัดเป็น PHBA ต้องใช้ห้องแล็บ BSL-2 การใช้ผลึก GA3 บริสุทธิ์แทนช่วยตัดความเสี่ยงการแพร่ระบาดโรคพืชและควบคุมปริมาณโมลาร์ได้แม่นยำ'
              : 'Live Fusarium fujikuroi causes rice bakanae disease and is an ISEF/YSC PHBA plant pathogen requiring BSL-2 containment. Using purified GA3 eliminates pathogen risk while ensuring exact µM stoichiometry.'}
          </p>
        </section>
      </div>

      {/* Interactive Pre-Lab Checklist Panel */}
      <section id="biosafety-checklist-panel" className="lab-panel rounded-2xl p-4 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-bold text-[var(--lab-ink)] sm:text-lg">
                {lang === 'th' ? 'เช็กลิสต์ความปลอดภัยก่อนเริ่มปฏิบัติการ' : 'Interactive Pre-Lab PPE & Compliance Checklist'}
              </h3>
              <span
                id="biosafety-ready-badge"
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold ${
                  stats.ready
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {stats.ready
                  ? lang === 'th'
                    ? 'พร้อมปฏิบัติการ (CLEARED)'
                    : 'LAB READY'
                  : lang === 'th'
                    ? `จำเป็น ${stats.checkedMandatory}/${stats.mandatoryTotal}`
                    : `MANDATORY ${stats.checkedMandatory}/${stats.mandatoryTotal}`}
              </span>
            </div>
            <p className="mt-1 text-xs text-[var(--lab-ink-muted)]">
              {lang === 'th'
                ? 'แตะแต่ละรายการเพื่อยืนยันความพร้อมก่อนชั่งสารและพ่นสเปรย์ (บันทึกอัตโนมัติในเครื่อง)'
                : 'Tap each safety item to verify compliance before stock preparation and casting spray (saved locally).'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="checklist-verify-all-btn"
              type="button"
              onClick={() => setCheckedIds(BIOSAFETY_CHECKLIST.map((i) => i.id))}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--lab-accent)] px-3 py-1.5 text-xs font-semibold text-white transition hover:opacity-90"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              {pickText(UI_TEXT.biosafety.checkAll, lang)}
            </button>
            <button
              id="checklist-reset-btn"
              type="button"
              onClick={() => setCheckedIds([])}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--lab-border)] bg-[var(--lab-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--lab-ink-secondary)] transition hover:border-[var(--lab-border-strong)]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {pickText(UI_TEXT.biosafety.resetChecklist, lang)}
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-[var(--lab-ink-secondary)]">
              {lang === 'th'
                ? `ตรวจสอบแล้ว ${stats.totalChecked} จาก ${stats.total} รายการ`
                : `${stats.totalChecked} of ${stats.total} checks verified`}
            </span>
            <span className="font-mono text-[var(--lab-accent)]">{stats.pct}%</span>
          </div>
          <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[var(--lab-elevated)]">
            <div
              className="h-full rounded-full bg-[var(--lab-accent)] transition-all duration-300"
              style={{ width: `${stats.pct}%` }}
            />
          </div>
        </div>

        {/* Checklist Items */}
        <div className="mt-5 space-y-2.5">
          {BIOSAFETY_CHECKLIST.map((item) => {
            const checked = checkedIds.includes(item.id);
            return (
              <button
                key={item.id}
                id={`check-item-${item.id}`}
                type="button"
                role="checkbox"
                aria-checked={checked}
                onClick={() => toggleItem(item.id)}
                className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition ${
                  checked
                    ? 'border-emerald-500/40 bg-emerald-500/8'
                    : 'border-[var(--lab-border)] bg-[var(--lab-surface)] hover:border-[var(--lab-border-strong)]'
                }`}
              >
                <span className="mt-0.5 shrink-0">
                  {checked ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Circle className="h-5 w-5 text-[var(--lab-ink-muted)]" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-sm font-bold ${
                        checked
                          ? 'text-emerald-800 dark:text-emerald-200'
                          : 'text-[var(--lab-ink)]'
                      }`}
                    >
                      {pickText(item.title, lang)}
                    </span>
                    <span className="rounded bg-[var(--lab-elevated)] px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--lab-ink-secondary)]">
                      {item.codeBadge}
                    </span>
                    {item.mandatory && (
                      <span className="rounded bg-rose-500/12 px-1.5 py-0.5 text-[10px] font-bold text-rose-700 dark:text-rose-300">
                        {lang === 'th' ? 'จำเป็น' : 'Required'}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--lab-ink-secondary)]">
                    {pickText(item.detail, lang)}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Judge Q&A Brief: PHBA & Agricultural Biosecurity */}
      <section className="lab-panel rounded-2xl p-4 sm:p-6">
        <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--lab-accent)]">
          {lang === 'th'
            ? 'เอกสารชี้แจงคณะกรรมการ YSC / OBEC / ISEF (PHBA Risk Assessment)'
            : 'YSC / OBEC / ISEF Judge Brief — PHBA Risk Assessment'}
        </h3>
        <div className="mt-3 grid gap-3 text-xs leading-relaxed text-[var(--lab-ink-secondary)] sm:grid-cols-2">
          <div className="lab-subpanel rounded-xl p-3.5">
            <div className="font-bold text-[var(--lab-ink)]">
              {lang === 'th'
                ? 'ทำไมจึงไม่สกัด GA3 จากเชื้อรา Fusarium fujikuroi เอง?'
                : 'Why exclude live Fusarium fujikuroi fermentation?'}
            </div>
            <p className="mt-1.5">
              {lang === 'th'
                ? 'Fusarium fujikuroi (Gibberella fujikuroi) เป็นเชื้อราศัตรูพืชก่อโรคถอดฝักดาบ (Bakanae) ที่สร้างความเสียหายต่อนาข้าวไทยและอาจผลิตสารพิษเชื้อรา (mycotoxins เช่น fusaric acid / fumonisins) จึงจัดเป็นสารชีวภาพที่อาจก่ออันตราย (PHBA) ห้ามเพาะเลี้ยงนอกห้องปฏิบัติการควบคุมระดับ BSL-2'
                : 'Fusarium fujikuroi (Gibberella fujikuroi) is an agricultural quarantine pathogen causing rice bakanae disease and produces mycotoxins (e.g., fusaric acid / fumonisins). Under YSC/ISEF PHBA rules, culturing live plant pathogens requires BSL-2 containment and SRC pre-approval.'}
            </p>
          </div>
          <div className="lab-subpanel rounded-xl p-3.5">
            <div className="font-bold text-[var(--lab-ink)]">
              {lang === 'th'
                ? 'ข้อได้เปรียบทางวิทยาศาสตร์ของผลึก GA3 บริสุทธิ์ (90% COA)'
                : 'Scientific Advantage of Purified GA3 Crystal (90% COA)'}
            </div>
            <p className="mt-1.5">
              {lang === 'th'
                ? 'การใช้ผง GA3 มาตรฐานที่มีใบรับรอง COA ช่วยให้คำนวณความเข้มข้นโมลาร์ (µM) ปรับตัวทำละลายเอทานอลให้เท่ากันทุกกลุ่ม (0.08% v/v) และทำซ้ำผลการทดลองได้อย่างแม่นยำภายใต้ความปลอดภัยระดับห้องแล็บโรงเรียน (BSL-1)'
                : 'Certified commercial GA3 powder with COA allows exact molar dosing (µM), rigorous matched-solvent control (0.08% v/v EtOH across T0–T4), and reproducible enzyme kinetics safely inside a standard school BSL-1 laboratory.'}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

import { useCallback, useEffect, useRef, useState } from 'react';
import * as $3Dmol from '3dmol';
import {
  Atom,
  Box,
  Focus,
  Layers,
  Loader2,
  Pause,
  RotateCcw,
  RotateCw,
  Wifi,
  WifiOff,
} from 'lucide-react';
import {
  GA3_FUNCTIONAL_GROUPS,
  GA3_OFFLINE_SDF,
  GA3_SPECS,
} from '../data/ga3Sdf';
import { UI_TEXT, pickText } from '../data/i18n';
import type {
  FunctionalGroupKey,
  Language,
  MoleculeMode,
  RepresentationStyle,
  Theme,
} from '../types/lab';
import { SignalingDiagram } from './SignalingDiagram';

interface MolecularLabProps {
  lang: Language;
  theme: Theme;
}

type DataSourceStatus = 'loading' | 'live' | 'offline';

// Module-level cache to avoid re-fetching when toggling modes
const structureCache: {
  ga3?: { data: string; source: 'live' | 'offline' };
  complex?: { data: string; source: 'live' | 'offline' };
} = {};

async function fetchWithTimeout(url: string, timeoutMs: number): Promise<string> {
  const controller = new AbortController();
  const id = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } finally {
    window.clearTimeout(id);
  }
}

async function loadStructure(
  mode: MoleculeMode
): Promise<{ data: string; format: 'sdf' | 'pdb'; source: 'live' | 'offline' }> {
  if (mode === 'ga3') {
    if (structureCache.ga3) {
      return {
        data: structureCache.ga3.data,
        format: 'sdf',
        source: structureCache.ga3.source,
      };
    }
    try {
      const liveSdf = await fetchWithTimeout(
        'https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/6466/SDF?record_type=3d',
        5500
      );
      if (liveSdf.includes('V2000') || liveSdf.includes('V3000')) {
        structureCache.ga3 = { data: liveSdf, source: 'live' };
        return { data: liveSdf, format: 'sdf', source: 'live' };
      }
    } catch {
      // Fall through gracefully to verified embedded PubChem CID 6466 3D SDF
    }
    structureCache.ga3 = { data: GA3_OFFLINE_SDF, source: 'offline' };
    return { data: GA3_OFFLINE_SDF, format: 'sdf', source: 'offline' };
  }

  // Complex: RCSB PDB 2ZSH
  if (structureCache.complex) {
    return {
      data: structureCache.complex.data,
      format: 'pdb',
      source: structureCache.complex.source,
    };
  }
  try {
    const livePdb = await fetchWithTimeout(
      'https://files.rcsb.org/download/2ZSH.pdb',
      6500
    );
    if (livePdb.includes('ATOM') && livePdb.includes('GA3')) {
      structureCache.complex = { data: livePdb, source: 'live' };
      return { data: livePdb, format: 'pdb', source: 'live' };
    }
  } catch {
    // Fall through gracefully to local 2ZSH fallback PDB
  }
  const fallbackPdb = await fetch(`${import.meta.env.BASE_URL}fallback/2zsh-lite.pdb`).then((r) =>
    r.text()
  );
  structureCache.complex = { data: fallbackPdb, source: 'offline' };
  return { data: fallbackPdb, format: 'pdb', source: 'offline' };
}

export function MolecularLab({ lang, theme }: MolecularLabProps) {
  const [moleculeMode, setMoleculeMode] = useState<MoleculeMode>('ga3');
  const [styleMode, setStyleMode] = useState<RepresentationStyle>('cartoon');
  const [activeGroup, setActiveGroup] = useState<FunctionalGroupKey>('all');
  const [isSpinning, setIsSpinning] = useState(true);
  const [sourceStatus, setSourceStatus] = useState<DataSourceStatus>('loading');
  const [viewerError, setViewerError] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewerRef = useRef<$3Dmol.GLViewer | null>(null);

  const applyMoleculeStyling = useCallback(
    (
      viewer: $3Dmol.GLViewer,
      mode: MoleculeMode,
      rep: RepresentationStyle,
      fg: FunctionalGroupKey,
      currentTheme: Theme,
      currentLang: Language
    ) => {
      const bgHex = currentTheme === 'dark' ? '#0e1612' : '#f6faf7';
      const labelBg = currentTheme === 'dark' ? 'rgba(14, 22, 18, 0.88)' : 'rgba(255, 255, 255, 0.92)';
      const labelInk = currentTheme === 'dark' ? '#ecf4ef' : '#111a16';

      viewer.setBackgroundColor(bgHex, 1.0);
      viewer.removeAllSurfaces();
      viewer.removeAllLabels();
      viewer.setStyle({}, {});

      if (mode === 'ga3') {
        // Base GA3 molecule
        if (rep === 'stick') {
          viewer.setStyle({}, { stick: { radius: 0.17, colorscheme: 'Jmol' } });
        } else {
          // Ball & Stick (used for both default & surface overlay)
          viewer.setStyle(
            {},
            {
              stick: { radius: 0.14, colorscheme: 'Jmol' },
              sphere: { scale: 0.27, colorscheme: 'Jmol' },
            }
          );
        }

        if (rep === 'surface') {
          viewer.addSurface($3Dmol.SurfaceType.VDW, {
            opacity: 0.48,
            color: currentTheme === 'dark' ? '#2ec28b' : '#0f7b56',
          });
        }

        // Functional group highlights (verified PubChem CID 6466 1-based serials -> 0-based indices)
        const highlightGroup = (
          key: 'carboxyl' | 'hydroxyl' | 'lactone',
          emphasized: boolean
        ) => {
          const group = GA3_FUNCTIONAL_GROUPS[key];
          const zeroBasedIndices = group.serials.map((s) => s - 1);
          viewer.addStyle(
            { index: zeroBasedIndices },
            {
              stick: {
                radius: emphasized ? 0.24 : 0.18,
                color: group.color,
              },
              sphere: {
                scale: emphasized ? 0.42 : 0.34,
                color: group.color,
                opacity: emphasized ? 0.95 : 0.72,
              },
            }
          );

          const shortLabel =
            key === 'carboxyl'
              ? '-COOH (pKa 4.1)'
              : key === 'hydroxyl'
                ? 'C-3 / C-13 -OH'
                : currentLang === 'th'
                  ? 'วงแหวน γ-Lactone'
                  : 'γ-Lactone Ring';
          const isNarrow = typeof window !== 'undefined' && window.innerWidth < 520;
          viewer.addLabel(isNarrow ? shortLabel : currentLang === 'th' ? group.labelTh : group.labelEn, {
            position: group.anchor,
            font: 'Sarabun, sans-serif',
            fontSize: isNarrow ? 10 : 11,
            fontColor: labelInk,
            backgroundColor: labelBg,
            borderColor: group.color,
            borderThickness: 1.5,
            backgroundOpacity: 0.92,
            alignment: 'center',
            inFront: true,
          });

          if (key === 'hydroxyl' && emphasized) {
            viewer.addLabel(
              currentLang === 'th' ? 'C-3 β-OH (ฝา GID1)' : 'C-3 β-OH (GID1 Lid)',
              {
                position: GA3_FUNCTIONAL_GROUPS.hydroxyl.anchorSecondary,
                font: 'Sarabun, sans-serif',
                fontSize: isNarrow ? 10 : 11,
                fontColor: labelInk,
                backgroundColor: labelBg,
                borderColor: group.color,
                borderThickness: 1.5,
                backgroundOpacity: 0.92,
                alignment: 'center',
                inFront: true,
              }
            );
          }
        };

        if (fg === 'all') {
          highlightGroup('carboxyl', false);
          highlightGroup('hydroxyl', false);
          highlightGroup('lactone', false);
        } else {
          // Subtly mute non-selected skeleton so target functional group pops cleanly
          viewer.setStyle(
            {},
            {
              stick: {
                radius: 0.11,
                color: currentTheme === 'dark' ? '#4b5f55' : '#94a39b',
              },
              sphere: {
                scale: 0.18,
                color: currentTheme === 'dark' ? '#4b5f55' : '#94a39b',
              },
            }
          );
          highlightGroup(fg, true);
        }
      } else {
        // RCSB PDB 2ZSH: Chain A = GID1A Receptor, Chain B = DELLA (GAI), resn GA3 = ligand
        const gid1Color = currentTheme === 'dark' ? '#2ec28b' : '#0f7b56';
        const dellaColor = currentTheme === 'dark' ? '#38bdf8' : '#0284c7';
        const ga3Color = '#f59e0b';

        if (rep === 'cartoon') {
          viewer.setStyle({ chain: 'A', hetflag: false }, { cartoon: { color: gid1Color } });
          viewer.setStyle({ chain: 'B', hetflag: false }, { cartoon: { color: dellaColor } });
        } else if (rep === 'surface') {
          viewer.setStyle(
            { chain: 'A', hetflag: false },
            { cartoon: { color: gid1Color, opacity: 0.45 } }
          );
          viewer.setStyle(
            { chain: 'B', hetflag: false },
            { cartoon: { color: dellaColor, opacity: 0.45 } }
          );
          viewer.addSurface(
            $3Dmol.SurfaceType.VDW,
            { opacity: 0.62, color: gid1Color },
            { chain: 'A', hetflag: false }
          );
          viewer.addSurface(
            $3Dmol.SurfaceType.VDW,
            { opacity: 0.72, color: dellaColor },
            { chain: 'B', hetflag: false }
          );
        } else {
          // Stick view
          viewer.setStyle(
            { chain: 'A', hetflag: false },
            { stick: { radius: 0.13, color: gid1Color } }
          );
          viewer.setStyle(
            { chain: 'B', hetflag: false },
            { stick: { radius: 0.15, color: dellaColor } }
          );
        }

        // Always render bound GA3 ligand prominently inside the pocket
        viewer.setStyle(
          { resn: 'GA3' },
          {
            stick: { radius: 0.28, color: ga3Color },
            sphere: { scale: 0.42, color: ga3Color },
          }
        );

        // Hide crystallographic waters
        viewer.setStyle({ resn: 'HOH' }, {});

        // Add clean label on bound GA3 ligand
        viewer.addLabel(
          currentLang === 'th' ? 'GA3 ในโพรงตัวรับ GID1' : 'Bound GA3 Ligand',
          {
            font: 'Sarabun, sans-serif',
            fontSize: 11,
            fontColor: labelInk,
            backgroundColor: labelBg,
            borderColor: ga3Color,
            borderThickness: 1.5,
            inFront: true,
          },
          { resn: 'GA3' }
        );
      }

      viewer.render();
    },
    []
  );

  // Initialize 3Dmol GLViewer once
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    try {
      const dm = ($3Dmol as unknown as { default?: typeof $3Dmol }).default ?? $3Dmol;
      const viewer = dm.createViewer(el, {
        backgroundColor: theme === 'dark' ? '#0e1612' : '#f6faf7',
        antialias: true,
      });
      viewerRef.current = viewer;

      const handleResize = () => {
        viewer.resize();
        viewer.render();
      };
      window.addEventListener('resize', handleResize);

      return () => {
        window.removeEventListener('resize', handleResize);
        try {
          viewer.spin(false);
          viewer.clear();
        } catch {
          // ignore WebGL cleanup edge cases
        }
        viewerRef.current = null;
        el.innerHTML = '';
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'WebGL initialization failed';
      queueMicrotask(() => setViewerError(msg));
      return;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Load structure whenever moleculeMode changes
  useEffect(() => {
    let cancelled = false;
    const viewer = viewerRef.current;
    if (!viewer) return;

    queueMicrotask(() => {
      if (!cancelled) {
        setSourceStatus('loading');
        setViewerError(null);
      }
    });

    loadStructure(moleculeMode)
      .then(({ data, format, source }) => {
        if (cancelled || !viewerRef.current) return;
        const v = viewerRef.current;
        v.removeAllModels();
        v.removeAllSurfaces();
        v.removeAllLabels();
        v.addModel(data, format);
        applyMoleculeStyling(v, moleculeMode, styleMode, activeGroup, theme, lang);
        v.zoomTo();
        v.zoom(moleculeMode === 'ga3' ? 0.92 : 1.05);
        v.spin(isSpinning ? 'y' : false, 0.55);
        v.render();
        setSourceStatus(source);
      })
      .catch((err) => {
        if (cancelled) return;
        setViewerError(err instanceof Error ? err.message : 'Unable to load model');
        setSourceStatus('offline');
      });

    return () => {
      cancelled = true;
    };
    // Only re-fetch model when moleculeMode changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [moleculeMode]);

  // Re-apply styling when representation, functional group, theme, or language changes
  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer || sourceStatus === 'loading') return;
    applyMoleculeStyling(viewer, moleculeMode, styleMode, activeGroup, theme, lang);
  }, [styleMode, activeGroup, theme, lang, moleculeMode, sourceStatus, applyMoleculeStyling]);

  // Spin toggle effect
  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    viewer.spin(isSpinning ? 'y' : false, 0.55);
  }, [isSpinning]);

  const handleResetView = () => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    viewer.zoomTo();
    viewer.zoom(moleculeMode === 'ga3' ? 0.92 : 1.05);
    viewer.render();
  };

  const handleFocusPocket = () => {
    const viewer = viewerRef.current;
    if (!viewer || moleculeMode !== 'complex') return;
    viewer.zoomTo({ resn: 'GA3' }, 650);
    viewer.zoom(0.7, 650);
  };

  const activeGroupDescription = (() => {
    if (activeGroup === 'carboxyl') {
      return lang === 'th'
        ? 'หมู่ C-7 คาร์บอกซิลิก (-COOH, pKa 4.1): แตกตัวเป็นประจุลบในนิวเคลียส สร้างพันธะเกลือ (salt bridge) กับอาร์จินีนในโพรงตัวรับ GID1 และขับเคลื่อนการแพร่เข้าเซลล์แบบ Ion-trapping'
        : 'C-7 Carboxylic Acid (-COOH, pKa 4.1): Deprotonated at nuclear pH (~7.2) to anchor electrostatic salt bridges inside GID1’s pocket and drive ion-trap accumulation across the aleurone membrane.';
    }
    if (activeGroup === 'hydroxyl') {
      return lang === 'th'
        ? 'หมู่ C-3 β-OH และ C-13 OH: หมู่ C-3 β-OH จำเป็นต่อการสร้างพันธะไฮโดรเจนดึงฝาปิด N-terminal ของ GID1 ให้ปิดสนิท (GA ที่ไม่มี C-3 β-OH จะไม่ออกฤทธิ์ทางชีวภาพ)'
        : 'C-3 β-OH & C-13 Hydroxyls: The C-3 β-hydroxyl forms an essential hydrogen bond that latches GID1’s N-terminal lid shut—bioactive gibberellins strictly require this orientation.';
    }
    if (activeGroup === 'lactone') {
      return lang === 'th'
        ? 'วงแหวน γ-Lactone (C-19 → C-10): โครงสร้างแกนหลักที่ไวต่อความร้อนและด่าง การนึ่งฆ่าเชื้อที่ 114 °C หรือแช่น้ำที่ pH 7.0 นานๆ จะไฮโดรไลซ์วงแหวนนี้ทำให้ GA3 เสื่อมฤทธิ์'
        : 'γ-Lactone Ring (C-19 → C-10): Rigid bridged lactone essential for receptor geometry—yet chemically vulnerable to hydrolysis at neutral pH (t½ = 21.6 h at 30 °C) and >90% destroyed by 114 °C autoclaving.';
    }
    return lang === 'th'
      ? 'กรดจิบเบอเรลลิก (GA3) เป็นไดเทอร์พีนอยด์ 4 วงแหวนที่มีหมู่ฟังก์ชันสำคัญ 3 บริเวณ: กรดคาร์บอกซิลิก (-COOH สีแดง), ไฮดรอกซิล (-OH สีฟ้า) และวงแหวน γ-lactone (สีอำพัน)'
      : 'Gibberellic acid (GA3) is a tetracyclic diterpenoid acid featuring three bioactive determinants: C-7 carboxylic acid (red), C-3/C-13 hydroxyls (blue), and the heat-labile γ-lactone ring (amber).';
  })();

  return (
    <div className="space-y-6">
      {/* Main 3D Molecular Viewer Instrument Panel */}
      <section className="lab-panel overflow-hidden rounded-2xl">
        {/* Top Toolbar */}
        <div className="border-b border-[var(--lab-border)] p-4 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold tracking-tight text-[var(--lab-ink)] sm:text-xl">
                  {pickText(UI_TEXT.molecular.viewerTitle, lang)}
                </h2>
                <span
                  id="viewer-source-badge"
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-medium ${
                    sourceStatus === 'live'
                      ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                      : sourceStatus === 'offline'
                        ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                        : 'bg-[var(--lab-elevated)] text-[var(--lab-ink-muted)]'
                  }`}
                >
                  {sourceStatus === 'live' ? (
                    <Wifi className="h-3 w-3" />
                  ) : sourceStatus === 'offline' ? (
                    <WifiOff className="h-3 w-3" />
                  ) : (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  )}
                  {sourceStatus === 'live'
                    ? pickText(UI_TEXT.molecular.liveSource, lang)
                    : sourceStatus === 'offline'
                      ? pickText(UI_TEXT.molecular.offlineSource, lang)
                      : pickText(UI_TEXT.molecular.loadingModel, lang)}
                </span>
              </div>
              <p className="mt-1 text-xs text-[var(--lab-ink-muted)]">
                {pickText(UI_TEXT.molecular.viewerSubtitle, lang)}
              </p>
            </div>

            {/* Molecule Toggle: GA3 vs GID1-GA3-DELLA Complex */}
            <div
              role="tablist"
              aria-label="Molecular Structure Mode"
              className="grid grid-cols-2 gap-1 rounded-xl border border-[var(--lab-border)] bg-[var(--lab-elevated)] p-1"
            >
              <button
                id="toggle-ga3-btn"
                type="button"
                role="tab"
                aria-selected={moleculeMode === 'ga3'}
                onClick={() => setMoleculeMode('ga3')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition sm:text-sm ${
                  moleculeMode === 'ga3'
                    ? 'bg-[var(--lab-accent)] text-white shadow-sm'
                    : 'text-[var(--lab-ink-secondary)] hover:text-[var(--lab-ink)]'
                }`}
              >
                <Atom className="h-4 w-4 shrink-0" />
                <span className="sm:hidden">
                  {lang === 'th' ? 'GA3 (6466)' : 'GA3 (CID 6466)'}
                </span>
                <span className="hidden sm:inline">
                  {pickText(UI_TEXT.molecular.toggleGa3, lang)}
                </span>
              </button>
              <button
                id="toggle-complex-btn"
                type="button"
                role="tab"
                aria-selected={moleculeMode === 'complex'}
                onClick={() => setMoleculeMode('complex')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold transition sm:px-3 sm:text-sm ${
                  moleculeMode === 'complex'
                    ? 'bg-[var(--lab-accent)] text-white shadow-sm'
                    : 'text-[var(--lab-ink-secondary)] hover:text-[var(--lab-ink)]'
                }`}
              >
                <Layers className="h-4 w-4 shrink-0" />
                <span className="sm:hidden">
                  {lang === 'th' ? '2ZSH เชิงซ้อน' : 'GID1–DELLA (2ZSH)'}
                </span>
                <span className="hidden sm:inline">
                  {pickText(UI_TEXT.molecular.toggleComplex, lang)}
                </span>
              </button>
            </div>
          </div>

          {/* Secondary Controls Row: Representation + Spin/Reset */}
          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2.5">
            {/* Representation Switcher */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs font-semibold text-[var(--lab-ink-muted)]">
                {pickText(UI_TEXT.molecular.representation, lang)}:
              </span>
              {(['cartoon', 'surface', 'stick'] as RepresentationStyle[]).map((rep) => {
                const label =
                  rep === 'cartoon'
                    ? moleculeMode === 'ga3'
                      ? lang === 'th'
                        ? 'ลูกบอล+ก้าน'
                        : 'Ball & Stick'
                      : pickText(UI_TEXT.molecular.cartoon, lang)
                    : rep === 'surface'
                      ? pickText(UI_TEXT.molecular.surface, lang)
                      : pickText(UI_TEXT.molecular.stick, lang);
                return (
                  <button
                    key={rep}
                    id={`rep-${rep}-btn`}
                    type="button"
                    onClick={() => setStyleMode(rep)}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                      styleMode === rep
                        ? 'border-[var(--lab-accent)] bg-[var(--lab-accent-soft)] text-[var(--lab-accent)]'
                        : 'border-[var(--lab-border)] bg-[var(--lab-surface)] text-[var(--lab-ink-secondary)] hover:border-[var(--lab-border-strong)]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {/* Spin, Pocket Focus & Reset */}
            <div className="flex items-center gap-1.5">
              {moleculeMode === 'complex' && (
                <button
                  id="focus-pocket-btn"
                  type="button"
                  onClick={handleFocusPocket}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-1.5 text-xs font-semibold text-amber-700 transition hover:bg-amber-500/20 dark:text-amber-300"
                >
                  <Focus className="h-3.5 w-3.5" />
                  {lang === 'th' ? 'ซูมโพรง GA3' : 'Focus Pocket'}
                </button>
              )}
              <button
                id="viewer-spin-btn"
                type="button"
                onClick={() => setIsSpinning((s) => !s)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                  isSpinning
                    ? 'border-[var(--lab-accent)] bg-[var(--lab-accent-soft)] text-[var(--lab-accent)]'
                    : 'border-[var(--lab-border)] bg-[var(--lab-surface)] text-[var(--lab-ink-secondary)]'
                }`}
              >
                {isSpinning ? <Pause className="h-3.5 w-3.5" /> : <RotateCw className="h-3.5 w-3.5" />}
                {isSpinning
                  ? pickText(UI_TEXT.molecular.spinOn, lang)
                  : pickText(UI_TEXT.molecular.spinOff, lang)}
              </button>
              <button
                id="viewer-reset-btn"
                type="button"
                onClick={handleResetView}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--lab-border)] bg-[var(--lab-surface)] px-2.5 py-1.5 text-xs font-semibold text-[var(--lab-ink-secondary)] transition hover:border-[var(--lab-border-strong)] hover:text-[var(--lab-ink)]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {pickText(UI_TEXT.molecular.resetView, lang)}
              </button>
            </div>
          </div>
        </div>

        {/* 3D Canvas Viewport */}
        <div className="relative h-[340px] w-full sm:h-[420px] lg:h-[460px]">
          <div
            ref={containerRef}
            id="mol-3d-canvas"
            className="h-full w-full touch-none"
          />

          {/* Loading Overlay */}
          {sourceStatus === 'loading' && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[var(--lab-canvas)]/70 backdrop-blur-[2px]">
              <div className="flex items-center gap-2.5 rounded-xl border border-[var(--lab-border)] bg-[var(--lab-surface)] px-4 py-2.5 text-sm font-medium text-[var(--lab-ink)] shadow-md">
                <Loader2 className="h-4 w-4 animate-spin text-[var(--lab-accent)]" />
                {pickText(UI_TEXT.molecular.loadingModel, lang)}
              </div>
            </div>
          )}

          {/* Error Fallback */}
          {viewerError && (
            <div className="absolute inset-0 flex items-center justify-center bg-[var(--lab-elevated)] p-6 text-center">
              <div className="max-w-md space-y-2">
                <Box className="mx-auto h-8 w-8 text-amber-500" />
                <p className="text-sm font-semibold text-[var(--lab-ink)]">
                  {lang === 'th'
                    ? 'ไม่สามารถเปิด WebGL ในเบราว์เซอร์นี้ได้'
                    : 'WebGL molecular canvas unavailable in this browser'}
                </p>
                <p className="font-mono text-xs text-[var(--lab-ink-muted)]">{viewerError}</p>
              </div>
            </div>
          )}

          {/* Overlay Corner Legend */}
          <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
            <div className="rounded-lg border border-[var(--lab-border)] bg-[var(--lab-surface)]/90 px-3 py-1.5 text-[11px] font-medium text-[var(--lab-ink-secondary)] backdrop-blur-sm">
              {moleculeMode === 'ga3'
                ? `PubChem CID ${GA3_SPECS.cid} • ${GA3_SPECS.formula} • MW ${GA3_SPECS.mw} g/mol`
                : pickText(UI_TEXT.molecular.complexLegend, lang)}
            </div>
          </div>
        </div>

        {/* Bottom Metadata & Functional Group Inspector */}
        <div className="border-t border-[var(--lab-border)] bg-[var(--lab-surface)] p-4 sm:p-5">
          {moleculeMode === 'ga3' ? (
            <div className="space-y-4">
              {/* Physicochemical Spec Strip */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                {[
                  { label: 'PubChem CID', value: GA3_SPECS.cid },
                  { label: lang === 'th' ? 'สูตรโมเลกุล' : 'Formula', value: GA3_SPECS.formula },
                  { label: lang === 'th' ? 'มวลโมเลกุล' : 'Mol. Weight', value: `${GA3_SPECS.mw} g/mol` },
                  { label: 'CAS Registry', value: GA3_SPECS.cas },
                  { label: lang === 'th' ? 'ค่ากรด (pKa)' : 'Acidity (pKa)', value: `${GA3_SPECS.pka}` },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="lab-subpanel rounded-xl px-3 py-2"
                  >
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--lab-ink-muted)]">
                      {item.label}
                    </div>
                    <div className="mt-0.5 font-mono text-sm font-bold text-[var(--lab-ink)] tabular-nums">
                      {item.value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Interactive Functional Group Highlighter */}
              <div>
                <div className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--lab-ink-muted)]">
                  {pickText(UI_TEXT.molecular.highlightTitle, lang)}
                </div>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { key: 'all', label: UI_TEXT.molecular.fgAll, dot: 'bg-emerald-500' },
                      { key: 'carboxyl', label: UI_TEXT.molecular.fgCarboxyl, dot: 'bg-red-500' },
                      { key: 'hydroxyl', label: UI_TEXT.molecular.fgHydroxyl, dot: 'bg-sky-500' },
                      { key: 'lactone', label: UI_TEXT.molecular.fgLactone, dot: 'bg-amber-500' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.key}
                      id={`fg-${item.key}-btn`}
                      type="button"
                      onClick={() => setActiveGroup(item.key)}
                      className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                        activeGroup === item.key
                          ? 'border-[var(--lab-accent)] bg-[var(--lab-accent-soft)] text-[var(--lab-accent)]'
                          : 'border-[var(--lab-border)] bg-[var(--lab-elevated)] text-[var(--lab-ink-secondary)] hover:border-[var(--lab-border-strong)]'
                      }`}
                    >
                      <span className={`h-2.5 w-2.5 rounded-full ${item.dot}`} />
                      {pickText(item.label, lang)}
                    </button>
                  ))}
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-[var(--lab-ink-secondary)] sm:text-sm">
                  {activeGroupDescription}
                </p>
              </div>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="lab-subpanel rounded-xl p-3">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  {lang === 'th' ? 'Chain A — ตัวรับ GID1A' : 'Chain A — GID1A Receptor'}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--lab-ink-secondary)]">
                  {lang === 'th'
                    ? 'โปรตีนโครงสร้าง α/β-hydrolase ที่สูญเสียฤทธิ์เอนไซม์ มีฝาปิด N-terminal พับคลุมโพรงเมื่อจับ GA3'
                    : 'Catalytically inactive α/β-hydrolase fold whose N-terminal lid snaps shut over GA3 to create the DELLA docking face.'}
                </p>
              </div>
              <div className="lab-subpanel rounded-xl p-3">
                <div className="flex items-center gap-2 text-xs font-bold text-sky-700 dark:text-sky-300">
                  <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
                  {lang === 'th' ? 'Chain B — โปรตีน DELLA (GAI)' : 'Chain B — DELLA Domain (GAI)'}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--lab-ink-secondary)]">
                  {lang === 'th'
                    ? 'โดเมนควบคุมการเจริญเติบโต (เทียบเท่า SLN1 ในข้าวบาร์เลย์ / SLR1 ในข้าว) จับบนฝาปิด GID1 เพื่อเข้าสู่การย่อยสลาย'
                    : 'N-terminal DELLA/TVHYNP domain (homolog of barley SLN1 / rice SLR1) docked atop the closed GID1 lid for ubiquitin tagging.'}
                </p>
              </div>
              <div className="lab-subpanel rounded-xl p-3">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-700 dark:text-amber-300">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                  {lang === 'th' ? 'ลิแกนด์ GA3 ในโพรง (PDB 2ZSH)' : 'Bound GA3 Ligand (PDB 2ZSH)'}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--lab-ink-secondary)]">
                  {lang === 'th'
                    ? 'ความละเอียดผลึก 1.80 Å (Murase et al., Nature 2008) — GA3 ฝังลึกและทำหน้าที่เป็นกาวโมเลกุลเชื่อม GID1–DELLA'
                    : '1.80 Å X-ray crystal structure (Murase et al., Nature 2008) revealing GA3 buried inside the pocket as an allosteric molecular glue.'}
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Interactive Cereal Aleurone Signaling Cascade */}
      <SignalingDiagram
        lang={lang}
        onJumpToComplex={() => {
          setMoleculeMode('complex');
          setStyleMode('cartoon');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    </div>
  );
}

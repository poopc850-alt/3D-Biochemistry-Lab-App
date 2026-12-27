import { useEffect, useState } from 'react';
import {
  Activity,
  Atom,
  Calculator,
  ExternalLink,
  FlaskConical,
  Moon,
  ShieldCheck,
  Sprout,
  Sun,
} from 'lucide-react';
import { BiosafetyChecklist } from './components/BiosafetyChecklist';
import { MolecularLab } from './components/MolecularLab';
import { SprayCalculator } from './components/SprayCalculator';
import { ThaiCropsExplorer } from './components/ThaiCropsExplorer';
import { VirtualSimulator } from './components/VirtualSimulator';
import { UI_TEXT, pickText } from './data/i18n';
import type { LabTab, Language, Theme } from './types/lab';

const TAB_ITEMS: Array<{
  id: LabTab;
  icon: typeof Atom;
}> = [
  { id: 'molecular', icon: Atom },
  { id: 'calculator', icon: Calculator },
  { id: 'simulator', icon: Activity },
  { id: 'crops', icon: Sprout },
  { id: 'biosafety', icon: ShieldCheck },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<LabTab>('molecular');
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('ga3-lab-lang');
      if (saved === 'th' || saved === 'en') return saved;
    } catch {
      // ignore
    }
    return 'en';
  });

  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) {
      return 'dark';
    }
    return 'light';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('ga3-lab-theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem('ga3-lab-lang', lang);
    } catch {
      // ignore
    }
  }, [lang]);

  const handleTabChange = (tab: LabTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-dvh bg-[var(--lab-canvas)] text-[var(--lab-ink)]">
      {/* Top Sticky Scientific Instrument Header */}
      <header className="sticky top-0 z-40 border-b border-[var(--lab-border)] bg-[var(--lab-surface)]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-3.5 py-2.5 sm:px-6 sm:py-3">
          {/* Brand Emblem + Title */}
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--lab-accent)] text-white shadow-sm">
              <FlaskConical className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-sm font-extrabold tracking-tight text-[var(--lab-ink)] sm:text-base">
                {pickText(UI_TEXT.appTitle, lang)}
              </h1>
              <p className="truncate text-[11px] font-medium text-[var(--lab-ink-muted)]">
                {pickText(UI_TEXT.appSubtitle, lang)}
              </p>
            </div>
          </div>

          {/* Global Controls: Bilingual TH/EN Switch + Dark/Light Mode */}
          <div className="flex shrink-0 items-center gap-2">
            {/* TH / EN Segmented Switch */}
            <div
              role="group"
              aria-label="Language switch"
              className="inline-flex rounded-xl border border-[var(--lab-border)] bg-[var(--lab-elevated)] p-0.5 font-mono text-xs font-bold"
            >
              <button
                id="lang-toggle-th"
                type="button"
                aria-pressed={lang === 'th'}
                onClick={() => setLang('th')}
                className={`rounded-lg px-2.5 py-1.5 transition ${
                  lang === 'th'
                    ? 'bg-[var(--lab-accent)] text-white shadow-xs'
                    : 'text-[var(--lab-ink-secondary)] hover:text-[var(--lab-ink)]'
                }`}
              >
                TH
              </button>
              <button
                id="lang-toggle-en"
                type="button"
                aria-pressed={lang === 'en'}
                onClick={() => setLang('en')}
                className={`rounded-lg px-2.5 py-1.5 transition ${
                  lang === 'en'
                    ? 'bg-[var(--lab-accent)] text-white shadow-xs'
                    : 'text-[var(--lab-ink-secondary)] hover:text-[var(--lab-ink)]'
                }`}
              >
                EN
              </button>
            </div>

            {/* Dark/Light Theme Toggle */}
            <button
              id="theme-toggle-btn"
              type="button"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              aria-label={
                theme === 'dark'
                  ? pickText(UI_TEXT.theme.light, lang)
                  : pickText(UI_TEXT.theme.dark, lang)
              }
              title={
                theme === 'dark'
                  ? pickText(UI_TEXT.theme.light, lang)
                  : pickText(UI_TEXT.theme.dark, lang)
              }
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--lab-border)] bg-[var(--lab-elevated)] text-[var(--lab-ink-secondary)] transition hover:border-[var(--lab-accent)] hover:text-[var(--lab-ink)]"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Desktop & Tablet Top Tab Bar */}
        <nav
          aria-label="Primary lab modules"
          className="hidden border-t border-[var(--lab-border)] bg-[var(--lab-surface)] md:block"
        >
          <div className="mx-auto flex max-w-6xl items-center gap-1 px-6">
            {TAB_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`desktop-tab-${item.id}`}
                  type="button"
                  onClick={() => handleTabChange(item.id)}
                  className={`relative inline-flex items-center gap-2 px-4 py-3 text-xs font-bold transition lg:text-sm ${
                    isActive
                      ? 'text-[var(--lab-accent)]'
                      : 'text-[var(--lab-ink-muted)] hover:text-[var(--lab-ink)]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{pickText(UI_TEXT.tabs[item.id], lang)}</span>
                  {isActive && (
                    <span className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-[var(--lab-accent)]" />
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      {/* Main Content Workspace */}
      <main className="mx-auto max-w-6xl px-3.5 pb-24 pt-4 sm:px-6 sm:pt-6 md:pb-12">
        {activeTab === 'molecular' && <MolecularLab lang={lang} theme={theme} />}
        {activeTab === 'calculator' && <SprayCalculator lang={lang} />}
        {activeTab === 'simulator' && <VirtualSimulator lang={lang} theme={theme} />}
        {activeTab === 'crops' && <ThaiCropsExplorer lang={lang} theme={theme} />}
        {activeTab === 'biosafety' && <BiosafetyChecklist lang={lang} />}

        {/* Open-Access Scientific Citations & Attribution Footer */}
        <footer className="mt-8 rounded-2xl border border-[var(--lab-border)] bg-[var(--lab-surface)] p-4 sm:p-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--lab-ink)]">
              {pickText(UI_TEXT.footer.citationsTitle, lang)}
            </h2>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
              <a
                href="https://www.rcsb.org/structure/2ZSH"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-md bg-[var(--lab-elevated)] px-2 py-1 text-[var(--lab-accent)] transition hover:opacity-80"
              >
                RCSB PDB 2ZSH (CC0)
                <ExternalLink className="h-3 w-3" />
              </a>
              <a
                href="https://pubchem.ncbi.nlm.nih.gov/compound/6466"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-md bg-[var(--lab-elevated)] px-2 py-1 text-[var(--lab-accent)] transition hover:opacity-80"
              >
                PubChem CID 6466
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>

          <ul className="mt-3 space-y-1.5 text-[11px] leading-relaxed text-[var(--lab-ink-muted)] sm:text-xs">
            <li>• {pickText(UI_TEXT.footer.pdbCite, lang)}</li>
            <li>• {pickText(UI_TEXT.footer.pubchemCite, lang)}</li>
            <li>• {pickText(UI_TEXT.footer.safetyCite, lang)}</li>
          </ul>

          <div className="mt-3 border-t border-[var(--lab-border)] pt-2.5 text-[11px] font-medium text-[var(--lab-ink-muted)]">
            {pickText(UI_TEXT.footer.boothTag, lang)}
          </div>
        </footer>
      </main>

      {/* Mobile-First Fixed Bottom Tab Bar */}
      <nav
        aria-label="Mobile lab navigation"
        className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-[var(--lab-border)] bg-[var(--lab-surface)]/95 backdrop-blur-md md:hidden"
      >
        <div className="grid grid-cols-5">
          {TAB_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`mobile-tab-${item.id}`}
                type="button"
                onClick={() => handleTabChange(item.id)}
                className={`relative flex flex-col items-center justify-center gap-1 px-1 py-2 text-[10px] font-bold transition ${
                  isActive
                    ? 'text-[var(--lab-accent)]'
                    : 'text-[var(--lab-ink-muted)]'
                }`}
              >
                {isActive && (
                  <span className="absolute inset-x-3 top-0 h-0.5 rounded-full bg-[var(--lab-accent)]" />
                )}
                <Icon className="h-5 w-5" />
                <span className="max-w-full truncate">
                  {item.id === 'molecular' && lang === 'en'
                    ? '3D Lab'
                    : pickText(UI_TEXT.tabs[item.id], lang)}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

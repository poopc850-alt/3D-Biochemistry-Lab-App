export type Language = 'en' | 'th';
export type Theme = 'light' | 'dark';

export type LabTab =
  | 'molecular'
  | 'calculator'
  | 'simulator'
  | 'crops'
  | 'biosafety';

export interface BilingualText {
  en: string;
  th: string;
}

export type MoleculeMode = 'ga3' | 'complex';
export type RepresentationStyle = 'cartoon' | 'surface' | 'stick';
export type FunctionalGroupKey = 'all' | 'carboxyl' | 'hydroxyl' | 'lactone';

export interface SignalingStep {
  id: string;
  stepNumber: number;
  shortLabel: BilingualText;
  title: BilingualText;
  location: BilingualText;
  mechanism: BilingualText;
  molecularNote: BilingualText;
  badge: BilingualText;
}

export type CropCategory = 'cereal' | 'cash';

export interface CropProfile {
  id: string;
  category: CropCategory;
  name: BilingualText;
  scientificName: string;
  cultivarNote?: BilingualText;
  recommendedPpm: BilingualText;
  timing: BilingualText;
  effects: BilingualText;
  warningBadge: BilingualText;
  warningDetail: BilingualText;
  warningSeverity: 'critical' | 'caution' | 'research-gap' | 'control';
  highlightStat?: BilingualText;
}

export interface BioassayReference {
  id: string;
  label: BilingualText;
  concentrationNgMl: number;
  molarityNm: number;
  category: 'linear-low' | 'coconut' | 'linear-high' | 'malting';
  note: BilingualText;
}

export interface ChecklistItem {
  id: string;
  category: 'ppe' | 'chemical' | 'regulatory' | 'phba';
  title: BilingualText;
  detail: BilingualText;
  codeBadge: string;
  mandatory: boolean;
}

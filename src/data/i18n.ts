import type { Language } from '../types/lab';

export const UI_TEXT = {
  appTitle: {
    en: 'GA3 3D Biochemistry & Malting Lab',
    th: 'ห้องปฏิบัติการชีวเคมี 3 มิติและการทำมอลต์ด้วย GA3',
  },
  appSubtitle: {
    en: 'YSC / OBEC Thailand Interactive Digital Companion',
    th: 'คู่มือดิจิทัลเชิงโต้ตอบสำหรับโครงงานวิทยาศาสตร์ YSC / สพฐ.',
  },
  appShortTitle: {
    en: 'GA3 3D Lab',
    th: 'GA3 3D Lab',
  },
  tabs: {
    molecular: {
      en: '3D & Signaling',
      th: '3D โมเลกุล',
      fullEn: '3D Molecular & Signaling Lab',
      fullTh: 'ห้องปฏิบัติการโมเลกุล 3 มิติและการส่งสัญญาณ',
    },
    calculator: {
      en: 'Spray Calc',
      th: 'คำนวณสเปรย์',
      fullEn: 'Matched-Solvent Casting Spray Calculator',
      fullTh: 'เครื่องคำนวณสเปรย์ GA3 แบบปรับตัวทำละลายเท่ากัน',
    },
    simulator: {
      en: 'Simulator',
      th: 'จำลองจลนศาสตร์',
      fullEn: 'Virtual α-Amylase & GA3 Stability Simulator',
      fullTh: 'เครื่องจำลองเอนไซม์ α-Amylase และความเสถียรของ GA3',
    },
    crops: {
      en: 'Thai Crops',
      th: 'พืชไทย & ชีววิเคราะห์',
      fullEn: 'Thai Crops & Bioassay Explorer',
      fullTh: 'ฐานข้อมูลพืชเศรษฐกิจไทยและไบโอแอสเซย์',
    },
    biosafety: {
      en: 'Biosafety',
      th: 'ความปลอดภัย',
      fullEn: 'Biosafety & Lab Checklist',
      fullTh: 'ความปลอดภัยทางชีวภาพและเช็กลิสต์ก่อนทดลอง',
    },
  },
  theme: {
    light: { en: 'Light', th: 'สว่าง' },
    dark: { en: 'Dark', th: 'มืด' },
  },
  footer: {
    citationsTitle: {
      en: 'Scientific Attribution & Open-Access References',
      th: 'การอ้างอิงทางวิทยาศาสตร์และแหล่งข้อมูลเปิด',
    },
    pdbCite: {
      en: 'RCSB PDB 2ZSH (CC0 1.0 Public Domain) — Murase, K. et al., Nature 456, 459–463 (2008): Gibberellin-induced DELLA recognition by GID1.',
      th: 'RCSB PDB 2ZSH (CC0 1.0 สาธารณสมบัติ) — Murase, K. และคณะ, Nature 456, 459–463 (2008): โครงสร้างการจับตัวรับ GID1–GA3–DELLA',
    },
    pubchemCite: {
      en: 'PubChem CID 6466 (NIH / NLM Open Data) — Gibberellic Acid (GA3), C19H22O6, MW 346.38 g/mol, CAS 77-06-5.',
      th: 'PubChem CID 6466 (NIH / NLM Open Data) — กรดจิบเบอเรลลิก (GA3), C19H22O6, มวลโมเลกุล 346.38 g/mol, CAS 77-06-5',
    },
    safetyCite: {
      en: 'Regulatory & Biosafety: WHO Recommended Classification of Pesticides by Hazard (Class U), GHS H319, DOA Thailand Type 3 Form Wo./KS./KWK. 16, YSC/ISEF PHBA Rules.',
      th: 'มาตรฐานความปลอดภัย: WHO Class U, GHS H319, ข้อยกเว้นกรมวิชาการเกษตร (แบบ วอ./กษ./กวก. 16) และเกณฑ์ PHBA ของ YSC/ISEF',
    },
    boothTag: {
      en: 'Built for QR-code mobile inspection at YSC / OBEC Thailand Science Exhibition Booth.',
      th: 'ออกแบบเพื่อการสแกน QR Code บนมือถือสำหรับคณะกรรมการและผู้เยี่ยมชมบูธโครงงาน YSC / สพฐ.',
    },
  },
  molecular: {
    viewerTitle: {
      en: 'Interactive 3D Molecular Viewer',
      th: 'เครื่องแสดงโครงสร้างโมเลกุล 3 มิติเชิงโต้ตอบ',
    },
    viewerSubtitle: {
      en: 'Drag to rotate • Pinch or scroll to zoom • Powered by 3Dmol.js',
      th: 'ลากเพื่อหมุน • ถ่างนิ้วหรือเลื่อนลูกกลิ้งเพื่อซูม • ขับเคลื่อนด้วย 3Dmol.js',
    },
    toggleGa3: {
      en: 'GA3 Molecule (CID 6466)',
      th: 'โมเลกุล GA3 (CID 6466)',
    },
    toggleComplex: {
      en: 'GID1–GA3–DELLA (PDB 2ZSH)',
      th: 'เชิงซ้อน GID1–GA3–DELLA (2ZSH)',
    },
    representation: {
      en: 'Style',
      th: 'รูปแบบ',
    },
    cartoon: { en: 'Cartoon', th: 'ริบบิ้น' },
    surface: { en: 'Surface', th: 'พื้นผิว' },
    stick: { en: 'Stick', th: 'ก้านพันธะ' },
    spinOn: { en: 'Spinning', th: 'กำลังหมุน' },
    spinOff: { en: 'Auto-Spin', th: 'หมุนอัตโนมัติ' },
    resetView: { en: 'Reset', th: 'รีเซ็ตมุมมอง' },
    highlightTitle: {
      en: 'Highlight Key Functional Groups',
      th: 'เน้นหมู่ฟังก์ชันสำคัญของ GA3',
    },
    fgAll: { en: 'All Groups', th: 'แสดงทั้งหมด' },
    fgCarboxyl: { en: 'Carboxylic Acid (-COOH)', th: 'กรดคาร์บอกซิลิก (-COOH)' },
    fgHydroxyl: { en: 'Hydroxyls (-OH)', th: 'หมู่ไฮดรอกซิล (-OH)' },
    fgLactone: { en: 'γ-Lactone Ring', th: 'วงแหวน γ-Lactone' },
    liveSource: { en: 'Live RCSB / PubChem', th: 'ข้อมูลสด RCSB / PubChem' },
    offlineSource: { en: 'Offline Fallback Model', th: 'โมเดลออฟไลน์สำรอง' },
    loadingModel: { en: 'Loading 3D structure…', th: 'กำลังโหลดโครงสร้าง 3 มิติ…' },
    complexLegend: {
      en: 'Chain A (Emerald): GID1A Receptor • Chain B (Cyan): DELLA / GAI Domain • Center (Amber Sticks): Bound GA3',
      th: 'สาย A (เขียวมรกต): ตัวรับ GID1A • สาย B (ฟ้าไซแอน): โดเมน DELLA / GAI • ตรงกลาง (สีอำพัน): โมเลกุล GA3',
    },
    signalingTitle: {
      en: 'Cereal Aleurone GA3 Signaling Cascade',
      th: 'วิถีการส่งสัญญาณ GA3 ในชั้นเซลล์อะลิวโรนของธัญพืช',
    },
    signalingSubtitle: {
      en: 'Tap any step or press Play to trace how GA3 switches on de novo α-amylase synthesis.',
      th: 'แตะแต่ละขั้นตอนหรือกดเล่นเพื่อติดตามกลไกที่ GA3 กระตุ้นการสร้างเอนไซม์ α-amylase ใหม่',
    },
    prevStep: { en: 'Previous', th: 'ก่อนหน้า' },
    nextStep: { en: 'Next Step', th: 'ขั้นตอนถัดไป' },
    autoPlay: { en: 'Play Cascade', th: 'เล่นลำดับ' },
    pausePlay: { en: 'Pause', th: 'หยุดชั่วคราว' },
  },
  calculator: {
    subtitle: {
      en: 'Eliminates ethanol co-solvent bias by equalizing every treatment (T0–T4) to identical final % v/v ethanol.',
      th: 'ขจัดตัวแปรแทรกซ้อนจากตัวทำละลายเอทานอล โดยปรับความเข้มข้นเอทานอลสุดท้ายในทุกกลุ่มทดลอง (T0–T4) ให้เท่ากันเป๊ะ',
    },
    inputModeMass: { en: 'Grain Mass (g)', th: 'น้ำหนักเมล็ด (กรัม)' },
    inputModeSeeds: { en: 'Seed Count', th: 'จำนวนเมล็ด' },
    grainMassLabel: { en: 'Grain Batch Mass / Replicate (g)', th: 'น้ำหนักเมล็ดต่อซ้ำ (กรัม)' },
    seedCountLabel: { en: 'Seed Count / Replicate', th: 'จำนวนเมล็ดต่อซ้ำ (เมล็ด)' },
    tkwLabel: { en: '1,000-Kernel Weight (g)', th: 'น้ำหนัก 1,000 เมล็ด (กรัม)' },
    replicatesLabel: { en: 'Replicates (n)', th: 'จำนวนซ้ำ (n)' },
    purityLabel: { en: 'GA3 Powder COA Purity (%)', th: 'ความบริสุทธิ์ผง GA3 ตามใบ COA (%)' },
    targetDosesLabel: {
      en: 'Target Grain Doses (mg/kg) — 10 mL spray / 200 g grain',
      th: 'ขนาดยาเป้าหมาย (mg/kg เมล็ด) — อัตราพ่น 10 mL ต่อเมล็ด 200 g',
    },
    noScaleTitle: {
      en: 'No-Scale School Hack Mode',
      th: 'โหมดโรงเรียนไร้เครื่องชั่งละเอียด (No-Scale Hack)',
    },
    noScaleDesc: {
      en: 'Switches Stock A to a whole 1 g pre-weighed commercial bottle + pharmacy syringes (1, 5, 10 mL) and a 2% v/v EtOH blank—no analytical balance or micropipette required!',
      th: 'เปลี่ยนสูตร Stock A เป็นการใช้ผง GA3 บรรจุขวด 1 กรัมทั้งขวด + กระบอกฉีดยาร้านยา (1, 5, 10 mL) และน้ำยาปรับเอทานอล 2% ไม่ต้องใช้เครื่องชั่งทศนิยม 4 ตำแหน่งหรือไมโครปิเปต!',
    },
    resetDefaults: { en: 'Reset Defaults', th: 'คืนค่าเริ่มต้น' },
    stockATitle: { en: 'Step 1 — Stock A (1,000 mg/L)', th: 'ขั้นที่ 1 — สารละลาย Stock A (1,000 mg/L)' },
    stockBTitle: { en: 'Step 2 — Stock B (100 mg/L)', th: 'ขั้นที่ 2 — สารละลาย Stock B (100 mg/L)' },
    tableTitle: {
      en: 'Step 3 — 5-Group Working Spray Table (Matched Solvent)',
      th: 'ขั้นที่ 3 — ตารางเตรียมสเปรย์ 5 กลุ่มทดลอง (ปรับเอทานอลเท่ากัน)',
    },
    etohMatchedBadge: {
      en: 'Matched EtOH Level',
      th: 'ระดับเอทานอลที่ปรับเท่ากัน',
    },
  },
  simulator: {
    subtitle: {
      en: 'Explore enzyme assay confounding, aqueous GA3 hydrolysis kinetics, and logistic coleoptile growth ODEs.',
      th: 'สำรวจผลกวนของ β-amylase จลนพลศาสตร์การสลายตัวของ GA3 ในน้ำ และสมการเชิงอนุพันธ์การเจริญเติบโต',
    },
    enzymeTitle: {
      en: '1. Virtual α-Amylase Dose-Response Assay (24h / 48h / 72h)',
      th: '1. จำลองการวัดกิจกรรมเอนไซม์ α-Amylase (24 / 48 / 72 ชม.)',
    },
    heatToggleLabel: {
      en: '70 °C / 15 min + CaCl₂ Heat Pretreatment',
      th: 'การอบความร้อน 70 °C / 15 นาที + CaCl₂ ก่อนวัดผล',
    },
    heatOnStatus: {
      en: 'ON — Native β-amylase denatured; pure GA3-induced α-amylase isolated',
      th: 'เปิด — ทำลาย β-amylase เดิมแล้ว วัดเฉพาะ α-amylase ที่สร้างจาก GA3',
    },
    heatOffStatus: {
      en: 'OFF — Confounded by native β-amylase baseline interference!',
      th: 'ปิด — ถูกกวนด้วยค่าพื้นหลังสูงจาก β-amylase ที่มีอยู่เดิมในเมล็ด!',
    },
    decayTitle: {
      en: '2. GA3 Aqueous Decay Calculator (30 °C First-Order Kinetics)',
      th: '2. เครื่องคำนวณการสลายตัวของ GA3 ในน้ำที่ 30 °C (อันดับหนึ่ง)',
    },
    autoclaveToggle: {
      en: 'Simulate 114 °C Steam Autoclaving (>90% Thermal Loss)',
      th: 'จำลองการนึ่งฆ่าเชื้อ 114 °C (สูญเสียฤทธิ์ >90%)',
    },
    odeTitle: {
      en: '3. Logistic Growth ODE Visualizer',
      th: '3. จำลองกราฟสมการเชิงอนุพันธ์การเติบโตแบบลอจิสติก (ODE)',
    },
  },
  crops: {
    subtitle: {
      en: 'Agronomic recommendations, physiological mechanisms, red-badge contraindications, and half-seed bioassay scaling.',
      th: 'อัตราแนะนำทางเกษตร ระยะเวลาพ่น คำเตือนข้อห้ามสำคัญ และเปรียบเทียบสเกลไบโอแอสเซย์เมล็ดข้าวบาร์เลย์ผ่าซีก',
    },
    filterAll: { en: 'All Crops (10)', th: 'พืชทั้งหมด (10)' },
    filterCereals: { en: 'Cereals (4)', th: 'ธัญพืช (4)' },
    filterCash: { en: 'Cash Crops (6)', th: 'พืชเศรษฐกิจ (6)' },
    bioassayTitle: {
      en: 'Barley Half-Seed Bioassay vs. Malting Spray Concentrations',
      th: 'เปรียบเทียบช่วงไบโอแอสเซย์ข้าวบาร์เลย์ผ่าซีก กับความเข้มข้นสเปรย์มอลต์',
    },
  },
  biosafety: {
    subtitle: {
      en: 'Interactive pre-lab PPE verification, Thailand DOA Type 3 educational compliance, and YSC/ISEF PHBA justification.',
      th: 'เช็กลิสต์อุปกรณ์ป้องกันส่วนบุคคลก่อนทดลอง กฎระเบียบกรมวิชาการเกษตร (วอ./กษ./กวก. 16) และเหตุผล PHBA สำหรับ YSC/ISEF',
    },
    resetChecklist: { en: 'Reset Checklist', th: 'ล้างเช็กลิสต์' },
    checkAll: { en: 'Verify All', th: 'ติ๊กครบทั้งหมด' },
  },
} as const;

export function pickText(text: { en: string; th: string }, lang: Language): string {
  return lang === 'th' ? text.th : text.en;
}

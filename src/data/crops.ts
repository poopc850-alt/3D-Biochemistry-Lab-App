import type { BioassayReference, CropProfile } from '../types/lab';

export const THAI_CROPS: CropProfile[] = [
  // === CEREALS ===
  {
    id: 'barley',
    category: 'cereal',
    name: {
      en: 'Malting Barley',
      th: 'ข้าวบาร์เลย์ทำมอลต์',
    },
    scientificName: 'Hordeum vulgare',
    cultivarNote: {
      en: 'Benchmark 2-row malting standard',
      th: 'มาตรฐานอ้างอิงข้าวบาร์เลย์ 2 แถว',
    },
    recommendedPpm: {
      en: '0.25–1.0 mg/kg grain (5–20 mg/L at 50 mL/kg)',
      th: '0.25–1.0 mg/kg เมล็ด (5–20 mg/L ที่ 50 mL/kg)',
    },
    timing: {
      en: 'Post-steeping cast / onset of chitting (germination)',
      th: 'พ่นหลังแช่เมล็ด (Cast) เมื่อเริ่มแตกตุ่มราก',
    },
    effects: {
      en: 'Rapid de novo α-amylase induction (4–6×), uniform endosperm modification, shorter germination cycle, and high diastatic power.',
      th: 'กระตุ้นการสร้าง α-amylase ใหม่อย่างรวดเร็ว (4–6 เท่า) ย่อยเอนโดสเปิร์มสม่ำเสมอ ลดเวลาการงอก และเพิ่มค่า Diastatic power',
    },
    warningBadge: {
      en: 'Overdose >2 mg/kg: Malting Loss',
      th: 'เกิน 2 mg/kg: สูญเสียน้ำหนักมอลต์',
    },
    warningDetail: {
      en: 'Excess GA3 over-stimulates rootlet/acrospire respiration, causing excess dry-matter loss, over-modification, and high free amino nitrogen (FAN).',
      th: 'ความเข้มข้นสูงเกินไปทำให้รากและยอดอ่อนงอกยาวเกินพอดี สูญเสียน้ำหนักแห้งจากการหายใจ และทำให้สีมอลต์เข้มเกินไป',
    },
    warningSeverity: 'caution',
    highlightStat: {
      en: 'Benchmark: 0.25–1.0 mg/kg',
      th: 'มาตรฐาน: 0.25–1.0 mg/kg',
    },
  },
  {
    id: 'thai-rice',
    category: 'cereal',
    name: {
      en: 'Thai Rice (KDML 105 / Riceberry)',
      th: 'ข้าวไทย (ขาวดอกมะลิ 105 / ไรซ์เบอร์รี่)',
    },
    scientificName: 'Oryza sativa',
    cultivarNote: {
      en: 'Primary local YSC/OBEC malting target',
      th: 'ธัญพืชเป้าหมายหลักของการวิจัยไทย',
    },
    recommendedPpm: {
      en: '10 mg/L spray (0.50 mg/kg at cast)',
      th: 'พ่น 10 mg/L (0.50 mg/kg ที่หลังแช่เมล็ด)',
    },
    timing: {
      en: 'Post-steep cast (24 h steep) at germination initiation',
      th: 'หลังแช่เมล็ด 24 ชม. ก่อนเข้าสู่ระยะเพาะงอก',
    },
    effects: {
      en: 'Achieves ~2× α-amylase activity at 10 mg/L compared to untreated control, accelerating starch saccharification and functional rice malt sweetness.',
      th: 'เพิ่มกิจกรรมเอนไซม์ α-amylase ได้สูงถึง ~2 เท่าที่ 10 mg/L เทียบกับชุดควบคุม ช่วยเร่งการเปลี่ยนแป้งเป็นน้ำตาลในมอลต์ข้าวไทย',
    },
    warningBadge: {
      en: 'Avoid >40 mg/L: Bakanae-like Shoots',
      th: 'เลี่ยง >40 mg/L: ยอดยืดผิดปกติ',
    },
    warningDetail: {
      en: 'High doses (>40 mg/L) trigger spindly, pale shoot hyper-elongation resembling bakanae symptoms and reduce malt extract recovery.',
      th: 'ความเข้มข้นสูงเกิน 40 mg/L ทำให้ต้นอ่อนยืดยาวซีดคล้ายอาการโรคถอดฝักดาบ และลดผลผลิตสารสกัดมอลต์',
    },
    warningSeverity: 'caution',
    highlightStat: {
      en: '2× α-Amylase @ 10 mg/L',
      th: 'α-Amylase เพิ่ม 2× ที่ 10 mg/L',
    },
  },
  {
    id: 'jobs-tears',
    category: 'cereal',
    name: {
      en: "Job's Tears (Luk Dueai)",
      th: 'ลูกเดือย (ข้าวเดือยไทย)',
    },
    scientificName: 'Coix lacryma-jobi',
    cultivarNote: {
      en: 'Loei / Northern Thailand gluten-free cereal',
      th: 'ธัญพืชปลอดกลูเตนของภาคเหนือ/เลย',
    },
    recommendedPpm: {
      en: 'Exploratory trial range: 0.25–2.0 mg/kg (5–40 mg/L)',
      th: 'ช่วงทดลองวิจัย: 0.25–2.0 mg/kg (5–40 mg/L)',
    },
    timing: {
      en: 'Requires dehulled/unpolished whole grain + extended steeping',
      th: 'ต้องใช้เมล็ดกล้องไม่ขัดขาวและแช่น้ำนานกว่าปกติ',
    },
    effects: {
      en: 'Promising Thai gluten-free malting candidate; optimal GA3 permeation kinetics and α-amylase induction curve remain an active Phase 2 research gap.',
      th: 'ธัญพืชทางเลือกปลอดกลูเตนที่มีศักยภาพสูงในการทำมอลต์ แต่จลนพลศาสตร์การซึมผ่านของ GA3 และขนาดยาที่เหมาะสมยังเป็นช่องว่างการวิจัยระยะที่ 2',
    },
    warningBadge: {
      en: 'Phase 2 Gap — Thick Pericarp Barrier',
      th: 'ช่องว่างวิจัยระยะ 2 — เปลือกหุ้มหนา',
    },
    warningDetail: {
      en: 'Unverified dose-response: dense husk/pericarp limits water and GA3 diffusion; polished commercial Job’s tears lacks intact embryo/aleurone.',
      th: 'ยังไม่มีขนาดยาที่รับรองมาตรฐาน เปลือกหุ้มหนาขัดขวางการซึมผ่าน และลูกเดือยขัดขาวทั่วไปมักสูญเสียเอ็มบริโอและชั้นอะลิวโรนแล้ว',
    },
    warningSeverity: 'research-gap',
    highlightStat: {
      en: 'Phase 2 Research Gap',
      th: 'ช่องว่างงานวิจัยระยะที่ 2',
    },
  },
  {
    id: 'sorghum',
    category: 'cereal',
    name: {
      en: 'Sorghum (Khao Fang)',
      th: 'ข้าวฟ่าง',
    },
    scientificName: 'Sorghum bicolor',
    cultivarNote: {
      en: 'Biological unresponsive control cereal',
      th: 'ธัญพืชชุดควบคุมที่ไม่ตอบสนองต่อ GA3',
    },
    recommendedPpm: {
      en: '0–40 mg/L (Unresponsive Control Reference)',
      th: '0–40 mg/L (ชุดควบคุมเปรียบเทียบที่ไม่ตอบสนอง)',
    },
    timing: {
      en: 'Malting bioassay comparison alongside barley/rice',
      th: 'ใช้เปรียบเทียบควบคู่ในชุดทดลองข้าวบาร์เลย์/ข้าวไทย',
    },
    effects: {
      en: 'Shows negligible or absent α-amylase boost from exogenous GA3 due to distinct endogenous aleurone signaling and inherently low β-amylase reserves.',
      th: 'แทบไม่แสดงการเพิ่มขึ้นของ α-amylase จากการพ่น GA3 ภายนอก เนื่องจากสรีรวิทยาชั้นอะลิวโรนที่แตกต่างและมี β-amylase ต่ำมากโดยธรรมชาติ',
    },
    warningBadge: {
      en: 'Unresponsive Control — No GA3 Boost',
      th: 'ชุดควบคุมไม่ตอบสนอง — ไม่เพิ่มเอนไซม์',
    },
    warningDetail: {
      en: 'Valuable negative biological benchmark for judges: proves GA3-driven α-amylase induction is receptor/pathway-specific rather than a nonspecific chemical artifact.',
      th: 'ใช้เป็นชุดควบคุมเชิงลบทางชีวภาพได้ดีเยี่ยม เพื่อพิสูจน์ว่าผลของ GA3 จำเพาะต่อวิถีตัวรับสัญญาณ ไม่ใช่ผลข้างเคียงทางเคมีทั่วไป',
    },
    warningSeverity: 'control',
    highlightStat: {
      en: 'Unresponsive Control',
      th: 'ชุดควบคุมไม่ตอบสนอง',
    },
  },

  // === CASH CROPS ===
  {
    id: 'table-grapes',
    category: 'cash',
    name: {
      en: 'Table Grapes',
      th: 'องุ่นรับประทานผลสด',
    },
    scientificName: 'Vitis vinifera',
    cultivarNote: {
      en: 'Seedless cultivars (e.g., Beauty Seedless, Shine Muscat)',
      th: 'พันธุ์ไร้เมล็ด (เช่น บิวตี้ซีดเลส, ไชน์มัสแคต)',
    },
    recommendedPpm: {
      en: '10–40 ppm (cluster elongation & berry sizing)',
      th: '10–40 ppm (ยืดช่อดอกและขยายขนาดผล)',
    },
    timing: {
      en: 'Pre-bloom (10–15 ppm) & fruit-set / shatter (25–40 ppm)',
      th: 'ก่อนดอกบาน (10–15 ppm) และระยะติดผล (25–40 ppm)',
    },
    effects: {
      en: 'Elongates flower rachis for looser clusters (reducing fungal bunch rot) and enlarges seedless berries significantly.',
      th: 'ช่วยยืดก้านช่อให้ผลไม่เบียดแน่น ลดโรคผลเน่า และขยายขนาดผลองุ่นไร้เมล็ดให้โตขึ้นอย่างชัดเจน',
    },
    warningBadge: {
      en: 'Overdose: Berry Shatter & Woody Stems',
      th: 'ใช้เกินขนาด: ผลร่วงและก้านแข็งเปราะ',
    },
    warningDetail: {
      en: 'Excess ppm or spraying seeded cultivars during full bloom causes severe berry drop (shatter), thick woody pedicels, and reduced bud fertility next season.',
      th: 'ความเข้มข้นสูงเกินไปหรือพ่นในพันธุ์มีเมล็ดช่วงดอกบานเต็มที่ จะทำให้ผลร่วง ก้านแข็งเปราะ และลดการออกดอกในฤดูถัดไป',
    },
    warningSeverity: 'caution',
  },
  {
    id: 'highland-strawberries',
    category: 'cash',
    name: {
      en: 'Highland Strawberries',
      th: 'สตรอว์เบอร์รีบนพื้นที่สูง',
    },
    scientificName: 'Fragaria × ananassa',
    cultivarNote: {
      en: 'Northern Thailand Royal Project (Phrachao-80)',
      th: 'พันธุ์พระราชทาน 80 (โครงการหลวงภาคเหนือ)',
    },
    recommendedPpm: {
      en: '10–50 ppm (Nursery / vegetative stage ONLY)',
      th: '10–50 ppm (ระยะแปลงเพาะไหล/ต้นกล้าเท่านั้น)',
    },
    timing: {
      en: 'Pre-floral runner propagation or chilling dormancy break',
      th: 'ระยะขยายพันธุ์ไหลหรือกระตุ้นการพักตัวก่อนออกดอกเท่านั้น',
    },
    effects: {
      en: 'Substitutes partial chilling requirement, promotes petiole elongation, and accelerates vegetative runner production in nursery beds.',
      th: 'ช่วยทดแทนความต้องการอากาศหนาวบางส่วน ยืดก้านใบ และเร่งการแตกไหลขยายพันธุ์ในแปลงเพาะกล้า',
    },
    warningBadge: {
      en: 'DO NOT SPRAY FRUITING PLANTS',
      th: 'ห้ามพ่นในระยะติดผลโดยเด็ดขาด',
    },
    warningDetail: {
      en: 'Spraying flowering or fruiting strawberries causes elongated malformed berries, soft/watery flesh, poor shelf life, and dropped sugar (°Brix).',
      th: 'การพ่นช่วงออกดอกหรือติดผลจะทำให้ผลบิดเบี้ยวยาวผิดรูป เนื้อผลนิ่มเละ เก็บรักษาได้สั้น และลดความหวาน (°Brix)',
    },
    warningSeverity: 'critical',
  },
  {
    id: 'mango',
    category: 'cash',
    name: {
      en: 'Thai Mango (Nam Dok Mai)',
      th: 'มะม่วง (น้ำดอกไม้ / นอกฤดู)',
    },
    scientificName: 'Mangifera indica',
    cultivarNote: {
      en: 'Commercial off-season orchard systems',
      th: 'ระบบการผลิตมะม่วงนอกฤดูเชิงพาณิชย์',
    },
    recommendedPpm: {
      en: '20–50 ppm (post-set fruit retention only)',
      th: '20–50 ppm (เฉพาะระยะหลังติดผล/ก่อนเก็บเกี่ยว)',
    },
    timing: {
      en: 'Pea-size fruit set or pre-color break — NEVER before flowering',
      th: 'ระยะผลขนาดเมล็ดถั่วหรือก่อนเปลี่ยนสี — ห้ามพ่นก่อนออกดอก',
    },
    effects: {
      en: 'Improves fruitlet retention and delays peel chlorophyll breakdown when strictly timed after fruit set.',
      th: 'ช่วยลดการหลุดร่วงของผลอ่อนและชะลอการสุกแก่ของเปลือกเมื่อพ่นอย่างถูกระยะหลังติดผลแล้ว',
    },
    warningBadge: {
      en: 'DIRECT ANTAGONISM WITH PACLOBUTRAZOL (PBZ)',
      th: 'ต้านฤทธิ์แพคโคลบิวทราโซล (PBZ) โดยตรง',
    },
    warningDetail: {
      en: 'Paclobutrazol (PBZ) induces off-season mango flowering by blocking ent-kaurene oxidase in GA biosynthesis. Applying GA3 directly cancels PBZ, forcing vegetative leaf flushing instead of flowers!',
      th: 'สารแพคโคลบิวทราโซล (PBZ) ออกฤทธิ์ยับยั้งการสังเคราะห์ GA เพื่อให้มะม่วงออกดอกนอกฤดู การพ่น GA3 จะหักล้างฤทธิ์ PBZ ทันที ทำให้ต้นแตกใบอ่อนแทนการออกดอก!',
    },
    warningSeverity: 'critical',
  },
  {
    id: 'longan',
    category: 'cash',
    name: {
      en: 'Longan (E-Dor)',
      th: 'ลำไย (พันธุ์อีดอ)',
    },
    scientificName: 'Dimocarpus longan',
    cultivarNote: {
      en: 'Chiang Mai / Lamphun economic fruit',
      th: 'ไม้ผลเศรษฐกิจหลักเชียงใหม่-ลำพูน',
    },
    recommendedPpm: {
      en: '10–25 ppm',
      th: '10–25 ppm',
    },
    timing: {
      en: 'Young fruit stage (2–4 weeks post-fruit set)',
      th: 'ระยะผลอ่อน (2–4 สัปดาห์หลังติดผล)',
    },
    effects: {
      en: 'Reduces physiological fruit drop and enhances pericarp elasticity to mitigate skin cracking during rapid aril expansion.',
      th: 'ช่วยลดการร่วงของผลอ่อนและเพิ่มความยืดหยุ่นของเปลือก ลดอาการผลแตกช่วงเนื้อผลขยายตัวเร็ว',
    },
    warningBadge: {
      en: 'Avoid During KClO₃ Flower Induction',
      th: 'ห้ามพ่นช่วงราดสาร KClO₃ กระตุ้นดอก',
    },
    warningDetail: {
      en: 'Exogenous GA3 antagonizes potassium chlorate (KClO₃) floral initiation, causing mixed leafy panicles or vegetative flush.',
      th: 'GA3 จะต้านการชักนำดอกด้วยโพแทสเซียมคลอเรต (KClO₃) ทำให้ช่อดอกปนใบหรือแตกใบอ่อนแทน',
    },
    warningSeverity: 'critical',
  },
  {
    id: 'citrus',
    category: 'cash',
    name: {
      en: 'Thai Citrus (Tangerine / Pomelo)',
      th: 'ส้มเขียวหวาน / ส้มสายน้ำผึ้ง',
    },
    scientificName: 'Citrus reticulata',
    cultivarNote: {
      en: 'Rind quality & harvest window extension',
      th: 'จัดการคุณภาพเปลือกและยืดอายุเก็บเกี่ยว',
    },
    recommendedPpm: {
      en: '10–20 ppm',
      th: '10–20 ppm',
    },
    timing: {
      en: 'Pre-color break (rind senescence delay) or full bloom',
      th: 'ระยะก่อนเปลี่ยนสีผิวผล หรือระยะดอกบานเต็มที่',
    },
    effects: {
      en: 'Maintains firm albedo/flavedo rind, reduces rind puffing (creasing), and extends on-tree storage life.',
      th: 'ชะลอความเสื่อมสภาพของผิวเปลือก ลดอาการผลบวมพอง (Rind puffing) และยืดช่วงเวลาเก็บเกี่ยวบนต้น',
    },
    warningBadge: {
      en: 'Delays Rind Degreening (Re-greening Risk)',
      th: 'ชะลอการเปลี่ยนสีส้ม (เสี่ยงผิวกลับเขียว)',
    },
    warningDetail: {
      en: 'Late application retains chlorophyll in the peel, delaying desirable orange coloration for fresh market grading.',
      th: 'การพ่นช้าเกินไปจะคงคลอโรฟิลล์ไว้ที่ผิว ทำให้ผลเปลี่ยนเป็นสีส้มช้าลง ไม่ได้เกรดตลาดผลสด',
    },
    warningSeverity: 'caution',
  },
  {
    id: 'sugarcane',
    category: 'cash',
    name: {
      en: 'Sugarcane',
      th: 'อ้อยโรงงาน',
    },
    scientificName: 'Saccharum officinarum',
    cultivarNote: {
      en: 'Cool-season stalk elongation management',
      th: 'การจัดการยืดปล้องช่วงอากาศเย็น',
    },
    recommendedPpm: {
      en: '50–100 ppm (early vegetative stage only)',
      th: '50–100 ppm (ระยะย่างปล้องต้นฤดูเท่านั้น)',
    },
    timing: {
      en: 'Early-to-mid vegetative growth (≥4–6 months before harvest)',
      th: 'ระยะเจริญเติบโตทางลำต้น (อย่างน้อย 4–6 เดือนก่อนตัดอ้อย)',
    },
    effects: {
      en: 'Stimulates internode cell elongation and fresh cane tonnage when cool winter temperatures restrict stalk growth.',
      th: 'กระตุ้นการยืดตัวของปล้องและเพิ่มน้ำหนักลำต้นเมื่ออุณหภูมิฤดูหนาวชะลอการเจริญเติบโต',
    },
    warningBadge: {
      en: 'NEVER APPLY PRE-HARVEST (CCS CRASH)',
      th: 'ห้ามพ่นก่อนเก็บเกี่ยว (ค่าความหวาน CCS ตก)',
    },
    warningDetail: {
      en: 'Applying GA3 near maturity mobilizes stored sucrose back into vegetative growth and invert sugars, severely crashing Commercial Cane Sugar (CCS) purity!',
      th: 'การพ่น GA3 ใกล้ช่วงเก็บเกี่ยวจะดึงน้ำตาลซูโครสที่สะสมไว้กลับไปใช้ยืดลำต้น ทำให้ค่าความหวาน CCS และความบริสุทธิ์น้ำอ้อยตกฮวบ!',
    },
    warningSeverity: 'critical',
  },
];

// Barley Half-Seed Bioassay Comparison Dataset
// Linear bioassay detection range: 1 nM (0.35 ng/mL) to 100 nM (34.64 ng/mL)
// Young green coconut water: 13.09 ng/mL (~37.8 nM)
// Commercial malting spray doses: 5,000 - 40,000 ng/mL (5 - 40 mg/L)
export const BIOASSAY_REFERENCES: BioassayReference[] = [
  {
    id: 'linear-min',
    label: {
      en: 'Bioassay Lower Limit (1 nM)',
      th: 'ขีดจำกัดล่างไบโอแอสเซย์ (1 nM)',
    },
    concentrationNgMl: 0.35,
    molarityNm: 1.0,
    category: 'linear-low',
    note: {
      en: 'Minimum linear α-amylase response threshold in embryoless barley half-seeds.',
      th: 'ระดับต่ำสุดของช่วงเชิงเส้นที่เมล็ดข้าวบาร์เลย์ผ่าซีกตอบสนอง',
    },
  },
  {
    id: 'coconut-water',
    label: {
      en: 'Young Green Coconut Water',
      th: 'น้ำมะพร้าวอ่อนธรรมชาติ',
    },
    concentrationNgMl: 13.09,
    molarityNm: 37.8,
    category: 'coconut',
    note: {
      en: 'Natural GA3 (~13.09 ng/mL) falls squarely inside the 0.35–34.64 ng/mL linear assay window!',
      th: 'GA3 ธรรมชาติ (~13.09 ng/mL) อยู่ในช่วงเชิงเส้น 0.35–34.64 ng/mL พอดี เหมาะเป็นตัวอย่างอ้างอิงชีวภาพ',
    },
  },
  {
    id: 'linear-max',
    label: {
      en: 'Bioassay Upper Limit (100 nM)',
      th: 'ขีดจำกัดบนไบโอแอสเซย์ (100 nM)',
    },
    concentrationNgMl: 34.64,
    molarityNm: 100.0,
    category: 'linear-high',
    note: {
      en: 'Upper saturation ceiling of the linear log-dose response curve.',
      th: 'เพดานสูงสุดของช่วงเชิงเส้นก่อนเอนไซม์เข้าสู่จุดอิ่มตัว',
    },
  },
  {
    id: 'spray-t1',
    label: {
      en: 'Malting Spray T1 (5 mg/L)',
      th: 'สเปรย์มอลต์ T1 (5 mg/L)',
    },
    concentrationNgMl: 5000,
    molarityNm: 14435,
    category: 'malting',
    note: {
      en: '382× stronger than coconut water; requires ~500× dilution before half-seed bioassay.',
      th: 'เข้มข้นกว่าน้ำมะพร้าวอ่อน 382 เท่า ต้องเจือจาง ~500 เท่าหากวัดด้วยวิธีผ่าซีกเมล็ด',
    },
  },
  {
    id: 'spray-t2',
    label: {
      en: 'Malting Spray T2 (10 mg/L)',
      th: 'สเปรย์มอลต์ T2 (10 mg/L)',
    },
    concentrationNgMl: 10000,
    molarityNm: 28870,
    category: 'malting',
    note: {
      en: 'Optimal Thai Rice (KDML 105 / Riceberry) 2× α-amylase spray dose (764× coconut water).',
      th: 'ระดับแนะนำสำหรับข้าวไทย (เพิ่ม α-amylase 2 เท่า) เข้มข้นกว่าน้ำมะพร้าวอ่อน 764 เท่า',
    },
  },
  {
    id: 'spray-t4',
    label: {
      en: 'Malting Spray T4 (40 mg/L)',
      th: 'สเปรย์มอลต์ T4 (40 mg/L)',
    },
    concentrationNgMl: 40000,
    molarityNm: 115480,
    category: 'malting',
    note: {
      en: '3,056× stronger than coconut water (1,155× above linear bioassay ceiling).',
      th: 'เข้มข้นกว่าน้ำมะพร้าวอ่อน 3,056 เท่า (สูงกว่าเพดานไบโอแอสเซย์ 1,155 เท่า)',
    },
  },
];

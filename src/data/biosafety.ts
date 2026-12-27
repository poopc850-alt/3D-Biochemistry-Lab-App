import type { ChecklistItem } from '../types/lab';

export const BIOSAFETY_CHECKLIST: ChecklistItem[] = [
  {
    id: 'goggles-h319',
    category: 'ppe',
    codeBadge: 'GHS H319',
    mandatory: true,
    title: {
      en: 'Chemical Splash Goggles (Eye Irritation Protection)',
      th: 'แว่นตานิรภัยกันสารเคมีกระเด็น (ป้องกันระคายเคืองตา H319)',
    },
    detail: {
      en: 'GA3 crystalline powder (H319) and 95% ethanol co-solvent both cause serious eye irritation. Wear indirect-vent splash goggles throughout weighing, stock prep, and spraying.',
      th: 'ผง GA3 บริสุทธิ์ (H319) และเอทานอล 95% ก่อให้เกิดการระคายเคืองดวงตาอย่างรุนแรง ต้องสวมแว่นตานิรภัยตลอดการชั่งสาร เตรียมสารละลาย และพ่นสเปรย์',
    },
  },
  {
    id: 'gloves-coat',
    category: 'ppe',
    codeBadge: 'BSL-1 PPE',
    mandatory: true,
    title: {
      en: 'Nitrile Gloves, Buttoned Lab Coat & Closed-Toe Shoes',
      th: 'ถุงมือไนไตรล์ เสื้อกาวน์ติดกระดุม และรองเท้าหุ้มส้น',
    },
    detail: {
      en: 'Prevents skin exposure to concentrated Stock A (1,000 mg/L) and ethanol solvent, and protects grain samples from salivary α-amylase contamination.',
      th: 'ป้องกันผิวหนังสัมผัสสารละลาย Stock A เข้มข้น และป้องกันการปนเปื้อนเอนไซม์อะไมเลสจากผิวหนัง/น้ำลายลงในตัวอย่างเมล็ด',
    },
  },
  {
    id: 'dust-control',
    category: 'ppe',
    codeBadge: 'WHO Class U',
    mandatory: true,
    title: {
      en: 'Dust-Free Weighing & Particulate Mask (Powder Handling)',
      th: 'ชั่งสารในบริเวณไร้ลมโกรกและสวมหน้ากากกันฝุ่นผง',
    },
    detail: {
      en: 'Although GA3 is WHO Class U (unlikely to present acute hazard; oral LD50 > 5,000 mg/kg), fine powder disperses easily by static/drafts. Turn off fans during weighing.',
      th: 'แม้ GA3 จะจัดอยู่ใน WHO Class U (ความเป็นพิษเฉียบพลันต่ำมาก LD50 > 5,000 mg/kg) แต่ผงละเอียดฟุ้งกระจายง่าย ควรปิดพัดลมและสวมหน้ากากขณะชั่งสาร',
    },
  },
  {
    id: 'ethanol-fire',
    category: 'chemical',
    codeBadge: 'GHS H225',
    mandatory: true,
    title: {
      en: '95% Ethanol Flammability Check & Ignition Clearance',
      th: 'ตรวจสอบความปลอดภัยไฟจากเอทานอล 95% (ห่างแหล่งความร้อน)',
    },
    detail: {
      en: 'Confirm no open flames, spirit lamps, or hot water baths are within 1.5 m while dissolving GA3 in 95% ethanol for Stock A. Store Stock A tightly capped at 4 °C in amber glass.',
      th: 'ตรวจสอบว่าไม่มีเปลวไฟ ตะเกียงแอลกอฮอล์ หรืออ่างน้ำร้อนในรัศมี 1.5 เมตรขณะละลาย GA3 ในเอทานอล 95% และเก็บ Stock A ในขวดสีชาปิดสนิทที่ 4 °C',
    },
  },
  {
    id: 'cold-sterile',
    category: 'chemical',
    codeBadge: 'NO AUTOCLAVE',
    mandatory: true,
    title: {
      en: 'Cold Preparation Only (Do NOT Autoclave GA3 Stock)',
      th: 'เตรียมสารละลายที่อุณหภูมิห้องเท่านั้น (ห้ามนำ GA3 ไปนึ่งฆ่าเชื้อ)',
    },
    detail: {
      en: 'Autoclaving at 114–121 °C destroys >90% of GA3 biological activity via γ-lactone hydrolysis. Prepare fresh working sprays in pH ~5.0–6.0 water and filter-sterilize (0.22 µm) if needed.',
      th: 'การนึ่งความดันไอน้ำที่ 114–121 °C ทำลายฤทธิ์ GA3 มากกว่า 90% ควรเตรียมสเปรย์ใหม่ก่อนใช้ในน้ำ pH 5–6 และกรองผ่านเมมเบรน 0.22 µm หากต้องการปลอดเชื้อ',
    },
  },
  {
    id: 'doa-form16',
    category: 'regulatory',
    codeBadge: 'DOA Type 3',
    mandatory: true,
    title: {
      en: 'DOA Type 3 Educational Exemption — Form Wo./KS./KWK. 16',
      th: 'ข้อยกเว้นวัตถุอันตรายชนิดที่ 3 เพื่อการศึกษา — แบบ วอ./กษ./กวก. 16',
    },
    detail: {
      en: 'Under Thailand’s Hazardous Substance Act B.E. 2535, PGRs are DOA Type 3 substances. School research uses small certified reagent quantities under the Department of Agriculture educational/research exemption (Form Wo./KS./KWK. 16) with COA & SDS on file.',
      th: 'ภายใต้ พ.ร.บ. วัตถุอันตราย พ.ศ. 2535 สารควบคุมการเจริญเติบโตของพืชเป็นวัตถุอันตรายชนิดที่ 3 โครงงานนักเรียนใช้ปริมาณเล็กน้อยเพื่อการวิจัย/การศึกษาภายใต้ข้อยกเว้นกรมวิชาการเกษตร (แบบ วอ./กษ./กวก. 16) พร้อมแนบใบ COA และ SDS ไว้ประจำห้องปฏิบัติการ',
    },
  },
  {
    id: 'phba-exclusion',
    category: 'phba',
    codeBadge: 'YSC / ISEF',
    mandatory: true,
    title: {
      en: 'PHBA Justification Verified: Fusarium fujikuroi Strictly Excluded',
      th: 'ยืนยันเหตุผล PHBA: ไม่ใช้เชื้อรา Fusarium fujikuroi ที่มีชีวิตโดยเด็ดขาด',
    },
    detail: {
      en: 'Purified commercial GA3 (CAS 77-06-5) is used instead of culturing live Fusarium fujikuroi (bakanae rice pathogen). This eliminates BSL-2 PHBA pathogen escape risk and ensures YSC/OBEC & ISEF biosafety compliance.',
      th: 'เลือกใช้ผง GA3 บริสุทธิ์เชิงพาณิชย์ (CAS 77-06-5) แทนการเพาะเลี้ยงเชื้อรา Fusarium fujikuroi (เชื้อก่อโรคถอดฝักดาบในนาข้าว) เพื่อขจัดความเสี่ยงเชื้อโรคพืชระดับ BSL-2 และปฏิบัติตามกฎความปลอดภัย YSC/OBEC และ ISEF อย่างเคร่งครัด',
    },
  },
  {
    id: 'waste-sds',
    category: 'chemical',
    codeBadge: 'SOP / SDS',
    mandatory: false,
    title: {
      en: 'Bench Labeling, SDS Binder & Post-Lab Grain Disposal',
      th: 'ติดฉลากขวดสเปรย์ครบชุด เตรียมแฟ้ม SDS และกำจัดกากเมล็ดอย่างถูกวิธี',
    },
    detail: {
      en: 'Label T0–T4 spray bottles clearly with concentration, 0.08% EtOH match status, and date. Keep printed GHS SDS at the bench/exhibition booth and dispose of spent grain per school organic waste SOP.',
      th: 'ติดฉลากขวด T0–T4 ระบุความเข้มข้น สัดส่วน EtOH 0.08% และวันที่เตรียมให้ชัดเจน จัดเตรียมเอกสาร SDS ไว้ประจำโต๊ะทดลอง/บูธนิทรรศการ และกำจัดเมล็ดหลังการทดลองตามระเบียบห้องแล็บ',
    },
  },
];

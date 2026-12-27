import type { SignalingStep } from '../types/lab';

export const ALEURONE_SIGNALING_STEPS: SignalingStep[] = [
  {
    id: 'ga3-entry',
    stepNumber: 1,
    shortLabel: {
      en: 'GA3 Entry',
      th: 'GA3 เข้าสู่เซลล์',
    },
    title: {
      en: 'GA3 Diffusion into Aleurone Cells',
      th: 'การแพร่ของ GA3 เข้าสู่ชั้นเซลล์อะลิวโรน',
    },
    location: {
      en: 'Apoplast (pH ~5.2) → Cytoplasm (pH ~7.2)',
      th: 'ช่องว่างระหว่างเซลล์ (pH ~5.2) → ไซโทพลาสซึม (pH ~7.2)',
    },
    mechanism: {
      en: 'Endogenous GA3 from the embryo—or exogenous GA3 sprayed onto imbibed grain at cast—acts as a weak acid (pKa 4.1). In the slightly acidic apoplast, protonated neutral GA3 crosses the aleurone plasma membrane and becomes trapped as the carboxylate anion inside the neutral cytoplasm.',
      th: 'GA3 จากเอ็มบริโอหรือที่พ่นเสริมหลังแช่เมล็ดทำหน้าที่เป็นกรดอ่อน (pKa 4.1) ในสภาพผนังเซลล์ที่เป็นกรดอ่อน โมเลกุลที่เป็นกลางจะแพร่ผ่านเยื่อหุ้มเซลล์อะลิวโรนและแตกตัวเป็นประจุลบ (carboxylate anion) สะสมอยู่ภายในไซโทพลาสซึม',
    },
    molecularNote: {
      en: 'Ion-trap accumulation + NPF transporters concentrate bioactive GA3 inside the nucleus.',
      th: 'กลไก Ion-trapping และโปรตีนขนส่ง NPF ช่วยสะสม GA3 ที่ออกฤทธิ์เข้าสู่นิวเคลียส',
    },
    badge: {
      en: 'Signal Input',
      th: 'สัญญาณเริ่มต้น',
    },
  },
  {
    id: 'gid1-binding',
    stepNumber: 2,
    shortLabel: {
      en: 'GID1 Receptor',
      th: 'ตัวรับ GID1',
    },
    title: {
      en: 'GID1 Pocket Binding & N-Terminal Lid Closure',
      th: 'การจับกับโพรงตัวรับ GID1 และการปิดฝา N-Terminal',
    },
    location: {
      en: 'Aleurone Nucleus (PDB: 2ZSH)',
      th: 'นิวเคลียสเซลล์อะลิวโรน (PDB: 2ZSH)',
    },
    mechanism: {
      en: 'Bioactive GA3 docks deep inside the α/β-hydrolase pocket of the soluble nuclear receptor GID1. Its C-7 carboxylate forms salt bridges with conserved arginines, while the C-3 β-OH and γ-lactone hydrogen-bond to close the flexible N-terminal extension ("lid") over the pocket.',
      th: 'GA3 เข้าจับในโพรง α/β-hydrolase ของตัวรับ GID1 ภายในนิวเคลียส หมู่คาร์บอกซิลิก C-7 สร้างพันธะไอออนิกกับกรดอะมิโนอาร์จินีน ส่วนหมู่ C-3 β-OH และวงแหวน γ-lactone ช่วยดึงส่วน N-terminal ปิดลงมาคล้ายฝาครอบโพรง',
    },
    molecularNote: {
      en: 'Lid closure exposes a hydrophobic patch on the top of GID1—transforming it into a molecular glue.',
      th: 'การปิดฝาของ GID1 เผยผิวไม่ชอบน้ำด้านบน ทำให้ตัวรับพร้อมทำหน้าที่เป็นกาวโมเลกุลจับโปรตีนเป้าหมาย',
    },
    badge: {
      en: 'Allosteric Switch',
      th: 'สวิตช์ปรับโครงรูป',
    },
  },
  {
    id: 'sln1-degradation',
    stepNumber: 3,
    shortLabel: {
      en: 'SLN1 (DELLA) Loss',
      th: 'สลาย SLN1 (DELLA)',
    },
    title: {
      en: 'SLN1 (DELLA) Recruitment & 26S Proteasome Degradation',
      th: 'การดึง SLN1 (DELLA) และการย่อยสลายผ่าน 26S Proteasome',
    },
    location: {
      en: 'Nucleus → SCFGID2/SLY1 Ubiquitin Complex',
      th: 'นิวเคลียส → เอนไซม์ SCFGID2/SLY1',
    },
    mechanism: {
      en: 'The closed GID1–GA3 surface binds the DELLA and TVHYNP motifs of nuclear growth repressor SLN1 (barley) / SLR1 (rice). This ternary complex recruits the SCFGID2/SLY1 E3 ubiquitin ligase, tagging SLN1 with polyubiquitin chains for rapid destruction by the 26S proteasome.',
      th: 'พื้นผิวด้านนอกของเชิงซ้อน GID1–GA3 จะจับกับโดเมน DELLA และ TVHYNP ของโปรตีนยับยั้ง SLN1 (ข้าวบาร์เลย์) หรือ SLR1 (ข้าว) แล้วดึงเอนไซม์ E3 ubiquitin ligase (SCFGID2/SLY1) มาติดฉลากโพลียูบิควิตินเพื่อส่งไปย่อยสลายที่ 26S proteasome',
    },
    molecularNote: {
      en: 'GA3 acts by "relief of repression" (double negative): destroying the brake releases gene transcription.',
      th: 'กลไกของ GA3 คือการปลดล็อกตัวยับยั้ง (Relief of repression) เมื่อทำลายตัวเบรก ยีนจึงเริ่มทำงานได้',
    },
    badge: {
      en: 'De-Repression',
      th: 'ปลดล็อกตัวยับยั้ง',
    },
  },
  {
    id: 'gamyb-activation',
    stepNumber: 4,
    shortLabel: {
      en: 'GAMYB Active',
      th: 'กระตุ้น GAMYB',
    },
    title: {
      en: 'GAMYB Transcription Factor Activation',
      th: 'การกระตุ้นแฟกเตอร์ควบคุมการถอดรหัส GAMYB',
    },
    location: {
      en: 'Nuclear DNA — GARE Promoter (TAACAAA)',
      th: 'ดีเอ็นเอในนิวเคลียส — โปรโมเตอร์ GARE (TAACAAA)',
    },
    mechanism: {
      en: 'Once SLN1 is degraded, transcription of the MYB-family activator GAMYB rises sharply. GAMYB protein binds directly to the GA-Responsive Element (GARE, consensus 5′-TAACAAA-3′) within the promoter complex of cereal α-amylase genes (e.g., Amy1 / Amy2).',
      th: 'เมื่อ SLN1 ถูกทำลาย ยีนของโปรตีนกระตุ้นการถอดรหัส GAMYB จะถูกแสดงออกอย่างรวดเร็ว โปรตีน GAMYB จะเข้าจับกับลำดับเบส GARE (5′-TAACAAA-3′) บนโปรโมเตอร์ของยีนเอนไซม์ α-amylase (เช่น Amy1 / Amy2)',
    },
    molecularNote: {
      en: 'ABA antagonizes this step via PKABA1; GA3:ABA ratio governs dormancy vs. malting.',
      th: 'ฮอร์โมน ABA จะต้านขั้นตอนนี้ผ่าน PKABA1 สัดส่วน GA3:ABA จึงกำหนดการพักตัวหรือการงอกของเมล็ด',
    },
    badge: {
      en: 'Gene Switch',
      th: 'สวิตช์ยีนเป้าหมาย',
    },
  },
  {
    id: 'amylase-synthesis',
    stepNumber: 5,
    shortLabel: {
      en: 'α-Amylase Synthesis',
      th: 'สังเคราะห์ α-Amylase',
    },
    title: {
      en: 'De Novo α-Amylase Synthesis & Starch Hydrolysis',
      th: 'การสังเคราะห์ α-Amylase ใหม่และการย่อยแป้งเอนโดสเปิร์ม',
    },
    location: {
      en: 'Rough ER → Golgi → Starchy Endosperm',
      th: 'ร่างแหเอนโดพลาสซึม (RER) → กอลจิ → เอนโดสเปิร์ม',
    },
    mechanism: {
      en: 'Aleurone cells synthesize α-amylase de novo on the rough ER, fold it with structural Ca²⁺ ions (conferring 70 °C thermostability), and secrete it into the starchy endosperm. α-Amylase cleaves internal α-(1→4) glycosidic bonds, liquifying starch into maltose and dextrins.',
      th: 'เซลล์อะลิวโรนสังเคราะห์เอนไซม์ α-amylase ขึ้นใหม่บน RER โดยมีไอออน Ca²⁺ ยึดโครงสร้างให้ทนความร้อน 70 °C แล้วหลั่งออกสู่เอนโดสเปิร์มเพื่อตัดพันธะ α-(1→4) ไกลโคซิดิก ย่อยแป้งเป็นน้ำตาลมอลโทสและเดกซ์ทริน',
    },
    molecularNote: {
      en: 'Unlike native β-amylase (pre-stored, heat-labile), α-amylase is newly synthesized and Ca²⁺-thermostable.',
      th: 'ต่างจาก β-amylase เดิมที่สะสมอยู่แล้วและไม่ทนความร้อน α-amylase ถูกสร้างขึ้นใหม่และเสถียรเมื่อมี Ca²⁺',
    },
    badge: {
      en: 'Malting Output',
      th: 'ผลผลิตมอลต์',
    },
  },
];

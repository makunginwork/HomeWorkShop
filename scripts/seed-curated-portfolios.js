const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('@prisma/client');

// Load .env manually if DATABASE_URL isn't already exported in shell env
function loadEnvFile() {
  if (process.env.DATABASE_URL) return;
  const envPath = path.resolve(__dirname, '..', '.env');
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvFile();

if (!process.env.DATABASE_URL) {
  console.error('❌ Missing DATABASE_URL in environment or .env file.');
  process.exit(1);
}

const prisma = new PrismaClient();

function seq(slug, count) {
  return Array.from({ length: count }, (_, idx) => {
    const num = String(idx + 1).padStart(2, '0');
    return `/uploads/curated/${slug}-${num}.webp`;
  });
}

const CURATED_PORTFOLIOS = [
  // 1. excel-models
  {
    categorySlug: 'excel-models',
    sortOrder: 1,
    title: 'แบบจำลองการวิเคราะห์จุดคุ้มทุน CVP และความอ่อนไหว (Excel + Decision Memo)',
    description:
      'ไฟล์จำลองโครงสร้างต้นทุน Green Daily Shop ด้วย Excel แยกต้นทุนผันแปรและต้นทุนคงที่ คำนวณ Contribution Margin, จุดคุ้มทุน 1,440 ชุด ตารางวิเคราะห์ความอ่อนไหว 4 สถานการณ์ กราฟรายได้-ต้นทุน-กำไร พร้อมบทสรุปผู้บริหาร Decision Memo',
    images: seq('excel-cvp-break-even', 4),
  },
  {
    categorySlug: 'excel-models',
    sortOrder: 2,
    title: 'ระบบสมุดบัญชีอัตโนมัติ งบการเงิน และอัตราส่วนสำคัญครบวงจรใน Excel',
    description:
      'เทมเพลตบัญชีสำเร็จรูป (Thread & Co.) เชื่อมสูตรข้ามชีตตั้งแต่สัดส่วนเงินลงทุน ค่าเสื่อมราคา งบกำไรขาดทุน งบดุลสมดุล (สินทรัพย์รวม 2,548,800 บาท) จนถึง Ratio Analysis (GPM 82.49%, NPM 47.38%, ROA 61.17%, ROE 79.58%)',
    images: seq('excel-automated-accounting-book', 4),
  },
  {
    categorySlug: 'excel-models',
    sortOrder: 3,
    title: 'วิเคราะห์ข้อมูลทดสอบแรงดึงพอลิเมอร์และพล็อตกราฟเปรียบเทียบ (HDPE & PP)',
    description:
      'จัดการชุดข้อมูลดิบ Strain (%) และ Standard Force (MPa) กว่าหลายพันแถว พร้อมกราฟเปรียบเทียบพฤติกรรมเชิงกลระหว่างเม็ดพลาสติก HDPE2.1–HDPE2.3 และ PP2.1–PP2.3 แบบ Multi-series บน Microsoft Excel',
    images: seq('excel-polymer-tensile-charts', 3),
  },

  // 2. accounting
  {
    categorySlug: 'accounting',
    sortOrder: 1,
    title: 'รายงานวิเคราะห์งบการเงินและอัตราส่วนเปรียบเทียบคู่แข่ง: บมจ. อลูคอน (ALUCON)',
    description:
      'วิเคราะห์สภาพคล่อง ประสิทธิภาพการบริหารสินทรัพย์ และอัตราการหมุนเวียนลูกหนี้การค้า ปี 2565–2566 ของ บริษัท อลูคอน จำกัด (มหาชน) เปรียบเทียบกับ บมจ. เอเชีย เมทัล และค่าเฉลี่ยอุตสาหกรรมอย่างเป็นระบบ',
    images: seq('acc-financial-analysis-alucon', 3),
  },
  {
    categorySlug: 'accounting',
    sortOrder: 2,
    title: 'รายงานการจัดทำงบประมาณหลัก (Master Budget) ธุรกิจผลิตเซรามิกครบชุด',
    description:
      'จัดทำงบประมาณการขาย การผลิต วัตถุดิบ ค่าใช้จ่ายการผลิต (FOH Budget) งบประมาณเงินสด ตลอดจนงบกำไรขาดทุนและงบแสดงฐานะการเงินประมาณการล่วงหน้า ครอบคลุมการเชื่อมโยงตัวเลขทุกหมวด',
    images: seq('acc-master-budget-ceramic', 4),
  },
  {
    categorySlug: 'accounting',
    sortOrder: 3,
    title: 'การวิเคราะห์โครงสร้างผลตอบแทน DuPont & Financial Ratios: บมจ. คาราบาวกรุ๊ป',
    description:
      'ประเมินศักยภาพการทำกำไรและผลตอบแทนผู้ถือหุ้น (ROE) ด้วย DuPont Model แยกองค์ประกอบ Net Profit Margin, Asset Turnover และ Equity Multiplier พร้อมตารางเปรียบเทียบอัตราส่วนทางการเงินหลายงวด',
    images: seq('acc-carabao-financial-dupont', 3),
  },

  // 3. business-plan
  {
    categorySlug: 'business-plan',
    sortOrder: 1,
    title: 'แผนธุรกิจและการเงินโครงการ Startup ร้านสตรีทเบอร์เกอร์ (5-Year Financial Plan)',
    description:
      'แผนธุรกิจฉบับสมบูรณ์ครอบคลุมกลยุทธ์การตลาด 4Ps ตารางเงินลงทุนและค่าเสื่อมราคาสินทรัพย์ ประมาณการงบกำไรขาดทุน 5 ปี การวิเคราะห์จุดคุ้มทุน และระยะเวลาคืนทุนสำหรับผู้ประกอบการร้านอาหาร',
    images: seq('biz-burger-financial-startup', 4),
  },
  {
    categorySlug: 'business-plan',
    sortOrder: 2,
    title: 'วิเคราะห์โมเดลธุรกิจเศรษฐกิจหมุนเวียนและนวัตกรรมสิ่งแวดล้อม: กรณีศึกษา Moreloop',
    description:
      'ศึกษากรณีตัวอย่าง Circular Economy แพลตฟอร์มจัดการผ้าส่วนเกินจากโรงงานสิ่งทอด้วยกรอบ Business Model Canvas (BMC) การสร้างคุณค่า ESG และแนวทางลดก๊าซเรือนกระจกในห่วงโซ่อุปทาน',
    images: seq('biz-green-economy-moreloop', 3),
  },
  {
    categorySlug: 'business-plan',
    sortOrder: 3,
    title: 'การศึกษาความเป็นไปได้ ตั้งราคา และจุดคุ้มทุนธุรกิจคีออสกาแฟสด',
    description:
      'เอกสารวางแผนต้นทุนธุรกิจเครื่องดื่ม แยกต้นทุนคงที่ (7,200 บาท) ต้นทุนผันแปร (15 บาท/แก้ว) ต้นทุนผสม กำหนดกลยุทธ์ตั้งราคา 35–40 บาท และคำนวณกำไรส่วนเกินต่อหน่วยเพื่อควบคุมความเสี่ยงก่อนเปิดร้าน',
    images: seq('biz-cafe-kiosk-break-even', 3),
  },

  // 4. spss-research
  {
    categorySlug: 'spss-research',
    sortOrder: 1,
    title: 'งานวิจัยเชิงปริมาณและวิเคราะห์ข้อมูล IBM SPSS (.sav N=404 ชุด) ปัจจัยการซื้อผ่าน TikTok Live',
    description:
      'ชุดข้อมูลวิจัยจริงในไฟล์ IBM SPSS (.sav) 404 ตัวอย่าง 57 ตัวแปร พร้อมการทดสอบ Independent t-test, One-Way ANOVA (p = 0.017), และ Multiple Regression (R² = 0.862, Adjusted R² = 0.860, F = 353.221, VIF Check) ครบทั้งตารางผลลัพธ์และบทแปลผลภาษาวิจัย',
    images: seq('spss-tiktok-live-research', 5),
  },
  {
    categorySlug: 'spss-research',
    sortOrder: 2,
    title: 'การวิเคราะห์ความแปรปรวน One-Way ANOVA, Post-Hoc และ Chi-Square ด้วย SPSS',
    description:
      'ประมวลผลทดสอบสมมติฐานเปรียบเทียบค่าเฉลี่ยหลายกลุ่ม (F-test) การเปรียบเทียบรายคู่ Post-Hoc และความสัมพันธ์ตัวแปรจำแนกกลุ่ม (Chi-Square) พร้อมจัดรูปแบบตารางและเขียนสรุปผลตามมาตรฐานงานวิจัย',
    images: seq('spss-anova-chisquare-lab', 3),
  },
  {
    categorySlug: 'spss-research',
    sortOrder: 3,
    title: 'รายงานการควบคุมคุณภาพเชิงสถิติและสรุปผลเชิงพรรณนา (SQC & Descriptive Statistics)',
    description:
      'วิเคราะห์ข้อมูลเชิงสถิติเพื่อควบคุมคุณภาพกระบวนการ การกระจายตัวของข้อมูล แผนภูมิควบคุม (Control Chart) และการอ่านผลสรุปเชิงสถิติสำหรับรายงานด้านวิศวกรรมและปฏิบัติการ',
    images: seq('spss-statistical-quality-control', 3),
  },

  // 5. reports
  {
    categorySlug: 'reports',
    sortOrder: 1,
    title: 'เอกสารสถาปัตยกรรมระบบและ UI/UX เว็บแอปพลิเคชันจองตั๋วคอนเสิร์ต (Full-Stack Project)',
    description:
      'รายงานเทคนิคระบบจองตั๋วคอนเสิร์ตครบวงจร แสดงสถาปัตยกรรมโครงสร้างฐานข้อมูล หน้าจอค้นหาอีเวนต์ ระบบสมาชิก Login/Register หน้าเลือกโซนและผังที่นั่งแบบ Interactive รวมถึงเวิร์กโฟลว์การทำงานของระบบ',
    images: seq('rep-ticket-booking-system', 5),
  },
  {
    categorySlug: 'reports',
    sortOrder: 2,
    title: 'รายงานวิเคราะห์ธุรกิจและโครงสร้างรายได้ บมจ. อาฟเตอร์ ยู (After You 56-1 One Report)',
    description:
      'สังเคราะห์ข้อมูลจากแบบ 56-1 One Report ของ บริษัท อาฟเตอร์ ยู จำกัด (มหาชน) แสดงตารางโครงสร้างรายได้แยกตามกลุ่มธุรกิจตลอด 3 ปี (2565–2567 ยอดขายรวม 1,577.28 ล้านบาท) และทิศทางการเติบโตขององค์กร',
    images: seq('rep-afteryou-one-report', 3),
  },
  {
    categorySlug: 'reports',
    sortOrder: 3,
    title: 'รายงานวิชาการเรื่องปรากฏการณ์ก๊าซเรือนกระจก แหล่งกำเนิด และค่า GWP ตามเกณฑ์ IPCC AR6',
    description:
      'เรียบเรียงเอกสารวิชาการด้านสิ่งแวดล้อม วิเคราะห์สาเหตุการปล่อยก๊าซเรือนกระจกทั้งจากธรรมชาติและกิจกรรมมนุษย์ ประเภทก๊าซควบคุม 7 ชนิดพร้อมค่าศักยภาพทำให้โลกร้อน (GWP) และระบบการอ้างอิงบรรณานุกรม',
    images: seq('rep-greenhouse-gas-research', 3),
  },

  // 6. presentation
  {
    categorySlug: 'presentation',
    sortOrder: 1,
    title: 'สไลด์นำเสนอแผนธุรกิจและการเงินโครงการ Smart Store (Pitch Deck)',
    description:
      'ออกแบบสไลด์นำเสนอเชิงธุรกิจสำหรับนำเสนอผู้บริหารและนักลงทุน สรุปโมเดลร้านค้าปลีกยุคใหม่ ประมาณการงบการเงิน ตัวเลขสำคัญ และกราฟประกอบที่อ่านง่ายในพริบตา',
    images: seq('pres-smartstore-financial-deck', 4),
  },
  {
    categorySlug: 'presentation',
    sortOrder: 2,
    title: 'งานออกแบบ Canva Pitch Deck แบรนด์ผลิตภัณฑ์สบู่ธรรมชาติ Green & Clean',
    description:
      'สไลด์พรีเซนต์การตลาดและภาพลักษณ์แบรนด์ด้วย Canva คุมโทนสีคลีน-รักษ์โลก จัดวางข้อความคู่ภาพลักษณ์สินค้า กลุ่มเป้าหมาย จุดขาย และกลยุทธ์การสื่อสารตลาดอย่างมืออาชีพ',
    images: seq('pres-green-clean-soap-canva', 4),
  },
  {
    categorySlug: 'presentation',
    sortOrder: 3,
    title: 'สไลด์อินโฟกราฟิกออกแบบระบบ Employee XP & Gamification ในองค์กร',
    description:
      'นำเสนอแนวคิดการเพิ่มความผูกพันพนักงานด้วยระบบคะแนนสะสม (XP), ระดับขั้นและภารกิจรายเดือน จัดเลย์เอาต์สไตล์โมเดิร์นไอคอนประกอบชัดเจน เหมาะสำหรับงาน HR Transformation',
    images: seq('pres-employee-xp-gamification', 4),
  },
  {
    categorySlug: 'presentation',
    sortOrder: 4,
    title: 'สไลด์วิเคราะห์กลยุทธ์การตลาดและความได้เปรียบเชิงแข่งขัน: กรณีศึกษา Café Amazon',
    description:
      'สื่อนำเสนอวิเคราะห์แบรนด์ร้านกาแฟชั้นนำของไทย ครอบคลุมจุดแข็งเครือข่ายสาขา การวางตำแหน่งผลิตภัณฑ์ กลยุทธ์การแข่งขัน และแนวทางสร้างความยั่งยืนให้ธุรกิจค้าปลีกเครื่องดื่ม',
    images: seq('pres-cafe-amazon-strategy', 4),
  },

  // 7. engineering
  {
    categorySlug: 'engineering',
    sortOrder: 1,
    title: 'ปฏิบัติการทดสอบการดัดโค้ง 3 จุด (3-Point Bending) และสถิติ Weibull วัสดุศาสตร์',
    description:
      'รายงานผลปฏิบัติการวิศวกรรมวัสดุ คำนวณค่าความแข็งแรงดัดโค้ง 22 ชิ้นงาน จัดลำดับความน่าจะเป็นความเสียหาย (Probability of Failure) และวิเคราะห์สมการถดถอยเชิงเส้นเพื่อหาค่า Weibull Modulus (m)',
    images: seq('eng-weibull-three-point-bending', 3),
  },
  {
    categorySlug: 'engineering',
    sortOrder: 2,
    title: 'วิเคราะห์หมู่ฟังก์ชันทางเคมีของพอลิเมอร์ด้วยเทคนิค FTIR Spectroscopy',
    description:
      'สรุปขั้นตอนเตรียมชิ้นงานและการวัดสเปกตรัมอินฟราเรด (FTIR) อ่านตำแหน่งพีค Transmittance เทียบช่วงเลขคลื่น (Wavenumber cm⁻¹) เพื่อยืนยันพันธะเคมีและชนิดพอลิเมอร์พร้อมตารางแปลผลครบถ้วน',
    images: seq('eng-ftir-spectroscopy-analysis', 3),
  },
  {
    categorySlug: 'engineering',
    sortOrder: 3,
    title: 'การวิเคราะห์โครงสร้างผลึกด้วยเทคนิค X-Ray Diffraction (XRD) ของสารประกอบ Anatase',
    description:
      'เอกสารปฏิบัติการวิเคราะห์ลักษณะเฉพาะของวัสดุ ด้วยเครื่อง XRD แสดงภาพขั้นตอนเตรียมตัวอย่าง กราฟความเข้มการเลี้ยวเบนเทียบมุม 2θ (พีกหลัก 25.41°) และระบุระนาบผลึก Miller Indices (1 0 1)',
    images: seq('eng-xrd-crystal-diffraction', 2),
  },

  // 8. law
  {
    categorySlug: 'law',
    sortOrder: 1,
    title: 'Mind Mapping พ.ร.บ.การบัญชี 2543, พ.ร.บ.วิชาชีพบัญชี 2547 และธรรมาภิบาลกรณีศึกษา STARK',
    description:
      'อินโฟกราฟิกสรุปกฎหมายบัญชีทั้งรูปแบบ Radiant Mind Map และตาราง 4 เสาหลัก เชื่อมโยงหน้าที่ผู้ทำบัญชี บทลงโทษตามกฎหมาย จรรยาบรรณวิชาชีพ 6 เสาหลัก และบทเรียนจากกรณีศึกษา STARK',
    images: seq('law-accounting-acts-stark', 2),
  },
  {
    categorySlug: 'law',
    sortOrder: 2,
    title: 'Mind Mapping กฎหมายการบัญชี จรรยาบรรณผู้สอบบัญชี และคำพิพากษาศาลฎีกาที่ 1725/2558',
    description:
      'สรุปสาระสำคัญ พ.ร.บ.การบัญชี พ.ร.บ.วิชาชีพบัญชี และข้อบังคับจรรยาบรรณ 2561 พร้อมวิเคราะห์แนวคำพิพากษาศาลฎีกาที่ 1725/2558 ว่าด้วยหลักความเป็นอิสระของผู้สอบบัญชีรับอนุญาต (CPA)',
    images: seq('law-accountant-ethics-court', 2),
  },
  {
    categorySlug: 'law',
    sortOrder: 3,
    title: 'รายงานศึกษารายกรณีบทบาทอำนาจหน้าที่และกฎหมายบริหารราชการส่วนภูมิภาค',
    description:
      'วิเคราะห์โครงสร้างองค์กร อำนาจหน้าที่ตามกฎหมายเฉพาะ และกลไกคณะกรรมการระดับจังหวัด ของหน่วยงานภาครัฐส่วนภูมิภาค ได้แก่ สำนักงานสาธารณสุขจังหวัดเชียงใหม่ และสำนักงานโยธาธิการและผังเมืองจังหวัดเชียงใหม่',
    images: seq('law-thai-public-administration', 3),
  },

  // 9. assignments
  {
    categorySlug: 'assignments',
    sortOrder: 1,
    title: 'แบบฝึกหัดบัญชีบริหาร: เปรียบเทียบงบกำไรขาดทุนวิธีต้นทุนคิดเข้างาน vs ต้นทุนผันแปร',
    description:
      'เฉลยละเอียดเป็นขั้นตอนการคำนวณต้นทุนผลิตต่อหน่วย (1.80 vs 1.30 บาท) จัดทำงบกำไรขาดทุนเปรียบเทียบทั้งสองวิธี (กำไร 1,120 vs ขาดทุน 880 บาท) พร้อมกระทบยอดผลต่างค่าใช้จ่ายคงที่ 2,000 บาทอย่างชัดเจน',
    images: seq('assign-cost-absorption-variable', 3),
  },
  {
    categorySlug: 'assignments',
    sortOrder: 2,
    title: 'ใบงานตรรกศาสตร์ดิจิทัล: ออกแบบวงจร 4-Bit Binary to 7-Segment Decoder (0–F)',
    description:
      'ครบถ้วนทั้งตารางค่าความจริง 16 สถานะ (0–F) พร้อมภาพแสดงผล LED 7 ส่วน ลดรูปสมการบูลีนแบบ Minimized SOP ทั้ง 7 เซกเมนต์ (a–g) และผังวงจรลอจิกเกตระดับพื้นฐาน (AND, OR, NOT, XOR)',
    images: seq('assign-cs121-7segment-decoder', 2),
  },
  {
    categorySlug: 'assignments',
    sortOrder: 3,
    title: 'แบบฝึกหัดออกแบบฐานข้อมูลเชิงสัมพันธ์และ Normalization ระดับ 1NF → 2NF → 3NF',
    description:
      'ตัวอย่างการแตกตารางและระบุ Primary Key / Foreign Key จากข้อมูลดิบสู่รูปแบบบรรทัดฐานที่ 3 (3NF) ครอบคลุมระบบร้านกาแฟ ระบบห้องสมุด ระบบลงทะเบียนเรียน ระบบโรงพยาบาล ระบบโรงแรม และขายสินค้าออนไลน์',
    images: seq('assign-db-normalization-3nf', 3),
  },
  {
    categorySlug: 'assignments',
    sortOrder: 4,
    title: 'ใบงานฐานข้อมูล NoSQL MongoDB: การสืบค้นด้วย Regex และพิกัดภูมิศาสตร์ (2dsphere)',
    description:
      'ตัวอย่างคำสั่ง MongoDB Shell พร้อมภาพหน้าจอผลลัพธ์จริง ครอบคลุมการสืบค้นรูปแบบข้อความ ($regex ^... / ...$), การสร้าง Geospatial Index แบบ 2dsphere, $near และการคำนวณระยะทางด้วย $geoNear Pipeline',
    images: seq('assign-mongodb-regex-geospatial', 3),
  },
];

async function main() {
  const publicDir = path.resolve(__dirname, '..', 'public');

  // 1. Pre-flight check: verify 100% of referenced images exist on disk & zero unreferenced files remain
  const referencedFiles = new Set();
  for (const item of CURATED_PORTFOLIOS) {
    if (!item.images || item.images.length === 0) {
      throw new Error(`Portfolio "${item.title}" has no images.`);
    }
    for (const urlPath of item.images) {
      const diskPath = path.join(publicDir, urlPath.replace(/^\/+/, ''));
      if (!fs.existsSync(diskPath)) {
        throw new Error(`Missing image on disk: ${diskPath}`);
      }
      referencedFiles.add(path.basename(diskPath));
    }
  }

  const curatedDir = path.join(publicDir, 'uploads', 'curated');
  const actualFiles = fs.readdirSync(curatedDir).filter((f) => f.endsWith('.webp'));
  const unreferenced = actualFiles.filter((f) => !referencedFiles.has(f));
  if (unreferenced.length > 0) {
    throw new Error(`Unreferenced WebP files found in public/uploads/curated: ${unreferenced.join(', ')}`);
  }

  console.log(`✓ Verified all ${referencedFiles.size} WebP images exist on disk with 0 orphan files.`);

  // 2. Map category slugs -> category IDs
  const categories = await prisma.category.findMany();
  const catBySlug = new Map(categories.map((c) => [c.slug, c]));
  for (const item of CURATED_PORTFOLIOS) {
    if (!catBySlug.has(item.categorySlug)) {
      throw new Error(`Category slug "${item.categorySlug}" not found in DB.`);
    }
  }

  // 3. Replace existing portfolios with curated showcase works cleanly inside transaction
  await prisma.$transaction(
    async (tx) => {
      const deletedImages = await tx.portfolioImage.deleteMany({});
      const deletedPortfolios = await tx.portfolio.deleteMany({});
      console.log(`Cleared ${deletedPortfolios.count} old portfolios and ${deletedImages.count} old portfolio images.`);

      for (const item of CURATED_PORTFOLIOS) {
        const cat = catBySlug.get(item.categorySlug);
        await tx.portfolio.create({
          data: {
            categoryId: cat.id,
            title: item.title,
            description: item.description,
            imageUrl: item.images[0],
            published: true,
            sortOrder: item.sortOrder,
            images: {
              create: item.images.map((imgUrl, idx) => ({
                imageUrl: imgUrl,
                sortOrder: idx,
              })),
            },
          },
        });
      }
    },
    { maxWait: 10000, timeout: 45000 }
  );

  const finalPortfolios = await prisma.portfolio.count();
  const finalImages = await prisma.portfolioImage.count();
  console.log(`✓ Seeded ${finalPortfolios} curated portfolios with ${finalImages} slides successfully!`);
}

main()
  .catch((err) => {
    console.error('❌ Seed error:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

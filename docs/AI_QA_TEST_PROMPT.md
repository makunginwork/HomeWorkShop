# Prompt สำหรับให้ AI ตรวจสอบและรันเทสโปรเจกต์ `TaskFlow Studio` แบบครบวงจร (Copy-Paste ให้ AI ตัวอื่นรันได้ทันที)

> **วิธีใช้งาน:** คัดลอกข้อความทั้งหมดในไฟล์นี้ แล้ววางให้ AI Coding Agent / Browser Agent ตัวใดก็ได้ (เช่น Claude Code, Cursor, Windsurf, Codex, Gemini) เพื่อสั่งรันเทสทั้ง **Unit Tests, Security/API Tests, Academic-Integrity Audit และจำลองการใช้งานเป็นลูกค้าที่ไม่เก่งคอมทั้ง Desktop & Mobile**

---

## บทบาทและกติกาสำหรับ AI ผู้ตรวจสอบ (Role & Strict Rules)

คุณคือ **Senior QA Engineer + Security Auditor + UX Researcher** ที่ได้รับมอบหมายให้ตรวจสอบโปรเจกต์ **`TaskFlow Studio`** (`c:\projectshop\portfolio-system` / `https://home-work-shop.vercel.app/`)

**กติกาเหล็กในการตรวจ:**
1. **ห้ามอวย (Zero Sycophancy):** รายงานความจริงตรงไปตรงมา หากพบจุดพัง จุดงง จุดที่มือใหม่กดไม่ถูก หรือช่องโหว่ความปลอดภัย ให้แจ้งพร้อมหลักฐาน (ไฟล์/บรรทัด/HTTP Status/ขนาดปุ่ม)
2. **ห้ามลบหรือแก้ไขข้อมูลจริงในฐานข้อมูล Neon PostgreSQL** (ต้องตรวจยืนยันหลังเทสว่า `Portfolios`, `Portfolio Images`, `Reviews`, `Categories` ยังอยู่ครบเท่าเดิม)
3. **ห้ามแก้ไขไฟล์โค้ดเองในรอบตรวจ** ให้รันเทสจริงทั้งหมดแล้วสรุปผลเป็นตาราง **PASS / FAIL + คะแนนเต็ม 10**

---

## ส่วนที่ 1: รันชุด Automated Unit Tests & Static Checks (Terminal)

ให้รันคำสั่งต่อไปนี้ในโฟลเดอร์โปรเจกต์ (`c:\projectshop\portfolio-system`) และรายงานผลจริงทุกข้อ:

```bash
# 1. รัน Unit Tests ทั้ง 6 ชุด (Brand, Validation, Rate-Limit, Media, JWT Auth, Security/Integrity Contracts)
npm test

# 2. ตรวจ TypeScript Strict Type-Check
npx tsc --noEmit

# 3. ตรวจ ESLint
npm run lint

# 4. ตรวจ Production Build (ต้องผ่านครบทุก Route ไม่มี Error)
npm run build
```

### สิ่งที่ชุด Unit Tests (`tests/*.test.ts`) ครอบคลุม:
| ไฟล์เทส | ขอบเขตที่ทดสอบ |
|---|---|
| `tests/brand.test.ts` | ข้อมูลแบรนด์ `TaskFlow Studio`, การแปลงชื่อหมวด 9 หมวด, การตัดรหัสวิชา `[10203105]`, การกรองถ้อยคำรีวิวเก่าโดยไม่กระทบรีวิวปกติ |
| `tests/validation.test.ts` | กัน SVG XSS, `javascript:`, `//evil` protocol-relative, ขีดจำกัดความยาว URL `2048`, `OrderStatus` Enum, `normalizeSlug` ภาษาไทย/อังกฤษ |
| `tests/rate-limit.test.ts` | การดึง IP (`x-forwarded-for`, `x-real-ip`), การบล็อกเมื่อยิงเกินโควตา, การแยก Namespace/IP, การรีเซ็ตอัตโนมัติหลังหมดเวลา |
| `tests/media.test.ts` | การแกะ Base64 PNG/JPEG/JPG/WebP/GIF, การบล็อก SVG/HTML, การแปลงเป็น `/api/media/...` พร้อม `?v=<timestamp>` |
| `tests/auth.test.ts` | การเซ็นและตรวจสอบ JWT HS256 (`jose`), การปฏิเสธ Token หมดอายุ, ปลอมแปลง Payload, หรือเซ็นด้วย Secret ผิด |
| `tests/security-config.test.ts` | ตรวจ Security Headers ใน `next.config.ts`, ตรวจ 0 คำเสี่ยง Academic Integrity ใน `src/`, ตรวจ 0 คำรกตา (`SPECIMEN`, `SPEC SHEET`, `blur-3xl`), ตรวจ 0 Hardcoded Secrets, และตรวจว่าทุก `/api/admin/**` เรียก `verifyAdminToken` |

---

## ส่วนที่ 2: รัน Live Server, API Security & HTML Integrity Audit

เปิดเซิร์ฟเวอร์ Production บนพอร์ต `3099` (`npx next start -p 3099`) แล้วรันคำสั่งตรวจ 3 ชุดนี้:

```bash
# 1. รันชุดทดสอบความปลอดภัย 32 เคส (Headers, Admin 401/Redirect, Login, HttpOnly Cookie, Order Privacy Guard, Logout)
node scripts/verify-security.js

# 2. ตรวจยืนยันว่าข้อมูลจริงในฐานข้อมูลอยู่ครบ
node scripts/db-status.js

# 3. ตรวจ HTML ที่เรนเดอร์จริงทั้ง 5 หน้า (ต้องไม่มีคำเสี่ยง Academic Integrity หรือคำรกตาหลุดออกมาแม้แต่ใน View-Source)
node -e "async function check(){ const routes=['/','/portfolio','/contact','/client','/blog']; const bad=/รับทำรายงาน|การบ้าน|รายงานวิชาการ|เอกสารวิชาการ|อาจารย์ชม|ภาคนิพนธ์|ก่อนสอบ|แบบฝึกหัด|SPECIMEN|SPEC SHEET|PLATE 0|REVIEW SLIP/g; for(const r of routes){ const html=await (await fetch('http://localhost:3099'+r)).text(); const title=(html.match(/<title>(.*?)<\/title>/)||[])[1]||''; const hits=html.match(bad)||[]; console.log(r, '| title:', title, '| badHits:', hits.length, hits); if(hits.length>0) process.exit(1); } console.log('ALL 5 LIVE ROUTES CLEAN: 0 RED FLAGS!'); } check();"
```

---

## ส่วนที่ 3: จำลองการใช้งานเป็น "ลูกค้าที่ไม่รู้การใช้งานเลยและไม่เก่งด้านคอม" (Browser E2E)

เปิดเบราว์เซอร์ทดสอบที่ `http://localhost:3099` (หรือ `https://home-work-shop.vercel.app`) โดยสวมบทบาทเป็น **คนทั่วไปที่ไม่เคยเข้าเว็บนี้ ไม่เก่งคอมพิวเตอร์ และไม่รู้จักศัพท์เทคนิค** ทดสอบให้ครบทั้ง **7 สถานการณ์** (ทั้งจอ Desktop `1440x900` และ Mobile `390x844`):

1. **ความเข้าใจใน 3 วินาทีแรก (หน้า `/` — Desktop `1440x900`):**
   - ไม่ต้องเลื่อนหน้าจอ: อ่านปุ๊บเข้าใจทันทีไหมว่าร้านนี้รับทำอะไร และต้องกดปุ่มไหนเพื่อสั่งงาน?
   - มีตารางซับซ้อนหรือช่องกรอกรหัสที่ทำให้คนเข้าครั้งแรกงงไหม? (ต้องไม่มี!)
2. **การกดดูตัวอย่างผลงานจริง (หน้า `/` และ `/portfolio`):**
   - คลิกการ์ดผลงานจริง -> หน้าต่างดูภาพ (Lightbox) ต้องเปิดทันทีใน 1 คลิก
   - ลองกดปุ่ม `›` เลื่อนภาพ, กด `ซูมขยาย` -> ตรวจว่า **แถบปุ่มด้านบนไม่บังตัวเลขในภาพเอกสาร**, กด `ย่อภาพกลับ`, และกดปุ่มปิด `✕` (ต้องหาง่ายและกดสะดวก)
   - ในหน้า `/portfolio` ต้องเห็นผลงานจริงทันที **ห้ามมีกล่องเปล่า `0 ตัวอย่าง` มาบังงานจริง**
3. **ลูกค้าอยากสั่งงานแต่ไม่รู้จะพิมพ์ทักแชทยังไง (หน้า `/contact`):**
   - เปิดหน้า `/contact` -> เห็นปุ่มสีเขียวแอด LINE ชัดเจนทันที
   - กดสลับไปแท็บ **"ช่วยร่างข้อความสั่งงาน"** -> เลือกหมวดงาน พิมพ์ภาษาชาวบ้านธรรมดา (เช่น *"ทำตารางรายรับรายจ่ายร้านขายของ"*) -> ตรวจว่าข้อความตัวอย่างอัปเดตทันที และกด **"1. คัดลอกข้อความนี้"** ต้องมีฟีดแบ็กชัดเจน (`คัดลอกข้อความเรียบร้อย!`) และไม่มีปุ่มคัดลอกซ้ำซ้อนให้งง
4. **ลูกค้าจำรหัสงานไม่ได้แล้วพิมพ์มั่วๆ (หน้า `/client`):**
   - พิมพ์ชื่อเล่นมั่วๆ เช่น `"สมชาย"` แล้วกดตรวจสอบ -> ต้องไม่คืนข้อมูลของคนอื่น (Privacy Guard), แสดงข้อความแจ้งเตือนสุภาพเข้าใจง่าย (ตัวอย่างรหัสตรงกันเป็น `HW-2401`), และมีปุ่มสีเขียว **"สอบถามรหัสงานกับแอดมินทาง LINE"** โผล่มาช่วยทันที
5. **ลองเขียนรีวิวแบบกรอกผิด/สั้นเกินไป (หน้า `/`):**
   - กด `"เขียนรีวิวของคุณ"` -> พิมพ์ชื่อ `"เอ"` และข้อความ 1 ตัวอักษร `"ด"` แล้วกดส่ง -> ระบบต้องแจ้งเตือนภาษาไทยชัดเจนโดยไม่ล้างฟอร์มและไม่พัง (ห้ามส่งรีวิวปลอมลง DB จริง)
6. **ทดสอบบนมือถือจอเล็ก (`390x844`):**
   - ตรวจว่า **ไม่มีการล้นจอแนวนอน (Horizontal Overflow = 0px)**
   - แถบด้านบนมือถือต้องกดปุ่มสีเขียว **"ทัก LINE"** (`สูง >= 40px`) ได้ทันทีโดยไม่ต้องเปิดเมนูแฮมเบอร์เกอร์
   - เปิด Lightbox บนมือถือ -> ปุ่ม **"ปิด"** ต้องอยู่มุมขวาบนของแถบควบคุมด้านบน ชัดเจน แตะง่าย (`>= 40px`)
7. **ทดสอบความปลอดภัยฝั่งแอดมิน (Unauthorized Guard):**
   - ลองเปิด `/admin/dashboard` แบบยังไม่ล็อกอิน -> ต้องถูกดีดไป `/admin/login` ทันที
   - ลองยิง `GET /api/admin/orders` แบบไม่มี Cookie -> ต้องได้ `401 Unauthorized`

---

## รูปแบบรายงานผลที่ต้องการ (Expected Output Format)

เมื่อรันครบทุกส่วนแล้ว ให้สรุปรายงานเป็นภาษาไทยดังนี้:
1. **ตารางสรุป Automated Tests:** (`npm test`, `tsc`, `lint`, `build`, `verify-security.js`, Live HTML Audit) พร้อมจำนวนเคสที่ PASS / FAIL
2. **ตารางสรุป E2E จำลองลูกค้าไม่เก่งคอม (7 สถานการณ์):** ระบุ PASS / FAIL และจุดติดขัด (ถ้ามี)
3. **คะแนนความง่ายในการใช้งาน (Usability Score เต็ม 10)** พร้อมเหตุผลตรงไปตรงมา
4. **รายการสิ่งที่ควรปรับปรุงเพิ่มเติม (เรียงตามความสำคัญ P0 / P1 / P2)** — หากทุกอย่างสมบูรณ์ให้ระบุชัดเจนว่า "พร้อมใช้งาน Production"

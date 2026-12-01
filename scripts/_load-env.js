const fs = require('fs');
const path = require('path');

/**
 * โหลดค่าตัวแปรจากไฟล์ .env ใน root ของโปรเจกต์ (หากยังไม่มีใน process.env)
 * เพื่อใช้งานกับสคริปต์ฝั่ง Node.js โดยไม่ต้องฝัง Secrets ลงในโค้ด
 */
function loadLocalEnv() {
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
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

module.exports = loadLocalEnv;

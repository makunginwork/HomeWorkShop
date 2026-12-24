const { execSync } = require("child_process");
const loadLocalEnv = require("./_load-env");

loadLocalEnv();

console.log("=== PREPARE DATABASE ===");

try {
  console.log("1. Generating Prisma client...");
  execSync("npx prisma generate", {
    stdio: "inherit",
    env: process.env,
  });
} catch (e) {
  console.warn("⚠️ Warning during prisma generate:", e.message);
}

// Never run destructive schema push automatically during `npm run build`.
// Schema sync should only run explicitly when SYNC_DB=1 is set.
if (process.env.SYNC_DB === "1" && process.env.DATABASE_URL) {
  try {
    console.log("2. Syncing schema safely...");
    execSync("npx prisma db push", {
      stdio: "inherit",
      env: process.env,
    });
    console.log("✓ Schema synced successfully.");
  } catch (err) {
    console.warn("⚠️ Warning during explicit db sync:", err.message);
  }
} else {
  console.log("2. Skipping schema push during build (set SYNC_DB=1 to sync explicitly).");
}

console.log("=== DATABASE READY ===");

const { execSync } = require('child_process');
const path = require('path');

function runCommand(command, cwd = process.cwd()) {
  console.log(`\n==================================================`);
  console.log(`🚀 RUNNING: ${command} (in ${cwd})`);
  console.log(`==================================================\n`);
  try {
    execSync(command, { stdio: 'inherit', cwd });
  } catch (error) {
    console.error(`\n❌ COMMAND FAILED: ${command}`);
    process.exit(1);
  }
}

console.log("🏁 STARTING FULL-SYSTEM QA AUDIT...");

// 1. Frontend Typecheck
runCommand("npx tsc --noEmit", path.join(__dirname, "../frontend"));

// 2. Frontend Build
runCommand("npm run build", path.join(__dirname, "../frontend"));

// 3. Backend Build
runCommand("npm run build", path.join(__dirname, "../backend"));

// 4. Backend System Check
runCommand("npx ts-node scripts/full-system-check.ts", path.join(__dirname, "../backend"));

// 5. Playwright E2E Tests
runCommand("npx playwright test", path.resolve(__dirname, ".."));

console.log("\n🎉 ALL SYSTEM CHECKS AND E2E TESTS PASSED SUCCESSFULLY! 🏆\n");

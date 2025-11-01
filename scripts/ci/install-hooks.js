#!/usr/bin/env node

/**
 * Install Git Hooks
 *
 * 安裝 post-push hook 到 .git/hooks/
 *
 * Usage:
 *   node scripts/ci/install-hooks.js
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const hookSource = path.join(__dirname, 'hooks/post-push');
const hookDest = path.join(__dirname, '../../.git/hooks/post-push');

console.log('🔧 Installing git hooks...\n');

try {
  // 檢查 .git 目錄是否存在
  if (!fs.existsSync(path.join(__dirname, '../../.git'))) {
    console.error('❌ .git directory not found. Are you in a git repository?');
    process.exit(1);
  }

  // 確保 .git/hooks 目錄存在
  const hooksDir = path.join(__dirname, '../../.git/hooks');
  if (!fs.existsSync(hooksDir)) {
    fs.mkdirSync(hooksDir, { recursive: true });
  }

  // 複製 hook 並設置執行權限
  fs.copyFileSync(hookSource, hookDest);
  fs.chmodSync(hookDest, '755');

  console.log('✅ Post-push hook installed successfully!');
  console.log(`   Location: ${hookDest}`);
  console.log('');
  console.log('📝 What this does:');
  console.log('   - After each git push, automatically monitors CI/CD progress');
  console.log('   - Shows you where logs will be saved');
  console.log('   - Auto-pulls logs when CI/CD completes');
  console.log('');
  console.log('🧪 Test it:');
  console.log('   1. Make a small change');
  console.log('   2. git add . && git commit -m "test"');
  console.log('   3. git push');
  console.log('   4. Watch the magic happen! 🎉');
  console.log('');

} catch (error) {
  console.error('❌ Error installing hooks:', error.message);
  process.exit(1);
}

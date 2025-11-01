#!/usr/bin/env node

/**
 * Push and Watch
 *
 * Git push 的 wrapper，自動啟動 CI/CD 監控
 *
 * Usage:
 *   npm run push
 *   npm run push -- --force  (傳遞參數給 git push)
 */

import { execSync, spawn } from 'child_process';

// 取得傳入的參數（例如 --force, origin main 等）
const gitArgs = process.argv.slice(2);
const pushCommand = gitArgs.length > 0
  ? `git push ${gitArgs.join(' ')}`
  : 'git push';

console.log('🚀 Pushing to remote...');
console.log(`   Command: ${pushCommand}`);
console.log('');

try {
  // 執行 git push
  execSync(pushCommand, { stdio: 'inherit' });

  console.log('');
  console.log('✅ Push successful!');
  console.log('');

  // 取得當前 commit SHA
  const commitSha = execSync('git rev-parse HEAD', { encoding: 'utf-8' }).trim();
  const shortSha = commitSha.substring(0, 7);

  console.log(`📁 Logs will be collected to: logs/${shortSha}/`);
  console.log('');
  console.log('⏳ Starting CI/CD monitoring...');
  console.log('   (Press Ctrl+C to stop monitoring, CI/CD will continue in background)');
  console.log('');

  // 啟動監控（前台執行，讓用戶可以看到進度）
  const watchProcess = spawn('node', ['scripts/ci/watch-and-pull.js', commitSha], {
    stdio: 'inherit'
  });

  // 處理 Ctrl+C
  process.on('SIGINT', () => {
    console.log('');
    console.log('⚠️  Monitoring stopped (CI/CD continues on GitHub)');
    console.log(`   Check status: npm run ci:status`);
    console.log(`   Resume watching: node scripts/ci/watch-and-pull.js ${commitSha}`);
    process.exit(0);
  });

  watchProcess.on('exit', (code) => {
    process.exit(code);
  });

} catch (error) {
  console.error('');
  console.error('❌ Push failed:', error.message);
  process.exit(1);
}

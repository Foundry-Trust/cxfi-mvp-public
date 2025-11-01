#!/usr/bin/env node

/**
 * Check GitHub Actions Status and Logs
 *
 * 查看最近的 GitHub Actions 執行狀態和 logs
 *
 * Usage:
 *   node scripts/ci/check-github-actions.js             # 查看最近 3 次 runs
 *   node scripts/ci/check-github-actions.js --limit 5   # 查看最近 5 次
 *   node scripts/ci/check-github-actions.js --logs      # 查看最新 run 的失敗 logs
 *   node scripts/ci/check-github-actions.js --run-id <id> --logs  # 查看指定 run 的 logs
 */

import { execSync } from 'child_process';

const args = process.argv.slice(2);
let limit = 3;
let showLogs = false;
let runId = null;

// Parse arguments
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--limit' && args[i + 1]) {
    limit = parseInt(args[i + 1]);
    i++;
  } else if (args[i] === '--logs') {
    showLogs = true;
  } else if (args[i] === '--run-id' && args[i + 1]) {
    runId = args[i + 1];
    i++;
  }
}

console.log('🔍 GitHub Actions Status\n');

try {
  // List recent runs
  if (!showLogs) {
    console.log(`📋 最近 ${limit} 次執行:\n`);
    const output = execSync(`gh run list --limit ${limit}`, {
      encoding: 'utf-8',
      maxBuffer: 10 * 1024 * 1024
    });
    console.log(output);

    // Get the latest run ID if not specified
    const lines = output.trim().split('\n');
    if (lines.length > 0) {
      const latestRun = lines[0];
      const match = latestRun.match(/\t(\d+)\t/);
      if (match) {
        runId = match[1];
        console.log(`\n💡 查看最新 run 的詳細資訊: node scripts/ci/check-github-actions.js --run-id ${runId}`);
        console.log(`💡 查看失敗 logs: node scripts/ci/check-github-actions.js --run-id ${runId} --logs`);
      }
    }
  }

  // Show logs if requested
  if (showLogs && runId) {
    console.log(`\n📄 Run #${runId} 的失敗 Logs:\n`);
    console.log('─'.repeat(80));
    const logs = execSync(`gh run view ${runId} --log-failed`, {
      encoding: 'utf-8',
      maxBuffer: 50 * 1024 * 1024
    });
    console.log(logs);
  } else if (showLogs && !runId) {
    console.log('❌ 請指定 --run-id <id>');
  }

  // Show detailed view if run ID is specified but no logs
  if (runId && !showLogs) {
    console.log(`\n📊 Run #${runId} 詳細資訊:\n`);
    console.log('─'.repeat(80));
    const detail = execSync(`gh run view ${runId}`, {
      encoding: 'utf-8',
      maxBuffer: 10 * 1024 * 1024
    });
    console.log(detail);
  }

} catch (error) {
  console.error('❌ Error:', error.message);
  process.exit(1);
}

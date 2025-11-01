#!/usr/bin/env node

/**
 * Generate Deployment Summary Report
 *
 * Reads deployment.json and e2e-test-results.json
 * Generates a human-readable summary.md
 *
 * Usage:
 *   node scripts/ci/generate-summary.js
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const logsDir = path.join(__dirname, '../../logs/latest');

console.log('📊 Generating deployment summary...');

if (!fs.existsSync(logsDir)) {
  console.error('❌ logs/latest directory not found');
  process.exit(1);
}

// Read deployment info
let deployment = {};
const deploymentPath = path.join(logsDir, 'deployment.json');
if (fs.existsSync(deploymentPath)) {
  deployment = JSON.parse(fs.readFileSync(deploymentPath, 'utf-8'));
} else {
  console.warn('⚠️  deployment.json not found');
}

// Read E2E test results
let testResults = { tests: [], summary: { total: 0, passed: 0, failed: 0, skipped: 0 } };
const testResultsPath = path.join(logsDir, 'e2e-test-results.json');
if (fs.existsSync(testResultsPath)) {
  testResults = JSON.parse(fs.readFileSync(testResultsPath, 'utf-8'));
} else {
  console.warn('⚠️  e2e-test-results.json not found');
}

// Generate summary markdown
const summary = generateSummary(deployment, testResults);

// Write summary
fs.writeFileSync(path.join(logsDir, 'summary.md'), summary);
console.log('✅ Summary generated at logs/latest/summary.md');

function generateSummary(deployment, testResults) {
  const now = new Date().toISOString();
  const commitInfo = deployment.commit || {};

  let md = '# Deployment Summary\n\n';

  // Deployment Info
  md += `**Date**: ${deployment.timestamp || now}\n`;
  md += `**Deployment ID**: ${deployment.id || 'unknown'}\n`;
  md += `**URL**: ${deployment.url || 'unknown'}\n`;

  if (commitInfo.sha) {
    md += `**Commit**: ${commitInfo.sha.substring(0, 7)} - ${commitInfo.message}\n`;
    md += `**Author**: ${commitInfo.author}\n`;
  }

  md += '\n---\n\n';

  // Build Status
  md += '## Build Status\n\n';
  if (deployment.error) {
    md += `❌ Build failed: ${deployment.error}\n\n`;
  } else {
    md += '✅ Build completed successfully\n\n';
  }

  // E2E Test Results
  md += '## E2E Test Results\n\n';

  if (testResults.tests.length === 0) {
    md += '⚠️ No test results available\n\n';
  } else {
    testResults.tests.forEach(test => {
      const emoji = test.status === 'pass' ? '✅' : test.status === 'fail' ? '❌' : '⏭️';
      md += `${emoji} **${test.name}** (${test.duration}ms)\n`;

      if (test.note) {
        md += `   - ${test.note}\n`;
      }

      if (test.error) {
        md += `   - Error: ${test.error}\n`;
      }

      md += '\n';
    });

    // Summary stats
    md += `### Summary\n\n`;
    md += `- Total: ${testResults.summary.total}\n`;
    md += `- ✅ Passed: ${testResults.summary.passed}\n`;
    md += `- ❌ Failed: ${testResults.summary.failed}\n`;
    md += `- ⏭️ Skipped: ${testResults.summary.skipped}\n`;
    md += '\n';
  }

  // Issues Detected
  const failedTests = testResults.tests.filter(t => t.status === 'fail');
  if (failedTests.length > 0 || deployment.error) {
    md += '## Issues Detected\n\n';

    if (deployment.error) {
      md += `- [ ] Build failure: ${deployment.error}\n`;
    }

    failedTests.forEach(test => {
      md += `- [ ] ${test.name}: ${test.error}\n`;
    });

    md += '\n';
  }

  // Next Steps
  md += '## Next Steps\n\n';

  if (testResults.summary.failed > 0) {
    md += '- Investigate failed tests\n';
    md += '- Check runtime logs for errors\n';
    md += '- Fix issues and redeploy\n';
  } else if (testResults.summary.passed > 0) {
    md += '- ✅ All tests passed!\n';
    md += '- Deployment is ready for use\n';
  } else {
    md += '- Run E2E tests to verify deployment\n';
  }

  md += '\n---\n\n';
  md += `*Generated at ${now}*\n`;

  return md;
}

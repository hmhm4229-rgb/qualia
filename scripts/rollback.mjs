#!/usr/bin/env node
/**
 * rollback.mjs
 *
 * .trash/<timestamp>/ から元の場所にファイルを復元
 *
 * Usage:
 *   node scripts/rollback.mjs <timestamp>
 *   node scripts/rollback.mjs 2025-01-15_123456
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const timestamp = process.argv[2];

if (!timestamp) {
  console.error('❌ Error: Timestamp required');
  console.error('Usage: node scripts/rollback.mjs <timestamp>');
  console.error('\nAvailable timestamps:');

  const trashRoot = path.join(ROOT, '.trash');
  if (fs.existsSync(trashRoot)) {
    const entries = fs.readdirSync(trashRoot, { withFileTypes: true });
    entries.filter(e => e.isDirectory()).forEach(e => {
      console.error(`  - ${e.name}`);
    });
  }
  process.exit(1);
}

const TRASH_DIR = path.join(ROOT, '.trash', timestamp);
const ROLLBACK_JSON = path.join(TRASH_DIR, 'rollback.json');

if (!fs.existsSync(TRASH_DIR)) {
  console.error(`❌ Error: Trash directory not found: .trash/${timestamp}`);
  process.exit(1);
}

if (!fs.existsSync(ROLLBACK_JSON)) {
  console.error(`❌ Error: rollback.json not found in .trash/${timestamp}`);
  process.exit(1);
}

console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('🔄 ROLLBACK - Restoring files');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

const rollbackData = JSON.parse(fs.readFileSync(ROLLBACK_JSON, 'utf-8'));

console.log(`📁 From: .trash/${timestamp}`);
console.log(`📅 Date: ${rollbackData.date}\n`);
console.log(`📦 Files to restore: ${rollbackData.movedFiles.length}\n`);

let restored = 0;
let failed = 0;

rollbackData.movedFiles.forEach(({ original, trash }) => {
  const trashPath = path.join(ROOT, trash);
  const originalPath = path.join(ROOT, original);

  if (!fs.existsSync(trashPath)) {
    console.log(`   ✗ ${original} - trash file not found`);
    failed++;
    return;
  }

  // 元の場所のディレクトリを作成
  const originalDir = path.dirname(originalPath);
  if (!fs.existsSync(originalDir)) {
    fs.mkdirSync(originalDir, { recursive: true });
  }

  try {
    fs.renameSync(trashPath, originalPath);
    console.log(`   ✓ ${original}`);
    restored++;
  } catch (err) {
    console.log(`   ✗ ${original} - ${err.message}`);
    failed++;
  }
});

console.log('');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('📊 SUMMARY\n');
console.log(`   Restored: ${restored}`);
console.log(`   Failed:   ${failed}`);
console.log('');

if (restored > 0) {
  console.log(`✅ Successfully restored ${restored} files.\n`);
}

if (failed > 0) {
  console.log(`⚠️  ${failed} files could not be restored. Check manually.\n`);
}

console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

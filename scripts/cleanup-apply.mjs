#!/usr/bin/env node
/**
 * cleanup-apply.mjs
 *
 * 実際にファイルを .trash/<timestamp>/ へ安全退避
 * - TEMP ファイル
 * - 一時ファイル (temp*.txt, *.bak, etc)
 * - 開発API（オプション）
 *
 * Usage:
 *   node scripts/cleanup-apply.mjs [--dev-api]
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

// タイムスタンプ
const timestamp = new Date().toISOString().replace(/[:.]/g, '-').split('T')[0] + '_' +
                  new Date().toTimeString().split(' ')[0].replace(/:/g, '');
const TRASH_DIR = path.join(ROOT, '.trash', timestamp);

// コマンドライン引数
const args = process.argv.slice(2);
const MOVE_DEV_API = args.includes('--dev-api');

console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('🗑️  CLEANUP APPLY - Moving files to .trash/');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
console.log(`📁 Trash directory: .trash/${timestamp}\n`);

// Trash ディレクトリ作成
if (!fs.existsSync(TRASH_DIR)) {
  fs.mkdirSync(TRASH_DIR, { recursive: true });
}

const movedFiles = [];

// ========================================
// 1. TEMP ファイル検出・退避
// ========================================
console.log('📦 1. TEMP FILES\n');

const tempPatterns = [
  /^TEMP_.*\.txt$/,
  /^temp.*\.txt$/,
  /.*\.bak$/,
  /.*\.bak\.\d+$/,
];

function moveToTrash(filePath, category) {
  const relativePath = path.relative(ROOT, filePath);
  const trashPath = path.join(TRASH_DIR, category, path.basename(filePath));

  const trashDir = path.dirname(trashPath);
  if (!fs.existsSync(trashDir)) {
    fs.mkdirSync(trashDir, { recursive: true });
  }

  try {
    fs.renameSync(filePath, trashPath);
    movedFiles.push({ original: relativePath, trash: path.relative(ROOT, trashPath), category });
    console.log(`   ✓ ${relativePath} → .trash/${timestamp}/${category}/`);
    return true;
  } catch (err) {
    console.log(`   ✗ Failed to move ${relativePath}: ${err.message}`);
    return false;
  }
}

function scanRootForTemp() {
  const entries = fs.readdirSync(ROOT, { withFileTypes: true });
  let found = 0;

  for (const entry of entries) {
    if (entry.isFile()) {
      const match = tempPatterns.some(pattern => pattern.test(entry.name));
      if (match) {
        const fullPath = path.join(ROOT, entry.name);
        if (moveToTrash(fullPath, 'temp-files')) {
          found++;
        }
      }
    }
  }

  return found;
}

const tempCount = scanRootForTemp();

if (tempCount === 0) {
  console.log('   ✅ No TEMP files found.\n');
} else {
  console.log(`\n   ✅ Moved ${tempCount} TEMP files.\n`);
}

// ========================================
// 2. Aider バックアップファイル
// ========================================
console.log('📦 2. AIDER BACKUP FILES\n');

const aiderPatterns = [
  /^\.aider\..*\.bak/,
  /^aider\..*\.bak/,
];

function scanRootForAider() {
  const entries = fs.readdirSync(ROOT, { withFileTypes: true });
  let found = 0;

  for (const entry of entries) {
    if (entry.isFile()) {
      const match = aiderPatterns.some(pattern => pattern.test(entry.name));
      if (match) {
        const fullPath = path.join(ROOT, entry.name);
        if (moveToTrash(fullPath, 'aider-backups')) {
          found++;
        }
      }
    }
  }

  return found;
}

const aiderCount = scanRootForAider();

if (aiderCount === 0) {
  console.log('   ✅ No aider backup files found.\n');
} else {
  console.log(`\n   ✅ Moved ${aiderCount} aider backup files.\n`);
}

// ========================================
// 3. 開発API（オプション）
// ========================================
if (MOVE_DEV_API) {
  console.log('📦 3. DEV-ONLY API (--dev-api flag enabled)\n');

  const devApiPath = path.join(ROOT, 'src', 'app', 'api', 'admin', 'answers', 'seed');

  if (fs.existsSync(devApiPath)) {
    // ディレクトリごと移動
    const trashPath = path.join(TRASH_DIR, 'dev-api', 'admin-answers-seed');

    try {
      fs.mkdirSync(path.dirname(trashPath), { recursive: true });
      fs.renameSync(devApiPath, trashPath);
      movedFiles.push({
        original: 'src/app/api/admin/answers/seed',
        trash: `.trash/${timestamp}/dev-api/admin-answers-seed`,
        category: 'dev-api'
      });
      console.log(`   ✓ src/app/api/admin/answers/seed → .trash/${timestamp}/dev-api/\n`);
    } catch (err) {
      console.log(`   ✗ Failed to move dev API: ${err.message}\n`);
    }
  } else {
    console.log('   ✅ Dev API already moved or not found.\n');
  }
} else {
  console.log('📦 3. DEV-ONLY API (skipped - use --dev-api to enable)\n');
}

// ========================================
// 4. サマリーとロールバック手順
// ========================================
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('📊 SUMMARY\n');

console.log(`   Total files moved: ${movedFiles.length}\n`);

if (movedFiles.length > 0) {
  console.log('   Moved files by category:');
  const byCategory = {};
  movedFiles.forEach(({ category }) => {
    byCategory[category] = (byCategory[category] || 0) + 1;
  });
  Object.entries(byCategory).forEach(([cat, count]) => {
    console.log(`      ${cat}: ${count}`);
  });
  console.log('');
}

console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('🔄 ROLLBACK INSTRUCTIONS\n');

if (movedFiles.length > 0) {
  console.log('   To restore files, run:\n');
  console.log(`   node scripts/rollback.mjs ${timestamp}\n`);
  console.log('   Or manually copy from:\n');
  console.log(`   .trash/${timestamp}/ → [original locations]\n`);

  // rollback.json を生成
  const rollbackData = {
    timestamp,
    movedFiles: movedFiles.map(({ original, trash }) => ({ original, trash })),
    date: new Date().toISOString()
  };

  const rollbackPath = path.join(TRASH_DIR, 'rollback.json');
  fs.writeFileSync(rollbackPath, JSON.stringify(rollbackData, null, 2));
  console.log(`   📄 Rollback manifest saved: .trash/${timestamp}/rollback.json\n`);
} else {
  console.log('   ✅ No files were moved - nothing to rollback.\n');
}

console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

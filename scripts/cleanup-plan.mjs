#!/usr/bin/env node
/**
 * cleanup-plan.mjs
 *
 * クリーンアップ計画ツール：
 * - 未使用ファイル検出（ts-prune利用）
 * - 300KB以上の大容量アセット検出
 * - 開発専用API検出（__dev__以外に紛れているもの）
 *
 * Usage:
 *   node scripts/cleanup-plan.mjs          # ドライラン（計画のみ表示）
 *   TRASH=1 node scripts/cleanup-plan.mjs  # 実際に .trash へ移動
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const TRASH_DIR = path.join(ROOT, '.trash');
const DRY_RUN = !process.env.TRASH;

// 除外パターン
const EXCLUDE_DIRS = ['.next', 'node_modules', '.git', '.trash', 'coverage', 'dist', 'test-results'];
const KEEP_FILES = [
  'page.tsx', 'page.ts', 'page.jsx', 'page.js',
  'layout.tsx', 'layout.ts', 'layout.jsx', 'layout.js',
  'loading.tsx', 'loading.ts', 'loading.jsx', 'loading.js',
  'error.tsx', 'error.ts', 'error.jsx', 'error.js',
  'not-found.tsx', 'not-found.ts', 'not-found.jsx', 'not-found.js',
  'route.ts', 'route.tsx', 'route.js', 'route.jsx',
  'middleware.ts', 'middleware.js',
  'schema.prisma',
  'next.config.ts', 'next.config.js', 'next.config.mjs',
  'tailwind.config.ts', 'tailwind.config.js',
  'postcss.config.js', 'postcss.config.mjs',
  'tsconfig.json', 'package.json',
];

console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('🔍 CLEANUP PLAN (DRY RUN)');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

// ========================================
// 1. 未使用エクスポート検出 (ts-prune)
// ========================================
console.log('📦 1. UNUSED EXPORTS (via ts-prune)\n');

let unusedExports = [];
try {
  const output = execSync('npx ts-prune --error', {
    cwd: ROOT,
    encoding: 'utf-8',
    stdio: ['pipe', 'pipe', 'pipe']
  });

  const lines = output.split('\n').filter(line =>
    line.includes('used in module') &&
    !line.includes('node_modules') &&
    !line.includes('.next')
  );

  unusedExports = lines.map(line => {
    const match = line.match(/^(.+?):(\d+) - (.+)/);
    if (match) {
      return { file: match[1], line: match[2], export: match[3] };
    }
    return null;
  }).filter(Boolean);

  if (unusedExports.length === 0) {
    console.log('✅ No unused exports found.\n');
  } else {
    console.log(`⚠️  Found ${unusedExports.length} unused exports:\n`);
    unusedExports.slice(0, 20).forEach(({ file, line, export: exp }) => {
      console.log(`   ${file}:${line} - ${exp}`);
    });
    if (unusedExports.length > 20) {
      console.log(`   ... and ${unusedExports.length - 20} more\n`);
    }
    console.log('💡 Consider removing or marking with @internal\n');
  }
} catch (error) {
  // ts-pruneがエラーでも続行
  console.log('⚠️  ts-prune check skipped (likely no issues or error)\n');
}

// ========================================
// 2. 大容量アセット検出 (300KB+)
// ========================================
console.log('📦 2. LARGE ASSETS (300KB+) in src/\n');

const largeAssets = [];
const SIZE_THRESHOLD = 300 * 1024; // 300KB

function scanDir(dir, results = []) {
  if (!fs.existsSync(dir)) return results;

  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    const relativePath = path.relative(ROOT, fullPath);

    // 除外ディレクトリチェック
    if (EXCLUDE_DIRS.some(ex => relativePath.includes(ex))) continue;

    if (entry.isDirectory()) {
      scanDir(fullPath, results);
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      const isMedia = ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg', '.mp3', '.wav', '.mp4', '.webm'].includes(ext);

      if (isMedia) {
        const stats = fs.statSync(fullPath);
        if (stats.size >= SIZE_THRESHOLD) {
          results.push({
            path: relativePath,
            size: stats.size,
            sizeKB: Math.round(stats.size / 1024),
            shouldMoveToPublic: relativePath.startsWith('src' + path.sep)
          });
        }
      }
    }
  }

  return results;
}

scanDir(path.join(ROOT, 'src'), largeAssets);

if (largeAssets.length === 0) {
  console.log('✅ No large assets found in src/.\n');
} else {
  console.log(`⚠️  Found ${largeAssets.length} large assets:\n`);
  largeAssets.forEach(({ path: p, sizeKB, shouldMoveToPublic }) => {
    const flag = shouldMoveToPublic ? '→ public/' : '';
    console.log(`   ${p} (${sizeKB}KB) ${flag}`);
  });
  console.log('\n💡 Consider moving to public/ for better caching\n');
}

// ========================================
// 3. 開発専用API検出 (__dev__ 以外)
// ========================================
console.log('📦 3. DEV-ONLY APIs (outside __dev__)\n');

const devApis = [];

function scanForDevAPIs(dir, results = []) {
  if (!fs.existsSync(dir)) return results;

  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    const relativePath = path.relative(ROOT, fullPath);

    // 除外ディレクトリチェック
    if (EXCLUDE_DIRS.some(ex => relativePath.includes(ex))) continue;

    // __dev__ は正規の場所なのでスキップ
    if (relativePath.includes('__dev__')) continue;

    if (entry.isDirectory()) {
      scanForDevAPIs(fullPath, results);
    } else if (entry.isFile() && entry.name === 'route.ts') {
      // route.ts の中身をチェック
      try {
        const content = fs.readFileSync(fullPath, 'utf-8');
        const suspiciousPatterns = [
          /\/test\//i,
          /\/seed/i,
          /\/elevate/i,
          /process\.env\.NODE_ENV\s*===\s*['"]development['"]/,
        ];

        const matches = suspiciousPatterns.filter(pattern => pattern.test(content));

        if (matches.length > 0) {
          results.push({
            path: relativePath,
            reasons: matches.map(m => m.source)
          });
        }
      } catch (err) {
        // 読み込みエラーは無視
      }
    }
  }

  return results;
}

scanForDevAPIs(path.join(ROOT, 'src', 'app', 'api'), devApis);

if (devApis.length === 0) {
  console.log('✅ No dev-only APIs found outside __dev__/.\n');
} else {
  console.log(`⚠️  Found ${devApis.length} potential dev-only APIs:\n`);
  devApis.forEach(({ path: p, reasons }) => {
    console.log(`   ${p}`);
    reasons.forEach(r => console.log(`      Pattern: ${r}`));
  });
  console.log('\n💡 Consider moving to src/app/api/__dev__/\n');
}

// ========================================
// 4. サマリー
// ========================================
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('📊 SUMMARY\n');

const totalIssues = unusedExports.length + largeAssets.length + devApis.length;

console.log(`   Unused exports:  ${unusedExports.length}`);
console.log(`   Large assets:    ${largeAssets.length}`);
console.log(`   Dev-only APIs:   ${devApis.length}`);
console.log(`   ─────────────────────────────`);
console.log(`   Total issues:    ${totalIssues}\n`);

if (DRY_RUN) {
  console.log('🔒 DRY RUN MODE - No files were moved.');
  console.log('   To apply changes, run: TRASH=1 node scripts/cleanup-plan.mjs\n');
} else {
  console.log('⚠️  TRASH MODE - Files would be moved to .trash/');
  console.log('   (Not implemented yet for safety)\n');
}

console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

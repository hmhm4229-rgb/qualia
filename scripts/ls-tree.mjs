#!/usr/bin/env node
/**
 * ls-tree.mjs
 *
 * プロジェクトのディレクトリ構造を見やすいツリー形式で表示
 *
 * Usage:
 *   node scripts/ls-tree.mjs [directory]
 *
 * 例:
 *   node scripts/ls-tree.mjs src/app
 *   node scripts/ls-tree.mjs src/components
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

// 除外パターン
const EXCLUDE_DIRS = [
  '.next',
  'node_modules',
  '.git',
  '.trash',
  'coverage',
  'dist',
  'test-results',
  '.vscode',
  '.agent',
  '.claude'
];

const EXCLUDE_FILES = [
  '.DS_Store',
  'Thumbs.db',
  '.gitkeep',
  'desktop.ini'
];

// カラー出力用（シンプル）
const colors = {
  reset: '\x1b[0m',
  dim: '\x1b[2m',
  blue: '\x1b[34m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
};

function colorize(text, color) {
  return `${colors[color] || ''}${text}${colors.reset}`;
}

function getFileIcon(filename) {
  const ext = path.extname(filename).toLowerCase();

  const icons = {
    '.ts': '📘',
    '.tsx': '⚛️ ',
    '.js': '📜',
    '.jsx': '⚛️ ',
    '.json': '📋',
    '.md': '📖',
    '.css': '🎨',
    '.html': '🌐',
    '.png': '🖼️ ',
    '.jpg': '🖼️ ',
    '.jpeg': '🖼️ ',
    '.svg': '🎨',
    '.gif': '🖼️ ',
    '.mp3': '🎵',
    '.mp4': '🎬',
    '.pdf': '📄',
    '.zip': '📦',
  };

  return icons[ext] || '📄';
}

function getDirIcon(dirname) {
  const special = {
    'components': '🧩',
    'pages': '📄',
    'api': '🔌',
    'lib': '📚',
    'utils': '🔧',
    'styles': '🎨',
    'public': '🌍',
    'src': '📂',
    'tests': '🧪',
    '__tests__': '🧪',
    'app': '📱',
  };

  return special[dirname] || '📁';
}

function buildTree(dir, prefix = '', isLast = true, maxDepth = 5, currentDepth = 0) {
  if (currentDepth >= maxDepth) return;

  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch (err) {
    return;
  }

  // フィルタリング & ソート
  entries = entries.filter(entry => {
    if (EXCLUDE_DIRS.includes(entry.name)) return false;
    if (EXCLUDE_FILES.includes(entry.name)) return false;
    return true;
  });

  // ディレクトリを先に、ファイルを後に
  entries.sort((a, b) => {
    if (a.isDirectory() && !b.isDirectory()) return -1;
    if (!a.isDirectory() && b.isDirectory()) return 1;
    return a.name.localeCompare(b.name);
  });

  entries.forEach((entry, index) => {
    const isLastEntry = index === entries.length - 1;
    const fullPath = path.join(dir, entry.name);
    const connector = isLastEntry ? '└─ ' : '├─ ';
    const extension = isLastEntry ? '   ' : '│  ';

    if (entry.isDirectory()) {
      const icon = getDirIcon(entry.name);
      console.log(`${prefix}${connector}${icon} ${colorize(entry.name, 'blue')}/`);
      buildTree(fullPath, prefix + extension, isLastEntry, maxDepth, currentDepth + 1);
    } else {
      const icon = getFileIcon(entry.name);
      const stats = fs.statSync(fullPath);
      const sizeKB = Math.round(stats.size / 1024);
      const sizeStr = sizeKB > 100 ? colorize(` (${sizeKB}KB)`, 'yellow') : colorize(` (${sizeKB}KB)`, 'dim');
      console.log(`${prefix}${connector}${icon} ${entry.name}${sizeStr}`);
    }
  });
}

// メイン処理
const targetDir = process.argv[2] || '.';
const fullPath = path.resolve(ROOT, targetDir);

if (!fs.existsSync(fullPath)) {
  console.error(`❌ Error: Directory not found: ${targetDir}`);
  process.exit(1);
}

const stats = fs.statSync(fullPath);
if (!stats.isDirectory()) {
  console.error(`❌ Error: Not a directory: ${targetDir}`);
  process.exit(1);
}

console.log('');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log(`📁 ${colorize('PROJECT TREE', 'cyan')}: ${path.relative(ROOT, fullPath) || '.'}`);
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('');

const dirName = path.basename(fullPath);
const icon = getDirIcon(dirName);
console.log(`${icon} ${colorize(dirName === '.' ? path.basename(ROOT) : dirName, 'blue')}/`);

buildTree(fullPath, '', true, 5, 0);

console.log('');
console.log(colorize('💡 Tip: Use "node scripts/ls-tree.mjs [directory]" to explore specific folders', 'dim'));
console.log('');

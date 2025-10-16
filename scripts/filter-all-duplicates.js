const fs = require('fs');

const inputFile = 'data/questions.otsu4.add-2025-10-16-o.json';
const outputFile = 'data/questions.otsu4.add-2025-10-16-o-final.json';

const data = JSON.parse(fs.readFileSync(inputFile, 'utf8'));
const originalCount = data.questions.length;

// Remove all known duplicates based on error messages and previous batches
const duplicateIds = [
  'O4-997',  // 乙種取扱者の取扱範囲 (duplicate of O4-947, O4-897, O4-933, etc.)
  'O4-1002', // 運搬中の火災対応 (duplicate of O4-952, O4-777, O4-827, etc.)
  'O4-1013', // 発熱反応 (duplicate of O4-963, O4-988, O4-1038)
  'O4-1027', // 運搬中の火災対応 (duplicate of O4-952, O4-1002)
  'O4-1033', // 乙種取扱者の取扱範囲 (duplicate of O4-947, O4-997, etc.)
  'O4-1038', // 発熱反応 (duplicate of O4-963, O4-988, O4-1013)
  'O4-1040', // 泡消火後の再着火防止 (duplicate of O4-976, O4-1026)
];

data.questions = data.questions.filter(q => !duplicateIds.includes(q.id));

fs.writeFileSync(outputFile, JSON.stringify(data, null, 2), 'utf8');

console.log(`Original: ${originalCount} questions`);
console.log(`Removed duplicates: ${duplicateIds.join(', ')}`);
console.log(`Filtered: ${data.questions.length} questions`);
console.log(`Output: ${outputFile}`);

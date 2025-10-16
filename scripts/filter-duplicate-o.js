const fs = require('fs');

const inputFile = 'data/questions.otsu4.add-2025-10-16-o.json';
const outputFile = 'data/questions.otsu4.add-2025-10-16-o-fixed.json';

const data = JSON.parse(fs.readFileSync(inputFile, 'utf8'));
const originalCount = data.questions.length;

// Remove O4-999 (already excluded) and O4-1027 (duplicate)
data.questions = data.questions.filter(q => q.id !== 'O4-1027');

fs.writeFileSync(outputFile, JSON.stringify(data, null, 2), 'utf8');

console.log(`Original: ${originalCount} questions`);
console.log(`Removed O4-1027 (duplicate of O4-952/O4-1002)`);
console.log(`Filtered: ${data.questions.length} questions`);
console.log(`Output: ${outputFile}`);

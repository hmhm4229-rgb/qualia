const fs = require('fs');

const inputFile = 'data/questions.otsu4.add-2025-10-16-n.json';
const outputFile = 'data/questions.otsu4.add-2025-10-16-n-fixed.json';

const data = JSON.parse(fs.readFileSync(inputFile, 'utf8'));
const originalCount = data.questions.length;

data.questions = data.questions.filter(q => q.id !== 'O4-988');

fs.writeFileSync(outputFile, JSON.stringify(data, null, 2), 'utf8');

console.log(`Original: ${originalCount} questions`);
console.log(`Removed O4-988 (duplicate of O4-963)`);
console.log(`Filtered: ${data.questions.length} questions`);
console.log(`Output: ${outputFile}`);

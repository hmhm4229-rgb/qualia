const fs = require('fs');

try {
  const data = JSON.parse(fs.readFileSync('data/questions.otsu4.add-2025-10-16-r.json', 'utf8'));
  const originalCount = data.questions.length;

  // Remove O4-1122 (references excluded O4-1121)
  data.questions = data.questions.filter(q => q.id !== 'O4-1122');

  fs.writeFileSync('data/questions.otsu4.add-2025-10-16-r-fixed.json', JSON.stringify(data, null, 2));

  console.log(`Original: ${originalCount} questions`);
  console.log(`Removed O4-1122 (references excluded question O4-1121)`);
  console.log(`Final: ${data.questions.length} questions`);
} catch (error) {
  console.error('Error:', error.message);
  process.exit(1);
}

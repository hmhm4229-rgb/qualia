/**
 * Analyze duplicate question IDs
 */

const fs = require('fs');
const path = require('path');

const dataDir = 'data';
const files = fs.readdirSync(dataDir).filter(f => f.startsWith('questions.') && f.endsWith('.json'));

const idToFiles = {};

files.forEach(filename => {
  try {
    const content = fs.readFileSync(path.join(dataDir, filename), 'utf8');
    const data = JSON.parse(content);

    if (!data.questions) return;

    data.questions.forEach((q, idx) => {
      if (!q.id) return;

      if (!idToFiles[q.id]) {
        idToFiles[q.id] = [];
      }

      idToFiles[q.id].push({
        file: filename,
        index: idx,
        subject: q.subject,
        question: q.question ? q.question.substring(0, 50) + '...' : 'N/A'
      });
    });
  } catch(e) {
    console.error(`Error processing ${filename}: ${e.message}`);
  }
});

// Find duplicates
const duplicates = Object.entries(idToFiles)
  .filter(([id, locations]) => locations.length > 1)
  .map(([id, locations]) => ({
    id,
    count: locations.length,
    locations
  }));

console.log(JSON.stringify({
  totalDuplicateIds: duplicates.length,
  affectedFiles: [...new Set(duplicates.flatMap(d => d.locations.map(l => l.file)))],
  sampleDuplicates: duplicates.slice(0, 5)
}, null, 2));

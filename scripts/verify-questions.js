/**
 * Verify all questions in data/ directory
 * Checks: structure, duplicates, missing fields, answer validity
 */

const fs = require('fs');
const path = require('path');

const dataDir = 'data';
const files = fs.readdirSync(dataDir).filter(f => f.startsWith('questions.') && f.endsWith('.json'));

const allQuestions = [];
const errors = [];
const warnings = [];
const idsSeen = new Set();
const duplicateIds = new Set();

// Required fields for each question
const requiredFields = ['id', 'subject', 'question', 'choices', 'answer'];

files.forEach(filename => {
  try {
    const content = fs.readFileSync(path.join(dataDir, filename), 'utf8');
    const data = JSON.parse(content);

    if (!data.questions || !Array.isArray(data.questions)) {
      errors.push(`${filename}: Missing or invalid 'questions' array`);
      return;
    }

    data.questions.forEach((q, index) => {
      const questionRef = `${filename}[${index}] (id: ${q.id || 'MISSING'})`;

      // Check required fields
      requiredFields.forEach(field => {
        if (!q[field]) {
          errors.push(`${questionRef}: Missing required field '${field}'`);
        }
      });

      // Check ID format (should be like O4-001, O4-002, etc.)
      if (q.id) {
        if (idsSeen.has(q.id)) {
          duplicateIds.add(q.id);
          errors.push(`${questionRef}: Duplicate ID '${q.id}'`);
        }
        idsSeen.add(q.id);

        if (!/^O4-\d{3}/.test(q.id)) {
          warnings.push(`${questionRef}: ID format unusual (expected O4-XXX)`);
        }
      }

      // Check choices structure
      if (q.choices) {
        const choiceKeys = Object.keys(q.choices);
        if (choiceKeys.length === 0) {
          errors.push(`${questionRef}: No choices provided`);
        }

        // Check if answer matches a choice
        if (q.answer && !choiceKeys.includes(q.answer)) {
          errors.push(`${questionRef}: Answer '${q.answer}' not in choices [${choiceKeys.join(', ')}]`);
        }

        // Warn if unusual choice count
        if (choiceKeys.length !== 4 && choiceKeys.length > 0) {
          warnings.push(`${questionRef}: Unusual choice count (${choiceKeys.length}, expected 4)`);
        }
      }

      // Check for empty strings
      if (q.question && q.question.trim() === '') {
        errors.push(`${questionRef}: Question text is empty`);
      }

      if (q.subject && q.subject.trim() === '') {
        errors.push(`${questionRef}: Subject is empty`);
      }

      // Check difficulty (should be 1, 2, or 3)
      if (q.difficulty !== undefined && ![1, 2, 3].includes(q.difficulty)) {
        warnings.push(`${questionRef}: Difficulty ${q.difficulty} outside expected range (1-3)`);
      }

      allQuestions.push({
        file: filename,
        index,
        ...q
      });
    });

  } catch (e) {
    errors.push(`${filename}: Failed to parse - ${e.message}`);
  }
});

// Generate report
const report = {
  summary: {
    totalFiles: files.length,
    totalQuestions: allQuestions.length,
    uniqueIds: idsSeen.size,
    duplicateIds: Array.from(duplicateIds),
    errors: errors.length,
    warnings: warnings.length
  },
  subjects: {},
  difficulties: {},
  errors: errors.slice(0, 50), // Limit to first 50 errors
  warnings: warnings.slice(0, 50) // Limit to first 50 warnings
};

// Aggregate by subject
allQuestions.forEach(q => {
  if (q.subject) {
    report.subjects[q.subject] = (report.subjects[q.subject] || 0) + 1;
  }
});

// Aggregate by difficulty
allQuestions.forEach(q => {
  const diff = q.difficulty || 'unknown';
  report.difficulties[diff] = (report.difficulties[diff] || 0) + 1;
});

// Check for ID gaps (O4-001, O4-002, ... should be sequential)
const numericIds = Array.from(idsSeen)
  .filter(id => /^O4-\d{3}/.test(id))
  .map(id => parseInt(id.split('-')[1]))
  .sort((a, b) => a - b);

const gaps = [];
for (let i = 0; i < numericIds.length - 1; i++) {
  const current = numericIds[i];
  const next = numericIds[i + 1];
  if (next - current > 1) {
    gaps.push(`O4-${String(current + 1).padStart(3, '0')} to O4-${String(next - 1).padStart(3, '0')}`);
  }
}

if (gaps.length > 0) {
  report.idGaps = gaps.slice(0, 20); // Limit to first 20 gaps
}

console.log(JSON.stringify(report, null, 2));

// Exit with error code if critical errors found
if (errors.length > 0) {
  process.exit(1);
}

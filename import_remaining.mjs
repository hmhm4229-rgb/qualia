import { spawn } from 'child_process';
import { readdirSync } from 'fs';

const files = readdirSync('data')
  .filter(f => f.startsWith('questions.otsu4.add-2025-10-16') && f.endsWith('.json'))
  .filter(f => !f.includes('backup'))
  .sort();

console.log(`Found ${files.length} question files to import`);

const alreadyRunning = ['c', 'd', 'e', 'f', 'g'];
const toImport = files.filter(f => {
  const letter = f.match(/add-2025-10-16-([a-z]+)\.json/)?.[1];
  return letter && !alreadyRunning.includes(letter);
});

console.log(`Importing ${toImport.length} remaining files...\n`);

let completed = 0;
let errors = 0;

for (const file of toImport) {
  const filePath = `data/${file}`;
  console.log(`[${completed + 1}/${toImport.length}] Importing ${file}...`);

  const proc = spawn('npx', ['tsx', 'scripts/import_questions.ts', filePath, 'otsu4'], {
    stdio: 'pipe'
  });

  let output = '';
  proc.stdout.on('data', (data) => {
    output += data.toString();
  });

  await new Promise((resolve) => {
    proc.on('close', (code) => {
      if (code === 0) {
        const match = output.match(/Imported: (\d+)/);
        const imported = match ? match[1] : '?';
        console.log(`  ✓ Imported ${imported} questions`);
        completed++;
      } else {
        console.log(`  ✗ Error (code ${code})`);
        errors++;
      }
      resolve();
    });
  });
}

console.log(`\n=== Import Summary ===`);
console.log(`Completed: ${completed}`);
console.log(`Errors: ${errors}`);
console.log(`Total files: ${toImport.length}`);

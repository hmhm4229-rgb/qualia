import { spawn } from 'child_process';
import { readdir } from 'fs/promises';

const files = (await readdir('data'))
  .filter(f => f.startsWith('questions.otsu4.add-') && f.endsWith('.json'))
  .sort();

console.log(`Found ${files.length} files to import`);

let totalImported = 0;
let totalUpdated = 0;
let totalErrors = 0;

for (const file of files) {
  console.log(`\nImporting ${file}...`);

  await new Promise((resolve, reject) => {
    const child = spawn('npx', ['tsx', 'scripts/import_questions.ts', `data/${file}`, 'otsu4'], {
      stdio: 'inherit',
      shell: true
    });

    child.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        console.error(`Failed with code ${code}`);
        resolve(); // Continue even if failed
      }
    });
  });
}

console.log('\n='.repeat(60));
console.log('All imports completed!');

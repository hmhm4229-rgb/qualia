import sharp from 'sharp';
import { mkdir } from 'fs/promises';

const sizes = [192, 512];

// Ensure icons directory exists
await mkdir('public/icons', { recursive: true });

for (const s of sizes) {
  await sharp('public/icon.svg')
    .resize(s, s)
    .png()
    .toFile(`public/icons/icon-${s}.png`);
  console.log('wrote', `public/icons/icon-${s}.png`);
}

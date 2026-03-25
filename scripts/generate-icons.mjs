/**
 * Generates PNG extension icons from the SVG source.
 * Requires: npm install --save-dev sharp
 *
 * Usage:
 *   node scripts/generate-icons.mjs
 *
 * Outputs:
 *   public/icons/icon16.png
 *   public/icons/icon32.png
 *   public/icons/icon48.png
 *   public/icons/icon128.png
 */

import { readFileSync, writeFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');

async function generateIcons() {
  let sharp;
  try {
    sharp = (await import('sharp')).default;
  } catch {
    console.error(
      '❌  sharp is not installed. Run: npm install --save-dev sharp\n' +
      '   Then re-run: node scripts/generate-icons.mjs'
    );
    process.exit(1);
  }

  const svgPath = resolve(root, 'public/icons/icon.svg');
  const svgBuffer = readFileSync(svgPath);

  const sizes = [16, 32, 48, 128];

  for (const size of sizes) {
    const outPath = resolve(root, `public/icons/icon${size}.png`);
    await sharp(svgBuffer)
      .resize(size, size)
      .png()
      .toFile(outPath);
    console.log(`✅  Generated ${size}x${size} → public/icons/icon${size}.png`);
  }

  console.log('\n🎉  All icons generated successfully.');
}

generateIcons().catch((err) => {
  console.error('Icon generation failed:', err);
  process.exit(1);
});

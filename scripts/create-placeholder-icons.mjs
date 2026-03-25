/**
 * Generates solid-color PNG icons using only Node.js built-ins.
 * No dependencies required.
 *
 * Each icon is a flat indigo (#4f46e5) square — good enough to load
 * the extension. Replace with proper icons later via generate-icons.mjs.
 */

import { writeFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import zlib from 'zlib';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');

// Indigo brand colour matching the SVG: #4f46e5 = rgb(79, 70, 229)
const R = 79, G = 70, B = 229;

function crc32(buf) {
  let crc = 0xffffffff;
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[i] = c;
  }
  for (const byte of buf) crc = table[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const typeBytes = Buffer.from(type, 'ascii');
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const crcBuf = Buffer.concat([typeBytes, data]);
  const crcVal = Buffer.alloc(4);
  crcVal.writeUInt32BE(crc32(crcBuf));
  return Buffer.concat([len, typeBytes, data, crcVal]);
}

function makePng(size) {
  const PNG_SIG = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  // IHDR: width, height, bit depth=8, colorType=2 (RGB), compression=0, filter=0, interlace=0
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr.writeUInt8(8, 8);  // bit depth
  ihdr.writeUInt8(2, 9);  // RGB
  ihdr.writeUInt8(0, 10);
  ihdr.writeUInt8(0, 11);
  ihdr.writeUInt8(0, 12);

  // Raw image data: each row prefixed with filter byte 0x00
  const rowSize = 1 + size * 3; // 1 filter byte + 3 bytes per pixel
  const raw = Buffer.alloc(size * rowSize);
  for (let y = 0; y < size; y++) {
    const rowStart = y * rowSize;
    raw[rowStart] = 0; // filter type None
    for (let x = 0; x < size; x++) {
      const pixelStart = rowStart + 1 + x * 3;
      raw[pixelStart]     = R;
      raw[pixelStart + 1] = G;
      raw[pixelStart + 2] = B;
    }
  }

  const compressed = zlib.deflateSync(raw);
  const iend = Buffer.alloc(0);

  return Buffer.concat([
    PNG_SIG,
    chunk('IHDR', ihdr),
    chunk('IDAT', compressed),
    chunk('IEND', iend),
  ]);
}

for (const size of [16, 32, 48, 128]) {
  const out = resolve(root, `public/icons/icon${size}.png`);
  writeFileSync(out, makePng(size));
  console.log(`✅  icon${size}.png`);
}

// Also copy to dist/icons so the already-built extension works immediately
import { mkdirSync, copyFileSync, existsSync } from 'fs';
const distIcons = resolve(root, 'dist/icons');
if (existsSync(resolve(root, 'dist'))) {
  mkdirSync(distIcons, { recursive: true });
  for (const size of [16, 32, 48, 128]) {
    copyFileSync(
      resolve(root, `public/icons/icon${size}.png`),
      resolve(root, `dist/icons/icon${size}.png`)
    );
    console.log(`📦  dist/icons/icon${size}.png`);
  }
}

console.log('\nDone. Reload the extension in chrome://extensions');

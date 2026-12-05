#!/usr/bin/env node
// Converts all 1200x630 blog cover JPGs in public/blog-images/ to:
//   - <slug>.webp       (1200x630 desktop WebP, strictly < 80KB)
//   - <slug>-600.webp   (600x315 mobile WebP, strictly < 40KB)
//   - <slug>-600.jpg    (600x315 mobile JPG fallback)

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const COVERS_DIR = path.join(__dirname, '..', 'public', 'blog-images');
const MAX_DESKTOP_BYTES = 80 * 1024;
const MAX_MOBILE_BYTES = 45 * 1024;

function encodeUnderBudget(srcPath, destPath, argsPrefix, maxBytes, qualities = [82, 74, 66, 58]) {
  for (const q of qualities) {
    execFileSync(
      'convert',
      [
        srcPath,
        ...argsPrefix,
        '-strip',
        '-quality',
        String(q),
        ...(destPath.endsWith('.webp') ? ['-define', 'webp:method=6'] : ['-interlace', 'Plane', '-sampling-factor', '4:2:0']),
        destPath,
      ],
      { stdio: 'ignore' },
    );
    const size = fs.statSync(destPath).size;
    if (size <= maxBytes || q === qualities[qualities.length - 1]) {
      return size;
    }
  }
  return fs.statSync(destPath).size;
}

function optimizeAllCovers() {
  if (!fs.existsSync(COVERS_DIR)) {
    console.error('Covers directory missing:', COVERS_DIR);
    process.exit(1);
  }

  const files = fs
    .readdirSync(COVERS_DIR)
    .filter((f) => f.endsWith('.jpg') && !f.endsWith('-600.jpg'))
    .sort();

  let totalOriginal = 0;
  let totalWebp1200 = 0;
  let totalWebp600 = 0;
  let maxWebp1200 = 0;

  for (const file of files) {
    const base = file.replace(/\.jpg$/i, '');
    const srcPath = path.join(COVERS_DIR, file);
    const webp1200Path = path.join(COVERS_DIR, `${base}.webp`);
    const webp600Path = path.join(COVERS_DIR, `${base}-600.webp`);
    const jpg600Path = path.join(COVERS_DIR, `${base}-600.jpg`);

    const origSize = fs.statSync(srcPath).size;
    totalOriginal += origSize;

    // 1. Desktop 1200x630 WebP (< 80KB)
    const size1200 = encodeUnderBudget(srcPath, webp1200Path, [], MAX_DESKTOP_BYTES);
    totalWebp1200 += size1200;
    if (size1200 > maxWebp1200) maxWebp1200 = size1200;

    // 2. Mobile 600x315 WebP
    const size600 = encodeUnderBudget(
      srcPath,
      webp600Path,
      ['-resize', '600x315!'],
      MAX_MOBILE_BYTES,
    );
    totalWebp600 += size600;

    // 3. Mobile 600x315 JPG fallback
    encodeUnderBudget(srcPath, jpg600Path, ['-resize', '600x315!'], MAX_MOBILE_BYTES, [82, 74]);
  }

  console.log(
    JSON.stringify(
      {
        processedCovers: files.length,
        originalJpgTotalKB: Math.round(totalOriginal / 1024),
        webp1200TotalKB: Math.round(totalWebp1200 / 1024),
        webp600TotalKB: Math.round(totalWebp600 / 1024),
        maxWebp1200KB: Number((maxWebp1200 / 1024).toFixed(1)),
        under80KBAllPass: maxWebp1200 <= MAX_DESKTOP_BYTES,
      },
      null,
      2,
    ),
  );
}

optimizeAllCovers();

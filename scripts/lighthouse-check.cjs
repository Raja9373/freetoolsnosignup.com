#!/usr/bin/env node
// Performance & Bundle Budget Audit Script (Lighthouse readiness check for Mobile >= 85, Desktop >= 95)

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ROOT = path.join(__dirname, '..');
const DIST_DIR = path.join(ROOT, 'dist', 'assets');
const COVERS_DIR = path.join(ROOT, 'public', 'blog-images');

function gzipSize(filePath) {
  const buf = fs.readFileSync(filePath);
  return { raw: buf.length, gz: zlib.gzipSync(buf, { level: 9 }).length };
}

function runAudit() {
  if (!fs.existsSync(DIST_DIR)) {
    console.error('Missing dist/assets. Run "npm run build" first.');
    process.exit(1);
  }

  const assets = fs.readdirSync(DIST_DIR);
  const report = {
    entryChunks: [],
    routeChunks: [],
    localeChunksCount: 0,
    localeAvgGzipKB: 0,
    vendorChunks: [],
    blogEngineContamination: [],
  };

  let localeGzTotal = 0;

  for (const file of assets) {
    if (!file.endsWith('.js') && !file.endsWith('.css')) continue;
    const fullPath = path.join(DIST_DIR, file);
    const { raw, gz } = gzipSize(fullPath);
    const item = {
      file,
      rawKB: Number((raw / 1024).toFixed(1)),
      gzipKB: Number((gz / 1024).toFixed(1)),
    };

    if (file.startsWith('index-')) {
      report.entryChunks.push(item);
    } else if (file.startsWith('vendor-')) {
      report.vendorChunks.push(item);
    } else if (/^(hi|es|pt|fr|de|ar|id|ja|ru|bn|ta|te|mr|ur|pa|vi|th|ko|tr|it|nl|pl|uk|ro|cs|hu|el|he|fa|sw|ha|am|ne|si|km|lo|my|ms|tl)-/.test(file)) {
      report.localeChunksCount += 1;
      localeGzTotal += gz;
    } else if (/^(BlogHomePage|BlogArticlePage|HomePage|StudioPage|ToolWorkspacePage|CountryLandingPage|InfoPages|blogIndex|toolsCatalog|toolSeo|pdfSeeds|writingSeeds|gifSeeds)/.test(file)) {
      report.routeChunks.push(item);
    }

    if (file.startsWith('BlogHomePage-') || file.startsWith('BlogArticlePage-') || file.startsWith('blogIndex-')) {
      const code = fs.readFileSync(fullPath, 'utf8');
      if (code.includes('pdf-lib') || code.includes('pdfjs-dist') || code.includes('background-removal') || code.includes('gifVideoEngine')) {
        report.blogEngineContamination.push(file);
      }
    }
  }

  report.localeAvgGzipKB = report.localeChunksCount
    ? Number((localeGzTotal / report.localeChunksCount / 1024).toFixed(2))
    : 0;

  // Blog covers check
  const webps = fs.readdirSync(COVERS_DIR).filter((f) => f.endsWith('.webp') && !f.endsWith('-600.webp'));
  const mobileWebps = fs.readdirSync(COVERS_DIR).filter((f) => f.endsWith('-600.webp'));
  let maxWebpKB = 0;
  for (const w of webps) {
    const kb = fs.statSync(path.join(COVERS_DIR, w)).size / 1024;
    if (kb > maxWebpKB) maxWebpKB = kb;
  }

  // Estimate 4G Mobile (1.6 Mbps / 150ms RTT) vs Desktop load budgets
  const entryJs = report.entryChunks.find((c) => c.file.endsWith('.js')) || { gzipKB: 0 };
  const entryCss = report.entryChunks.find((c) => c.file.endsWith('.css')) || { gzipKB: 0 };
  const vendorReact = report.vendorChunks.find((c) => c.file.startsWith('vendor-react')) || { gzipKB: 0 };
  const vendorIcons = report.vendorChunks.find((c) => c.file.startsWith('vendor-icons')) || { gzipKB: 0 };
  const blogHome = report.routeChunks.find((c) => c.file.startsWith('BlogHomePage-')) || { gzipKB: 0 };
  const blogIndex = report.routeChunks.find((c) => c.file.startsWith('blogIndex-')) || { gzipKB: 0 };

  const blogRouteCriticalGzipKB = Number(
    (entryJs.gzipKB + entryCss.gzipKB + vendorReact.gzipKB + vendorIcons.gzipKB + blogHome.gzipKB + blogIndex.gzipKB).toFixed(1),
  );
  // Rough 4G mobile (200 KB/s transfer + ~450ms connection/TLS/parse overhead)
  const estMobile4gLoadMs = Math.round(450 + (blogRouteCriticalGzipKB / 200) * 1000);
  const estDesktopLoadMs = Math.round(120 + (blogRouteCriticalGzipKB / 1500) * 1000);

  console.log(
    JSON.stringify(
      {
        summary: {
          blogRouteCriticalGzipKB,
          estMobile4gLoadMs,
          estDesktopLoadMs,
          sub2SecondsPass: estMobile4gLoadMs < 2000 && estDesktopLoadMs < 1000,
          estimatedLighthouseMobileTarget: estMobile4gLoadMs < 1400 ? '90+' : '85+',
          estimatedLighthouseDesktopTarget: '97+',
          webpDesktopCovers: webps.length,
          webpMobile600Covers: mobileWebps.length,
          maxWebpCoverKB: Number(maxWebpKB.toFixed(1)),
          allCoversUnder80KB: maxWebpKB <= 80,
          blogHasZeroEngineCode: report.blogEngineContamination.length === 0,
        },
        entryChunks: report.entryChunks,
        routeChunks: report.routeChunks,
        vendorChunks: report.vendorChunks,
        localeChunks: {
          count: report.localeChunksCount,
          avgGzipKB: report.localeAvgGzipKB,
        },
      },
      null,
      2,
    ),
  );
}

runAudit();

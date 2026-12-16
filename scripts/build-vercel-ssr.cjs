const fs = require('fs');
const path = require('path');
const { buildSync } = require('esbuild');

const rootDir = process.cwd();
const apiDir = path.join(rootDir, 'api');
if (!fs.existsSync(apiDir)) {
  fs.mkdirSync(apiDir, { recursive: true });
}

// 1. Pre-bundle src/server/ssrRouteEngine.ts + all locale packs & catalogs into a standalone CJS module
// so Vercel serverless never fails on extensionless TypeScript/ESM imports or dynamic locale chunks.
buildSync({
  entryPoints: [path.join(rootDir, 'src', 'server', 'ssrRouteEngine.ts')],
  bundle: true,
  platform: 'node',
  target: 'node20',
  format: 'cjs',
  outfile: path.join(apiDir, '_ssrEngine.cjs'),
  logLevel: 'info',
});

// 2. Embed the built dist/index.html (fallback index.html) as a CJS module right inside api/
// so Vercel serverless always has the exact Vite-built HTML template without ENOENT risk.
const distHtmlPath = path.join(rootDir, 'dist', 'index.html');
const rootHtmlPath = path.join(rootDir, 'index.html');
const templatePath = fs.existsSync(distHtmlPath) ? distHtmlPath : rootHtmlPath;
const htmlContent = fs.existsSync(templatePath)
  ? fs.readFileSync(templatePath, 'utf-8')
  : '<!DOCTYPE html><html lang="en" dir="ltr"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /><title>freetoolsnosignup.com</title><meta name="description" content="" /><meta property="og:title" content="" /><meta property="og:description" content="" /><meta property="og:url" content="https://www.freetoolsnosignup.com/" /><meta name="twitter:title" content="" /><meta name="twitter:description" content="" /><script id="ftns-jsonld" type="application/ld+json">[]</script></head><body><div id="root"></div></body></html>';

fs.writeFileSync(
  path.join(apiDir, '_indexTemplate.cjs'),
  `module.exports = ${JSON.stringify(htmlContent)};\n`,
  'utf-8',
);

console.log(
  `Built Vercel SSR artifacts: api/_ssrEngine.cjs & api/_indexTemplate.cjs (from ${path.relative(rootDir, templatePath)})`,
);

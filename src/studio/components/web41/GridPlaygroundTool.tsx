import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Grid } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './web41Export';

export const GridPlaygroundTool: React.FC = () => {
  const [columns, setColumns] = useState<number>(3);
  const [rows, setRows] = useState<number>(2);
  const [gap, setGap] = useState<number>(14);
  const [copied, setCopied] = useState<boolean>(false);

  const { cssCode, fullHtml, previewSrcDoc, totalCells } = useMemo(() => {
    const safeCols = Math.max(1, Math.min(6, columns));
    const safeRows = Math.max(1, Math.min(5, rows));
    const cellCount = safeCols * safeRows;

    const css = [
      '.grid-container {',
      '  display: grid;',
      `  grid-template-columns: repeat(${safeCols}, minmax(0, 1fr));`,
      `  grid-template-rows: repeat(${safeRows}, minmax(64px, auto));`,
      `  gap: ${gap}px;`,
      '}',
    ].join('\n');

    const cellsHtml = Array.from({ length: cellCount }, (_, idx) => idx + 1)
      .map((n) => `    <div class="grid-cell">Cell ${n}</div>`)
      .join('\n');

    const doc = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>CSS Grid Playground Demo</title>
<style>
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 12px; width: 100%; height: 100%; background: #F8FAFC; font-family: system-ui, sans-serif; }
  ${css}
  .grid-container { padding: 14px; border-radius: 14px; border: 2px dashed #CBD5E1; background: #FFFFFF; }
  .grid-cell { border-radius: 10px; background: #EEF2FF; border: 1px solid #C7D2FE; color: #312E81; font-weight: 700; font-size: 13px; display: flex; align-items: center; justify-content: center; min-height: 60px; }
</style>
</head>
<body>
  <div class="grid-container">
${cellsHtml}
  </div>
</body>
</html>`;

    return { cssCode: css, fullHtml: doc, previewSrcDoc: doc, totalCells: cellCount };
  }, [columns, rows, gap]);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(cssCode);
    if (ok) setCopied(true);
  };

  const handleDownload = () => {
    downloadTextFile('css-grid-layout.html', fullHtml, 'text/html;charset=utf-8');
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Grid className="w-5 h-5 text-indigo-600" />
            Interactive CSS Grid Playground ({columns} × {rows} = {totalCells} Cells)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Adjust columns (1–6), rows (1–5), and grid gap to preview responsive CSS Grid tracks and copy clean CSS or HTML.
          </p>
        </div>

        <iframe
          title="Live CSS Grid Demo"
          sandbox=""
          srcDoc={previewSrcDoc}
          className="w-full h-64 rounded-2xl border border-slate-200 block"
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
              <label htmlFor="grd-cols">Columns (1–6)</label>
              <span className="font-mono text-indigo-700">{columns}</span>
            </div>
            <input
              id="grd-cols"
              type="range"
              min={1}
              max={6}
              value={columns}
              onChange={(e) => {
                setColumns(Number(e.target.value));
                setCopied(false);
              }}
              className="w-full accent-indigo-600"
            />
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
              <label htmlFor="grd-rows">Rows (1–5)</label>
              <span className="font-mono text-indigo-700">{rows}</span>
            </div>
            <input
              id="grd-rows"
              type="range"
              min={1}
              max={5}
              value={rows}
              onChange={(e) => {
                setRows(Number(e.target.value));
                setCopied(false);
              }}
              className="w-full accent-indigo-600"
            />
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
              <label htmlFor="grd-gap">Grid Gap</label>
              <span className="font-mono text-indigo-700">{gap}px</span>
            </div>
            <input
              id="grd-gap"
              type="range"
              min={0}
              max={40}
              value={gap}
              onChange={(e) => {
                setGap(Number(e.target.value));
                setCopied(false);
              }}
              className="w-full accent-indigo-600"
            />
          </div>
        </div>

        <pre className="whitespace-pre-wrap font-mono text-xs sm:text-sm bg-slate-900 text-emerald-300 rounded-xl p-4">
          {cssCode}
        </pre>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied CSS' : 'Copy CSS'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Download className="w-4 h-4" />
            Download .html
          </button>
        </div>
      </div>
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Layout } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './web41Export';

const DIRECTIONS = ['row', 'row-reverse', 'column', 'column-reverse'] as const;
const JUSTIFY_OPTIONS = [
  'flex-start',
  'center',
  'flex-end',
  'space-between',
  'space-around',
  'space-evenly',
] as const;
const ALIGN_OPTIONS = ['stretch', 'flex-start', 'center', 'flex-end'] as const;
const WRAP_OPTIONS = ['nowrap', 'wrap', 'wrap-reverse'] as const;

export const FlexboxPlaygroundTool: React.FC = () => {
  const [direction, setDirection] = useState<(typeof DIRECTIONS)[number]>('row');
  const [justify, setJustify] = useState<(typeof JUSTIFY_OPTIONS)[number]>('space-between');
  const [align, setAlign] = useState<(typeof ALIGN_OPTIONS)[number]>('center');
  const [wrap, setWrap] = useState<(typeof WRAP_OPTIONS)[number]>('wrap');
  const [gap, setGap] = useState<number>(12);
  const [copied, setCopied] = useState<boolean>(false);

  const { cssCode, fullHtml, previewSrcDoc } = useMemo(() => {
    const css = [
      '.flex-container {',
      '  display: flex;',
      `  flex-direction: ${direction};`,
      `  justify-content: ${justify};`,
      `  align-items: ${align};`,
      `  flex-wrap: ${wrap};`,
      `  gap: ${gap}px;`,
      '}',
    ].join('\n');

    const boxesHtml = [1, 2, 3, 4, 5, 6]
      .map((n) => `    <div class="flex-item">Box ${n}</div>`)
      .join('\n');

    const doc = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>CSS Flexbox Playground Demo</title>
<style>
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 12px; width: 100%; height: 100%; background: #F8FAFC; font-family: system-ui, sans-serif; }
  ${css}
  .flex-container { min-height: 210px; padding: 14px; border-radius: 14px; border: 2px dashed #CBD5E1; background: #FFFFFF; }
  .flex-item { min-width: 74px; min-height: 52px; padding: 10px 14px; border-radius: 10px; background: #4F46E5; color: #FFFFFF; font-weight: 700; font-size: 13px; display: flex; align-items: center; justify-content: center; }
  .flex-item:nth-child(2) { background: #0284C7; min-height: 68px; }
  .flex-item:nth-child(3) { background: #059669; }
  .flex-item:nth-child(4) { background: #D97706; min-height: 64px; }
  .flex-item:nth-child(5) { background: #E11D48; }
  .flex-item:nth-child(6) { background: #7C3AED; }
</style>
</head>
<body>
  <div class="flex-container">
${boxesHtml}
  </div>
</body>
</html>`;

    return { cssCode: css, fullHtml: doc, previewSrcDoc: doc };
  }, [direction, justify, align, wrap, gap]);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(cssCode);
    if (ok) setCopied(true);
  };

  const handleDownload = () => {
    downloadTextFile('flexbox-layout.html', fullHtml, 'text/html;charset=utf-8');
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Layout className="w-5 h-5 text-indigo-600" />
            Interactive CSS Flexbox Playground (6 Live Boxes)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Experiment with flex-direction, justify-content, align-items, flex-wrap, and gap in real time and export ready-to-use CSS or HTML.
          </p>
        </div>

        <iframe
          title="Live CSS Flexbox Demo"
          sandbox=""
          srcDoc={previewSrcDoc}
          className="w-full h-64 rounded-2xl border border-slate-200 block"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          <div>
            <label htmlFor="flx-dir" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              flex-direction
            </label>
            <select
              id="flx-dir"
              value={direction}
              onChange={(e) => {
                setDirection(e.target.value as (typeof DIRECTIONS)[number]);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900"
            >
              {DIRECTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="flx-just" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              justify-content
            </label>
            <select
              id="flx-just"
              value={justify}
              onChange={(e) => {
                setJustify(e.target.value as (typeof JUSTIFY_OPTIONS)[number]);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900"
            >
              {JUSTIFY_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="flx-align" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              align-items
            </label>
            <select
              id="flx-align"
              value={align}
              onChange={(e) => {
                setAlign(e.target.value as (typeof ALIGN_OPTIONS)[number]);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900"
            >
              {ALIGN_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="flx-wrap" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              flex-wrap
            </label>
            <select
              id="flx-wrap"
              value={wrap}
              onChange={(e) => {
                setWrap(e.target.value as (typeof WRAP_OPTIONS)[number]);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900"
            >
              {WRAP_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
            <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
              <label htmlFor="flx-gap">gap</label>
              <span className="font-mono text-indigo-700">{gap}px</span>
            </div>
            <input
              id="flx-gap"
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

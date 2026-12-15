import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, MousePointerClick } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile, escapeHtmlAttr } from './web41Export';

export const CssButtonGeneratorTool: React.FC = () => {
  const [label, setLabel] = useState<string>('Get Started Free');
  const [bgColor, setBgColor] = useState<string>('#4F46E5');
  const [textColor, setTextColor] = useState<string>('#FFFFFF');
  const [padY, setPadY] = useState<number>(12);
  const [padX, setPadX] = useState<number>(28);
  const [radius, setRadius] = useState<number>(12);
  const [withShadow, setWithShadow] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);

  const { htmlSnippet, cssSnippet, fullCode, standaloneHtml, previewSrcDoc } = useMemo(() => {
    const safeLabel = escapeHtmlAttr(label.trim() || 'Click Me');
    const shadowRule = withShadow
      ? '  box-shadow: 0 10px 20px -6px rgba(15, 23, 42, 0.35);'
      : '  box-shadow: none;';

    const css = [
      '.custom-btn {',
      `  background-color: ${bgColor};`,
      `  color: ${textColor};`,
      `  padding: ${padY}px ${padX}px;`,
      `  border-radius: ${radius}px;`,
      '  border: none;',
      '  font-family: system-ui, -apple-system, sans-serif;',
      '  font-size: 16px;',
      '  font-weight: 700;',
      '  cursor: pointer;',
      shadowRule,
      '  transition: transform 0.15s ease, opacity 0.15s ease;',
      '}',
      '.custom-btn:hover {',
      '  opacity: 0.92;',
      '  transform: translateY(-1px);',
      '}',
    ].join('\n');

    const html = `<button type="button" class="custom-btn">${safeLabel}</button>`;
    const combined = `<!-- HTML -->\n${html}\n\n/* CSS */\n${css}`;

    const fullDoc = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>CSS Button Preview</title>
<style>
  html, body { margin: 0; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; background: #F8FAFC; }
${css}
</style>
</head>
<body>
  ${html}
</body>
</html>`;

    return {
      htmlSnippet: html,
      cssSnippet: css,
      fullCode: combined,
      standaloneHtml: fullDoc,
      previewSrcDoc: fullDoc,
    };
  }, [label, bgColor, textColor, padY, padX, radius, withShadow]);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(fullCode);
    if (ok) setCopied(true);
  };

  const handleDownload = () => {
    downloadTextFile('css-button.html', standaloneHtml, 'text/html;charset=utf-8');
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <MousePointerClick className="w-5 h-5 text-indigo-600" />
            CSS Button Generator (Live Preview + HTML/CSS)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Customize button label, background color, text color, padding, border radius, and elevation shadow to export clean HTML + CSS.
          </p>
        </div>

        <iframe
          title="Live CSS Button Preview"
          sandbox=""
          srcDoc={previewSrcDoc}
          className="w-full h-40 rounded-2xl border border-slate-200 block"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label htmlFor="btn-text" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Button Text
            </label>
            <input
              id="btn-text"
              type="text"
              value={label}
              onChange={(e) => {
                setLabel(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="btn-bg" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                BG Color
              </label>
              <input
                id="btn-bg"
                type="color"
                value={bgColor}
                onChange={(e) => {
                  setBgColor(e.target.value.toUpperCase());
                  setCopied(false);
                }}
                className="w-full h-10 rounded-lg border border-slate-300 cursor-pointer"
              />
            </div>
            <div>
              <label htmlFor="btn-fg" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                Text Color
              </label>
              <input
                id="btn-fg"
                type="color"
                value={textColor}
                onChange={(e) => {
                  setTextColor(e.target.value.toUpperCase());
                  setCopied(false);
                }}
                className="w-full h-10 rounded-lg border border-slate-300 cursor-pointer"
              />
            </div>
          </div>

          <div className="flex items-end pb-2">
            <label className="inline-flex items-center gap-2 text-sm font-bold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={withShadow}
                onChange={(e) => {
                  setWithShadow(e.target.checked);
                  setCopied(false);
                }}
                className="w-4 h-4 rounded border-slate-300 text-indigo-600"
              />
              Enable Drop Shadow
            </label>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
              <label htmlFor="btn-py">Vertical Padding</label>
              <span className="font-mono text-indigo-700">{padY}px</span>
            </div>
            <input
              id="btn-py"
              type="range"
              min={4}
              max={32}
              value={padY}
              onChange={(e) => {
                setPadY(Number(e.target.value));
                setCopied(false);
              }}
              className="w-full accent-indigo-600"
            />
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
              <label htmlFor="btn-px">Horizontal Padding</label>
              <span className="font-mono text-indigo-700">{padX}px</span>
            </div>
            <input
              id="btn-px"
              type="range"
              min={8}
              max={64}
              value={padX}
              onChange={(e) => {
                setPadX(Number(e.target.value));
                setCopied(false);
              }}
              className="w-full accent-indigo-600"
            />
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
              <label htmlFor="btn-rad">Border Radius</label>
              <span className="font-mono text-indigo-700">{radius}px</span>
            </div>
            <input
              id="btn-rad"
              type="range"
              min={0}
              max={50}
              value={radius}
              onChange={(e) => {
                setRadius(Number(e.target.value));
                setCopied(false);
              }}
              className="w-full accent-indigo-600"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <span className="block text-xs font-semibold uppercase text-slate-600 mb-1">HTML</span>
            <pre className="whitespace-pre-wrap font-mono text-xs bg-slate-900 text-sky-300 rounded-xl p-4 overflow-x-auto">
              {htmlSnippet}
            </pre>
          </div>
          <div>
            <span className="block text-xs font-semibold uppercase text-slate-600 mb-1">CSS</span>
            <pre className="whitespace-pre-wrap font-mono text-xs bg-slate-900 text-emerald-300 rounded-xl p-4 overflow-x-auto">
              {cssSnippet}
            </pre>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied HTML + CSS' : 'Copy Code'}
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

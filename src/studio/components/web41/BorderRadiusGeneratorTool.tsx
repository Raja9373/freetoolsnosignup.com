import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Square } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './web41Export';

export const BorderRadiusGeneratorTool: React.FC = () => {
  const [tl, setTl] = useState<number>(24);
  const [tr, setTr] = useState<number>(24);
  const [br, setBr] = useState<number>(24);
  const [bl, setBl] = useState<number>(24);
  const [linkAll, setLinkAll] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const updateCorner = (corner: 'tl' | 'tr' | 'br' | 'bl', val: number) => {
    setCopied(false);
    if (linkAll) {
      setTl(val);
      setTr(val);
      setBr(val);
      setBl(val);
      return;
    }
    if (corner === 'tl') setTl(val);
    if (corner === 'tr') setTr(val);
    if (corner === 'br') setBr(val);
    if (corner === 'bl') setBl(val);
  };

  const { shorthand, cssCode, previewSrcDoc } = useMemo(() => {
    const allEqual = tl === tr && tr === br && br === bl;
    const value = allEqual ? `${tl}px` : `${tl}px ${tr}px ${br}px ${bl}px`;
    const css = [
      `border-radius: ${value};`,
      `/* Individual corners */`,
      `border-top-left-radius: ${tl}px;`,
      `border-top-right-radius: ${tr}px;`,
      `border-bottom-right-radius: ${br}px;`,
      `border-bottom-left-radius: ${bl}px;`,
    ].join('\n');

    const doc = `<!doctype html><html><head><style>
      html,body{margin:0;width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:#F8FAFC;font-family:system-ui,sans-serif;}
      .box{width:190px;height:130px;background:linear-gradient(135deg,#4F46E5,#0EA5E9);color:#FFFFFF;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:14px;border-radius:${value};box-shadow:0 12px 24px rgba(15,23,42,0.16);}
    </style></head><body><div class="box">${value}</div></body></html>`;
    return { shorthand: value, cssCode: css, previewSrcDoc: doc };
  }, [tl, tr, br, bl]);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(`border-radius: ${shorthand};`);
    if (ok) setCopied(true);
  };

  const handleDownload = () => {
    downloadTextFile('border-radius.css', `.rounded-box {\n  border-radius: ${shorthand};\n}\n`, 'text/css;charset=utf-8');
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Square className="w-5 h-5 text-indigo-600" />
              CSS Border-Radius Generator (4 Corners)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Control Top-Left, Top-Right, Bottom-Right, and Bottom-Left corner radii independently or synced together.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={linkAll}
              onChange={(e) => setLinkAll(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-indigo-600"
            />
            Lock All 4 Corners
          </label>
        </div>

        <iframe
          title="Live Border Radius Preview"
          sandbox=""
          srcDoc={previewSrcDoc}
          className="w-full h-52 rounded-2xl border border-slate-200 block"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            { key: 'tl' as const, label: 'Top-Left (TL)', val: tl },
            { key: 'tr' as const, label: 'Top-Right (TR)', val: tr },
            { key: 'bl' as const, label: 'Bottom-Left (BL)', val: bl },
            { key: 'br' as const, label: 'Bottom-Right (BR)', val: br },
          ].map((c) => (
            <div key={c.key} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                <label htmlFor={`br-${c.key}`}>{c.label}</label>
                <span className="font-mono text-indigo-700">{c.val}px</span>
              </div>
              <input
                id={`br-${c.key}`}
                type="range"
                min={0}
                max={120}
                value={c.val}
                onChange={(e) => updateCorner(c.key, Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </div>
          ))}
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
            Download CSS
          </button>
        </div>
      </div>
    </div>
  );
};

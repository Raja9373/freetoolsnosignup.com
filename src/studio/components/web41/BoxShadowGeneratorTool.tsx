import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Layers } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile, hexToRgb } from './web41Export';

export const BoxShadowGeneratorTool: React.FC = () => {
  const [offsetX, setOffsetX] = useState<number>(8);
  const [offsetY, setOffsetY] = useState<number>(14);
  const [blur, setBlur] = useState<number>(28);
  const [spread, setSpread] = useState<number>(-4);
  const [shadowColor, setShadowColor] = useState<string>('#0F172A');
  const [opacity, setOpacity] = useState<number>(0.25);
  const [inset, setInset] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const { shadowValue, cssCode, previewSrcDoc } = useMemo(() => {
    const { r, g, b } = hexToRgb(shadowColor);
    const rgba = `rgba(${r}, ${g}, ${b}, ${opacity.toFixed(2)})`;
    const val = `${inset ? 'inset ' : ''}${offsetX}px ${offsetY}px ${blur}px ${spread}px ${rgba}`;
    const css = `box-shadow: ${val};\n-webkit-box-shadow: ${val};`;
    const doc = `<!doctype html><html><head><style>
      html,body{margin:0;width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:#F8FAFC;font-family:system-ui,sans-serif;}
      .preview-box{width:170px;height:110px;border-radius:16px;background:#FFFFFF;border:1px solid #E2E8F0;display:flex;align-items:center;justify-content:center;font-weight:700;color:#1E293B;font-size:14px;box-shadow:${val};}
    </style></head><body><div class="preview-box">Shadow Preview</div></body></html>`;
    return { shadowValue: val, cssCode: css, previewSrcDoc: doc };
  }, [offsetX, offsetY, blur, spread, shadowColor, opacity, inset]);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(cssCode);
    if (ok) setCopied(true);
  };

  const handleDownload = () => {
    downloadTextFile('box-shadow.css', `.shadow-box {\n  ${cssCode.replace('\n', '\n  ')}\n}\n`, 'text/css;charset=utf-8');
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-600" />
            CSS Box-Shadow Generator
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Adjust horizontal/vertical offsets, blur, spread, color, opacity, and inset mode with live rendering and CSS export.
          </p>
        </div>

        <iframe
          title="Live CSS Box Shadow Preview"
          sandbox=""
          srcDoc={previewSrcDoc}
          className="w-full h-56 rounded-2xl border border-slate-200 block"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { id: 'bs-x', label: 'Horizontal Offset (X)', val: offsetX, min: -60, max: 60, unit: 'px', set: setOffsetX },
            { id: 'bs-y', label: 'Vertical Offset (Y)', val: offsetY, min: -60, max: 60, unit: 'px', set: setOffsetY },
            { id: 'bs-blur', label: 'Blur Radius', val: blur, min: 0, max: 100, unit: 'px', set: setBlur },
            { id: 'bs-spread', label: 'Spread Radius', val: spread, min: -40, max: 40, unit: 'px', set: setSpread },
          ].map((ctrl) => (
            <div key={ctrl.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                <label htmlFor={ctrl.id}>{ctrl.label}</label>
                <span className="font-mono text-indigo-700">
                  {ctrl.val}
                  {ctrl.unit}
                </span>
              </div>
              <input
                id={ctrl.id}
                type="range"
                min={ctrl.min}
                max={ctrl.max}
                value={ctrl.val}
                onChange={(e) => {
                  ctrl.set(Number(e.target.value));
                  setCopied(false);
                }}
                className="w-full accent-indigo-600"
              />
            </div>
          ))}

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
              <label htmlFor="bs-opacity">Shadow Opacity</label>
              <span className="font-mono text-indigo-700">{Math.round(opacity * 100)}%</span>
            </div>
            <input
              id="bs-opacity"
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={opacity}
              onChange={(e) => {
                setOpacity(Number(e.target.value));
                setCopied(false);
              }}
              className="w-full accent-indigo-600"
            />
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 flex items-center justify-between gap-3">
            <div>
              <label htmlFor="bs-color" className="block text-xs font-bold text-slate-700 mb-1">
                Color ({shadowColor})
              </label>
              <input
                id="bs-color"
                type="color"
                value={shadowColor}
                onChange={(e) => {
                  setShadowColor(e.target.value.toUpperCase());
                  setCopied(false);
                }}
                className="w-16 h-8 rounded border border-slate-300 cursor-pointer"
              />
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={inset}
                onChange={(e) => {
                  setInset(e.target.checked);
                  setCopied(false);
                }}
                className="w-4 h-4 rounded border-slate-300 text-indigo-600"
              />
              Inset Shadow
            </label>
          </div>
        </div>

        <div>
          <span className="block text-xs font-semibold uppercase text-slate-600 mb-1">
            Generated CSS ({shadowValue})
          </span>
          <pre className="whitespace-pre-wrap font-mono text-xs sm:text-sm bg-slate-900 text-emerald-300 rounded-xl p-4">
            {cssCode}
          </pre>
        </div>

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

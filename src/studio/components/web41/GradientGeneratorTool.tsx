import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Palette } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './web41Export';

type GradientType = 'linear' | 'radial';

export const GradientGeneratorTool: React.FC = () => {
  const [color1, setColor1] = useState<string>('#4F46E5');
  const [color2, setColor2] = useState<string>('#06B6D4');
  const [useThirdColor, setUseThirdColor] = useState<boolean>(true);
  const [color3, setColor3] = useState<string>('#10B981');
  const [angle, setAngle] = useState<number>(135);
  const [gradientType, setGradientType] = useState<GradientType>('linear');
  const [copied, setCopied] = useState<boolean>(false);

  const { gradientExpr, cssCode, previewSrcDoc } = useMemo(() => {
    const stops = useThirdColor
      ? `${color1} 0%, ${color2} 50%, ${color3} 100%`
      : `${color1} 0%, ${color2} 100%`;

    const expr =
      gradientType === 'linear'
        ? `linear-gradient(${angle}deg, ${stops})`
        : `radial-gradient(circle, ${stops})`;

    const css = [
      `background-color: ${color1};`,
      `background-image: ${expr};`,
    ].join('\n');

    const doc = `<!doctype html><html><head><style>html,body{margin:0;padding:0;width:100%;height:100%;background:${expr};}</style></head><body></body></html>`;
    return { gradientExpr: expr, cssCode: css, previewSrcDoc: doc };
  }, [color1, color2, color3, useThirdColor, angle, gradientType]);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(cssCode);
    if (ok) setCopied(true);
  };

  const handleDownload = () => {
    downloadTextFile('css-gradient.txt', cssCode);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Palette className="w-5 h-5 text-indigo-600" />
              CSS Gradient Generator (Linear & Radial)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Customize 2 or 3 color stops, angle (0–360°), and gradient type for instant live preview and production CSS.
            </p>
          </div>
          <div className="flex gap-1.5">
            {(['linear', 'radial'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setGradientType(t);
                  setCopied(false);
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold uppercase border ${
                  gradientType === t
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <iframe
          title="Live CSS Gradient Preview"
          sandbox=""
          srcDoc={previewSrcDoc}
          className="w-full h-44 rounded-2xl border border-slate-200 block"
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <label htmlFor="gg-c1" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Color Stop 1 ({color1})
            </label>
            <input
              id="gg-c1"
              type="color"
              value={color1}
              onChange={(e) => {
                setColor1(e.target.value.toUpperCase());
                setCopied(false);
              }}
              className="w-full h-10 rounded-lg border border-slate-300 cursor-pointer"
            />
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <label htmlFor="gg-c2" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Color Stop 2 ({color2})
            </label>
            <input
              id="gg-c2"
              type="color"
              value={color2}
              onChange={(e) => {
                setColor2(e.target.value.toUpperCase());
                setCopied(false);
              }}
              className="w-full h-10 rounded-lg border border-slate-300 cursor-pointer"
            />
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1.5">
            <label className="flex items-center justify-between text-xs font-semibold uppercase text-slate-600 cursor-pointer">
              <span>Color Stop 3 ({useThirdColor ? color3 : 'Off'})</span>
              <input
                type="checkbox"
                checked={useThirdColor}
                onChange={(e) => {
                  setUseThirdColor(e.target.checked);
                  setCopied(false);
                }}
                className="w-4 h-4 rounded border-slate-300 text-indigo-600"
              />
            </label>
            <input
              type="color"
              value={color3}
              disabled={!useThirdColor}
              onChange={(e) => {
                setColor3(e.target.value.toUpperCase());
                setCopied(false);
              }}
              className="w-full h-10 rounded-lg border border-slate-300 cursor-pointer disabled:opacity-40"
            />
          </div>
        </div>

        {gradientType === 'linear' && (
          <div>
            <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
              <label htmlFor="gg-angle">Gradient Angle</label>
              <span className="font-mono text-indigo-700">{angle}°</span>
            </div>
            <input
              id="gg-angle"
              type="range"
              min={0}
              max={360}
              value={angle}
              onChange={(e) => {
                setAngle(Number(e.target.value));
                setCopied(false);
              }}
              className="w-full accent-indigo-600"
            />
          </div>
        )}

        <div>
          <span className="block text-xs font-semibold uppercase text-slate-600 mb-1">
            Generated CSS ({gradientExpr.slice(0, 28)}...)
          </span>
          <pre className="whitespace-pre-wrap font-mono text-xs sm:text-sm text-slate-900 bg-slate-900 text-emerald-300 rounded-xl p-4">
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
            Download CSS .txt
          </button>
        </div>
      </div>
    </div>
  );
};

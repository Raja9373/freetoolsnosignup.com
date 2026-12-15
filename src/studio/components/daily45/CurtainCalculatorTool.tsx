import React, { useMemo, useState } from 'react';
import { Check, Columns, Copy, Download } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile, fmtNum } from './daily45Export';

type GatherRatio = 1.5 | 2;

export const CurtainCalculatorTool: React.FC = () => {
  const [widthInStr, setWidthInStr] = useState<string>('72');
  const [heightInStr, setHeightInStr] = useState<string>('84');
  const [gather, setGather] = useState<GatherRatio>(2);
  const [rollWidthInStr, setRollWidthInStr] = useState<string>('54');
  const [hemAllowanceStr, setHemAllowanceStr] = useState<string>('10');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const winW = parseFloat(widthInStr);
    const winH = parseFloat(heightInStr);
    const rollW = parseFloat(rollWidthInStr);
    const hem = parseFloat(hemAllowanceStr);

    if (!Number.isFinite(winW) || winW <= 0 || !Number.isFinite(winH) || winH <= 0) {
      return { error: 'Enter positive window width and height in inches.' };
    }
    if (!Number.isFinite(rollW) || rollW < 20 || rollW > 140) {
      return { error: 'Enter fabric roll width between 20 and 140 inches (standard is 54").' };
    }
    if (!Number.isFinite(hem) || hem < 0 || hem > 30) {
      return { error: 'Hem/header allowance must be between 0 and 30 inches.' };
    }

    const fabricWidthNeededIn = winW * gather;
    const fabricWidthNeededCm = fabricWidthNeededIn * 2.54;
    const panels = Math.ceil(fabricWidthNeededIn / rollW);
    const cutDropIn = winH + hem;
    const totalFabricIn = panels * cutDropIn;
    const fabricMetres = totalFabricIn * 0.0254;
    const fabricYards = totalFabricIn / 36;

    return {
      error: null,
      winW,
      winH,
      rollW,
      hem,
      fabricWidthNeededIn,
      fabricWidthNeededCm,
      panels,
      cutDropIn,
      fabricMetres,
      fabricYards,
    };
  }, [widthInStr, heightInStr, gather, rollWidthInStr, hemAllowanceStr]);

  const reportText = useMemo(() => {
    if (calc.error) return '';
    return [
      'Curtain Fabric & Panels Calculation',
      '===================================',
      `Window Size: ${calc.winW}" wide × ${calc.winH}" tall`,
      `Gather / Fullness Ratio: ${gather}x`,
      `Fabric Roll Width: ${calc.rollW}" | Hem & Header Allowance: +${calc.hem}"`,
      '',
      `Total Fabric Width Needed: ${fmtNum(calc.fabricWidthNeededIn, 1)} inches (${fmtNum(calc.fabricWidthNeededCm, 1)} cm)`,
      `Curtain Panels Required: ${calc.panels} panel${calc.panels > 1 ? 's' : ''}`,
      `Cut Drop per Panel: ${fmtNum(calc.cutDropIn, 1)} inches`,
      `Total Fabric Required: ${fmtNum(calc.fabricMetres, 2)} metres (${fmtNum(calc.fabricYards, 2)} yards)`,
    ].join('\n');
  }, [calc, gather]);

  const handleCopy = async () => {
    if (!reportText) return;
    if (await copyTextToClipboard(reportText)) setCopied(true);
  };

  const handleDownload = () => {
    if (!reportText) return;
    downloadTextFile('curtain-fabric-estimate.txt', reportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Columns className="w-5 h-5 text-indigo-600" />
            Curtain Fabric &amp; Panel Calculator
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Compute pleated fabric width, total metres of fabric needed, and panel count from window measurements and gather ratio (1.5× or 2×).
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5">
          <div>
            <label htmlFor="curt-w" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Window Width (in)
            </label>
            <input
              id="curt-w"
              type="number"
              step="1"
              value={widthInStr}
              onChange={(e) => {
                setWidthInStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="curt-h" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Window Height (in)
            </label>
            <input
              id="curt-h"
              type="number"
              step="1"
              value={heightInStr}
              onChange={(e) => {
                setHeightInStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <span className="block text-xs font-semibold uppercase text-slate-600 mb-1">Gather Ratio</span>
            <div className="grid grid-cols-2 gap-1.5">
              {([1.5, 2] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    setGather(r);
                    setCopied(false);
                  }}
                  className={`rounded-xl py-2.5 text-xs font-bold border transition-colors ${
                    gather === r
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {r}×
                </button>
              ))}
            </div>
          </div>
          <div>
            <label htmlFor="curt-roll" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Fabric Width (in)
            </label>
            <input
              id="curt-roll"
              type="number"
              step="1"
              value={rollWidthInStr}
              onChange={(e) => {
                setRollWidthInStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="curt-hem" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Hem Margin (in)
            </label>
            <input
              id="curt-hem"
              type="number"
              step="1"
              value={hemAllowanceStr}
              onChange={(e) => {
                setHemAllowanceStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        {calc.error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {calc.error}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-2xl border border-indigo-200 bg-indigo-50/80 p-4">
                <p className="text-xs font-bold uppercase text-indigo-700">Fabric Width Needed</p>
                <p className="text-3xl font-extrabold text-indigo-950" data-testid="curt-width">
                  {fmtNum(calc.fabricWidthNeededIn, 1)} in
                </p>
                <p className="text-xs text-indigo-800">{fmtNum(calc.fabricWidthNeededCm, 1)} cm ({gather}× gather)</p>
              </div>
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4">
                <p className="text-xs font-bold uppercase text-emerald-700">Total Fabric (Metres)</p>
                <p className="text-3xl font-extrabold text-emerald-950" data-testid="curt-metres">
                  {fmtNum(calc.fabricMetres, 2)} m
                </p>
                <p className="text-xs text-emerald-800">{fmtNum(calc.fabricYards, 2)} yards total length</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase text-slate-600">Panels Required</p>
                <p className="text-3xl font-extrabold text-slate-900" data-testid="curt-panels">
                  {calc.panels} panels
                </p>
                <p className="text-xs text-slate-500">Drop per panel: {fmtNum(calc.cutDropIn, 1)}" ({calc.rollW}" roll)</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied Estimate' : 'Copy Estimate'}
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                <Download className="w-4 h-4" />
                Download .txt
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

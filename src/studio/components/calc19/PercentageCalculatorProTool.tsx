import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, FileSpreadsheet, FileText } from 'lucide-react';
import {
  downloadCsvReport,
  downloadPdfCalcReport,
  drawBarComparisonCanvas,
  formatNum,
} from '../../engines/calcBatch19Engine';

export const PercentageCalculatorProTool: React.FC = () => {
  const [mode, setMode] = useState<'pct-of' | 'what-pct' | 'pct-change'>('pct-of');
  const [valA, setValA] = useState(25);
  const [valB, setValB] = useState(400);
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const calc = useMemo(() => {
    if (mode === 'pct-of') {
      const result = (valA / 100) * valB;
      return {
        headline: `${formatNum(result, 2)}`,
        sublabel: `${valA}% of ${valB}`,
        formula: `Result = (X ÷ 100) × Y`,
        step: `(${valA} ÷ 100) × ${valB} = ${(valA / 100).toFixed(4)} × ${valB} = ${formatNum(result, 2)}`,
        bars: [
          { label: `${valA}% Part`, value: result, valueLabel: formatNum(result, 1), color: '#7C3AED' },
          { label: 'Total (Y)', value: valB, valueLabel: formatNum(valB, 1), color: '#0A1633' },
        ],
        numericValue: result,
      };
    }
    if (mode === 'what-pct') {
      const pct = valB !== 0 ? (valA / valB) * 100 : 0;
      return {
        headline: `${formatNum(pct, 2)}%`,
        sublabel: `${valA} is ${formatNum(pct, 2)}% of ${valB}`,
        formula: `Percentage = (X ÷ Y) × 100`,
        step: `(${valA} ÷ ${valB || 1}) × 100 = ${formatNum(pct, 2)}%`,
        bars: [
          { label: 'Part (X)', value: valA, valueLabel: formatNum(valA, 1), color: '#7C3AED' },
          { label: 'Whole (Y)', value: valB, valueLabel: formatNum(valB, 1), color: '#0A1633' },
        ],
        numericValue: pct,
      };
    }
    const diff = valB - valA;
    const changePct = valA !== 0 ? (diff / Math.abs(valA)) * 100 : 0;
    const direction = diff > 0 ? 'Increase' : diff < 0 ? 'Decrease' : 'No Change';
    return {
      headline: `${diff >= 0 ? '+' : ''}${formatNum(changePct, 2)}%`,
      sublabel: `${direction} from ${valA} to ${valB} (Δ = ${diff >= 0 ? '+' : ''}${formatNum(diff, 2)})`,
      formula: `% Change = [(New − Old) ÷ |Old|] × 100`,
      step: `[(${valB} − ${valA}) ÷ ${Math.abs(valA || 1)}] × 100 = (${formatNum(diff, 2)} ÷ ${Math.abs(valA || 1)}) × 100 = ${formatNum(changePct, 2)}%`,
      bars: [
        { label: 'Old Value', value: valA, valueLabel: formatNum(valA, 1), color: '#0A1633' },
        { label: 'New Value', value: valB, valueLabel: formatNum(valB, 1), color: diff >= 0 ? '#16A34A' : '#DC2626' },
      ],
      numericValue: changePct,
    };
  }, [mode, valA, valB]);

  useEffect(() => {
    setCopied(false);
    if (!canvasRef.current) return;
    drawBarComparisonCanvas(canvasRef.current, calc.bars, 'Visual Ratio Comparison');
  }, [calc]);

  const handleCopy = async () => {
    const txt = `${calc.sublabel} = ${calc.headline}\n${calc.formula}\n${calc.step}`;
    try {
      await navigator.clipboard.writeText(txt);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleCsv = () => {
    downloadCsvReport(
      `percentage-${mode}.csv`,
      ['Mode', 'Input A', 'Input B', 'Result', 'Formula'],
      [[mode, valA, valB, calc.headline, calc.step]],
    );
  };

  const handlePdf = async () => {
    await downloadPdfCalcReport({
      filename: `percentage-calculation.pdf`,
      title: 'Percentage Calculator Report',
      subtitle: calc.sublabel,
      summaryRows: [
        ['Calculation Mode', mode === 'pct-of' ? 'X% of Y' : mode === 'what-pct' ? 'X is what % of Y' : '% Increase / Decrease'],
        ['First Value (X)', String(valA)],
        ['Second Value (Y)', String(valB)],
        ['Calculated Result', calc.headline],
      ],
      formulaLines: [calc.formula, `Step: ${calc.step}`],
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'pct-of', label: '1. X% of Y' },
            { id: 'what-pct', label: '2. X is what % of Y?' },
            { id: 'pct-change', label: '3. % Increase / Decrease' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setMode(tab.id)}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
              mode === tab.id
                ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                : 'bg-[#FAF8F3] text-[#0A1633] border-[#0A1633]/15'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-5 space-y-4">
          <label className="block text-sm">
            <span className="font-semibold text-[#0A1633]">
              {mode === 'pct-of'
                ? 'Percentage (X %)'
                : mode === 'what-pct'
                ? 'Part Value (X)'
                : 'Original / Old Value (X)'}
            </span>
            <input
              type="number"
              aria-label="Input Value X"
              value={valA}
              onChange={(e) => setValA(Number(e.target.value) || 0)}
              className="mt-1.5 w-full h-11 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
            />
          </label>

          <label className="block text-sm">
            <span className="font-semibold text-[#0A1633]">
              {mode === 'pct-of'
                ? 'Base Number (Y)'
                : mode === 'what-pct'
                ? 'Total / Whole Value (Y)'
                : 'Final / New Value (Y)'}
            </span>
            <input
              type="number"
              aria-label="Input Value Y"
              value={valB}
              onChange={(e) => setValB(Number(e.target.value) || 0)}
              className="mt-1.5 w-full h-11 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
            />
          </label>
        </div>

        <div className="space-y-4">
          <div className="rounded-xl bg-[#0A1633] text-white p-5">
            <p className="text-[11px] uppercase tracking-wider text-white/70 font-semibold">{calc.sublabel}</p>
            <p data-testid="pct-result" className="mt-1 text-3xl font-extrabold text-[#E5C158] tabular-nums">
              {calc.headline}
            </p>
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-white p-4 flex flex-col items-center">
            <canvas ref={canvasRef} aria-label="Percentage Comparison Chart" />
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2 text-xs text-[#0A1633]">
        <p className="font-bold text-sm">Formula &amp; Step-by-Step Breakdown</p>
        <p className="font-mono bg-white border border-[#0A1633]/10 rounded-lg px-3 py-2">{calc.formula}</p>
        <p className="text-[#0A1633]/85">Substitution: <strong>{calc.step}</strong></p>
      </div>

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#0A1633]/20 bg-white hover:bg-gray-50 text-[#0A1633] text-xs font-bold cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Result Copied' : 'Copy Result'}</span>
        </button>
        <button
          type="button"
          onClick={handleCsv}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer"
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>Download CSV</span>
        </button>
        <button
          type="button"
          onClick={() => void handlePdf()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold cursor-pointer"
        >
          <FileText className="w-4 h-4" />
          <span>Download PDF Report</span>
        </button>
      </div>
    </div>
  );
};

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, FileSpreadsheet, FileText } from 'lucide-react';
import {
  calculateRetirementCorpus,
  downloadCsvReport,
  downloadPdfCalcReport,
  drawStackedGrowthCanvas,
  formatInr,
} from '../../engines/calcBatch20Engine';

export const RetirementCalculatorProTool: React.FC = () => {
  const [currentAge, setCurrentAge] = useState(30);
  const [retirementAge, setRetirementAge] = useState(60);
  const [currentSavings, setCurrentSavings] = useState(500000);
  const [monthlySaving, setMonthlySaving] = useState(20000);
  const [preReturnPct, setPreReturnPct] = useState(12);
  const [postReturnPct, setPostReturnPct] = useState(7);
  const [retirementYears, setRetirementYears] = useState(25);
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const calc = useMemo(
    () =>
      calculateRetirementCorpus({
        currentAge,
        retirementAge,
        currentSavings,
        monthlySaving,
        preReturnPct,
        postReturnPct,
        retirementDurationYears: retirementYears,
      }),
    [currentAge, retirementAge, currentSavings, monthlySaving, preReturnPct, postReturnPct, retirementYears],
  );

  useEffect(() => {
    setCopied(false);
    if (!canvasRef.current) return;
    drawStackedGrowthCanvas(
      canvasRef.current,
      calc.yearlyRows.map((r) => ({
        label: `${r.age}y`,
        base: r.contributed,
        gain: r.wealthGain,
      })),
      'Total Contributed',
      'Compounded Wealth Gain',
    );
  }, [calc.yearlyRows]);

  const handleCopy = async () => {
    const txt = [
      `Current Age: ${currentAge} -> Retirement Age: ${retirementAge} (${calc.yearsToRetire} yrs)`,
      `Current Savings: ${formatInr(currentSavings)} | Monthly Saving: ${formatInr(monthlySaving)} @ ${preReturnPct}%`,
      `Projected Retirement Corpus: ${formatInr(calc.corpusAtRetirement)}`,
      `Total Contributed: ${formatInr(calc.totalContributed)} | Wealth Gain: ${formatInr(calc.wealthGain)}`,
      `Est. Monthly Pension (${retirementYears} yrs @ ${postReturnPct}%): ${formatInr(calc.monthlyPensionAnnuity)}/mo`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(txt);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleCsv = () => {
    downloadCsvReport(
      `retirement-plan-age${currentAge}-to-${retirementAge}.csv`,
      ['Age', 'Year', 'Total Contributed (INR)', 'Wealth Gain (INR)', 'Retirement Corpus (INR)'],
      calc.yearlyRows.map((r) => [
        r.age,
        r.yearIndex,
        r.contributed.toFixed(2),
        r.wealthGain.toFixed(2),
        r.corpusBalance.toFixed(2),
      ]),
    );
  };

  const handlePdf = async () => {
    await downloadPdfCalcReport({
      filename: `retirement-corpus-report.pdf`,
      title: 'Retirement Corpus & Monthly Pension Report',
      subtitle: `Age ${currentAge} to ${retirementAge} | Saving ${formatInr(monthlySaving)}/mo @ ${preReturnPct}% p.a.`,
      summaryRows: [
        ['Accumulation Horizon', `${calc.yearsToRetire} years (Age ${currentAge} to ${retirementAge})`],
        ['Starting Savings', formatInr(currentSavings)],
        ['Monthly Investment', `${formatInr(monthlySaving)} @ ${preReturnPct}% p.a.`],
        ['Total Contributed', formatInr(calc.totalContributed)],
        ['Projected Retirement Corpus', formatInr(calc.corpusAtRetirement)],
        ['Monthly Pension Estimate', `${formatInr(calc.monthlyPensionAnnuity)}/mo (${retirementYears} yrs @ ${postReturnPct}%)`],
        ['4% Safe Withdrawal Monthly', `${formatInr(calc.monthlyPensionSafe4Pct)}/mo`],
      ],
      formulaLines: [
        'Corpus = CurrentSavings x (1 + i)^n + MonthlySIP x [((1 + i)^n - 1) / i] x (1 + i)',
        'Monthly Pension = Corpus x r_post x (1 + r_post)^m / [(1 + r_post)^m - 1]',
      ],
      tableHeaders: ['Age', 'Contributed', 'Wealth Gain', 'Total Corpus'],
      tableRows: calc.yearlyRows.map((r) => [
        `Age ${r.age}`,
        formatInr(r.contributed),
        formatInr(r.wealthGain),
        formatInr(r.corpusBalance),
      ]),
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs">
              <span className="font-semibold text-[#0A1633]">Current Age (Yrs)</span>
              <input
                type="number"
                min={18}
                max={74}
                aria-label="Current Age"
                value={currentAge}
                onChange={(e) => {
                  const next = Math.max(18, Math.min(74, Number(e.target.value) || 18));
                  setCurrentAge(next);
                  if (retirementAge <= next) setRetirementAge(next + 1);
                }}
                className="mt-1 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
              />
            </label>
            <label className="block text-xs">
              <span className="font-semibold text-[#0A1633]">Retirement Age (Yrs)</span>
              <input
                type="number"
                min={currentAge + 1}
                max={85}
                aria-label="Retirement Age"
                value={retirementAge}
                onChange={(e) => setRetirementAge(Math.max(currentAge + 1, Math.min(85, Number(e.target.value) || currentAge + 1)))}
                className="mt-1 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
              />
            </label>
          </div>

          <label className="block text-sm">
            <div className="flex justify-between font-semibold text-[#0A1633]">
              <span>Monthly Retirement Saving (₹)</span>
              <span className="tabular-nums text-[#7C3AED]">{formatInr(monthlySaving)}</span>
            </div>
            <input
              type="number"
              min={0}
              step={1000}
              aria-label="Monthly Retirement Saving"
              value={monthlySaving}
              onChange={(e) => setMonthlySaving(Math.max(0, Number(e.target.value) || 0))}
              className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
            />
            <input
              type="range"
              min={1000}
              max={200000}
              step={1000}
              value={Math.min(200000, monthlySaving)}
              onChange={(e) => setMonthlySaving(Number(e.target.value))}
              className="mt-2 w-full accent-[#7C3AED]"
            />
          </label>

          <label className="block text-sm">
            <div className="flex justify-between font-semibold text-[#0A1633]">
              <span>Existing Retirement Savings (₹)</span>
              <span className="tabular-nums text-[#7C3AED]">{formatInr(currentSavings)}</span>
            </div>
            <input
              type="number"
              min={0}
              step={25000}
              aria-label="Current Retirement Savings"
              value={currentSavings}
              onChange={(e) => setCurrentSavings(Math.max(0, Number(e.target.value) || 0))}
              className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
            />
          </label>

          <div className="grid grid-cols-3 gap-2.5">
            <label className="block text-xs">
              <span className="font-semibold text-[#0A1633]">Pre-Retire (%)</span>
              <input
                type="number"
                min={0}
                max={30}
                step={0.5}
                aria-label="Expected Return Percentage"
                value={preReturnPct}
                onChange={(e) => setPreReturnPct(Math.max(0, Math.min(30, Number(e.target.value) || 0)))}
                className="mt-1 w-full h-10 px-2.5 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
              />
            </label>
            <label className="block text-xs">
              <span className="font-semibold text-[#0A1633]">Post-Retire (%)</span>
              <input
                type="number"
                min={0}
                max={20}
                step={0.5}
                aria-label="Post Retirement Return"
                value={postReturnPct}
                onChange={(e) => setPostReturnPct(Math.max(0, Math.min(20, Number(e.target.value) || 0)))}
                className="mt-1 w-full h-10 px-2.5 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
              />
            </label>
            <label className="block text-xs">
              <span className="font-semibold text-[#0A1633]">Payout Yrs</span>
              <input
                type="number"
                min={5}
                max={50}
                aria-label="Retirement Payout Years"
                value={retirementYears}
                onChange={(e) => setRetirementYears(Math.max(5, Math.min(50, Number(e.target.value) || 25)))}
                className="mt-1 w-full h-10 px-2.5 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
              />
            </label>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl bg-[#0A1633] text-white p-4">
              <p className="text-[11px] uppercase tracking-wider text-white/70 font-semibold">
                Corpus at Age {retirementAge}
              </p>
              <p data-testid="retire-corpus" className="mt-1 text-2xl font-extrabold text-[#E5C158] tabular-nums">
                {formatInr(calc.corpusAtRetirement)}
              </p>
              <p className="text-[11px] text-white/75 mt-0.5">
                Invested: {formatInr(calc.totalContributed)}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
              <p className="text-[11px] uppercase tracking-wider text-[#0A1633]/60 font-semibold">
                Est. Monthly Pension
              </p>
              <p data-testid="retire-pension" className="mt-1 text-2xl font-extrabold text-[#7C3AED] tabular-nums">
                {formatInr(calc.monthlyPensionAnnuity)}
              </p>
              <p className="text-[11px] text-[#0A1633]/65 mt-0.5">
                4% Safe Withdrawal: {formatInr(calc.monthlyPensionSafe4Pct)}/mo
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-white p-4 flex flex-col items-center overflow-x-auto">
            <p className="text-xs font-bold text-[#0A1633] self-start mb-1">Retirement Corpus Accumulation</p>
            <canvas ref={canvasRef} aria-label="Retirement Growth Stacked Chart" />
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2 text-xs text-[#0A1633]">
        <p className="font-bold text-sm">Formula &amp; Pension Breakdown</p>
        <p className="font-mono bg-white border border-[#0A1633]/10 rounded-lg px-3 py-2">
          Corpus = S₀(1 + i)^n + M × [((1 + i)^n − 1) / i] × (1 + i) • Monthly Pension = Corpus × r_m(1 + r_m)^m / [(1 + r_m)^m − 1]
        </p>
        <p className="text-[#0A1633]/80">
          Accumulating for {calc.yearsToRetire} years ({calc.yearsToRetire * 12} months) produces {formatInr(calc.corpusAtRetirement)} (Wealth Gain: {formatInr(calc.wealthGain)}), funding {formatInr(calc.monthlyPensionAnnuity)}/month for {retirementYears} years.
        </p>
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
          <span>Download Yearly CSV</span>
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

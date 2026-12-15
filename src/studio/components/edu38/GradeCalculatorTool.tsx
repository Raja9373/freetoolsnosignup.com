import React, { useMemo, useState } from 'react';
import { Check, ClipboardCheck, Copy, Download } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './edu38Export';

interface GradeScaleBand {
  letter: string;
  minPct: number;
  label: string;
  gpaPoints: number;
  tone: string;
}

const GRADE_BANDS: GradeScaleBand[] = [
  { letter: 'A', minPct: 90, label: '90% – 100% (Excellent)', gpaPoints: 4.0, tone: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
  { letter: 'B', minPct: 80, label: '80% – 89.99% (Very Good)', gpaPoints: 3.0, tone: 'text-blue-700 bg-blue-50 border-blue-200' },
  { letter: 'C', minPct: 70, label: '70% – 79.99% (Good)', gpaPoints: 2.0, tone: 'text-indigo-700 bg-indigo-50 border-indigo-200' },
  { letter: 'D', minPct: 60, label: '60% – 69.99% (Satisfactory)', gpaPoints: 1.0, tone: 'text-amber-700 bg-amber-50 border-amber-200' },
  { letter: 'F', minPct: 0, label: 'Below 60% (Fail)', gpaPoints: 0.0, tone: 'text-rose-700 bg-rose-50 border-rose-200' },
];

function resolveGradeBand(pct: number): GradeScaleBand {
  for (const band of GRADE_BANDS) {
    if (pct >= band.minPct) return band;
  }
  return GRADE_BANDS[GRADE_BANDS.length - 1];
}

export const GradeCalculatorTool: React.FC = () => {
  const [obtainedInput, setObtainedInput] = useState<string>('432');
  const [totalInput, setTotalInput] = useState<string>('500');
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(() => {
    const obtained = parseFloat(obtainedInput);
    const total = parseFloat(totalInput);
    if (!Number.isFinite(obtained) || !Number.isFinite(total) || total <= 0 || obtained < 0) {
      return { error: 'Enter valid non-negative marks obtained and a total marks value greater than 0.' };
    }
    if (obtained > total) {
      return { error: 'Marks obtained cannot exceed total marks.' };
    }
    const percentage = (obtained / total) * 100;
    const band = resolveGradeBand(percentage);
    const passed = band.letter !== 'F';
    const linearGpa = Math.min(4.0, (percentage / 100) * 4.0);
    return {
      error: null,
      obtained,
      total,
      percentage,
      band,
      passed,
      linearGpa,
    };
  }, [obtainedInput, totalInput]);

  const reportText = useMemo(() => {
    if (result.error || result.percentage === undefined || !result.band) return '';
    return [
      'Grade Calculator Report',
      '=======================',
      `Marks Obtained: ${result.obtained} / ${result.total}`,
      `Percentage: ${result.percentage.toFixed(2)}%`,
      `Letter Grade: ${result.band.letter} (${result.band.label})`,
      `Status: ${result.passed ? 'PASS' : 'FAIL'}`,
      `Standard Grade GPA: ${result.band.gpaPoints.toFixed(1)} / 4.0`,
      `Proportional GPA Estimate: ${result.linearGpa.toFixed(2)} / 4.0`,
    ].join('\n');
  }, [result]);

  const handleCopy = async () => {
    if (!reportText) return;
    const ok = await copyTextToClipboard(reportText);
    if (ok) setCopied(true);
  };

  const handleDownload = () => {
    if (!reportText) return;
    downloadTextFile('grade-calculator-report.txt', reportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5 text-indigo-600" />
            Marks to Grade & GPA Calculator
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Enter marks obtained and total marks to calculate percentage, letter grade (A–F), Pass/Fail status, and 4.0 GPA estimate.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="grade-obtained" className="block text-sm font-semibold text-slate-700 mb-1.5">
              Marks Obtained
            </label>
            <input
              id="grade-obtained"
              type="number"
              min={0}
              step="0.5"
              value={obtainedInput}
              onChange={(e) => {
                setObtainedInput(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-base font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            />
          </div>
          <div>
            <label htmlFor="grade-total" className="block text-sm font-semibold text-slate-700 mb-1.5">
              Total Marks
            </label>
            <input
              id="grade-total"
              type="number"
              min={1}
              step="0.5"
              value={totalInput}
              onChange={(e) => {
                setTotalInput(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-base font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            />
          </div>
        </div>

        {result.error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {result.error}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div className="rounded-2xl border border-indigo-200 bg-indigo-50/80 p-4">
                <p className="text-xs font-semibold uppercase text-indigo-700">Percentage</p>
                <p className="text-2xl sm:text-3xl font-extrabold text-indigo-950 mt-1">
                  {result.percentage!.toFixed(2)}%
                </p>
                <p className="text-xs text-indigo-700 mt-1">
                  {result.obtained} / {result.total}
                </p>
              </div>

              <div className={`rounded-2xl border p-4 ${result.band!.tone}`}>
                <p className="text-xs font-semibold uppercase">Letter Grade</p>
                <p className="text-2xl sm:text-3xl font-extrabold mt-1">{result.band!.letter}</p>
                <p className="text-xs mt-1 font-medium">{result.band!.gpaPoints.toFixed(1)} scale pts</p>
              </div>

              <div
                className={`rounded-2xl border p-4 ${
                  result.passed
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-rose-200 bg-rose-50 text-rose-800'
                }`}
              >
                <p className="text-xs font-semibold uppercase">Status</p>
                <p className="text-2xl sm:text-3xl font-extrabold mt-1">
                  {result.passed ? 'PASS' : 'FAIL'}
                </p>
                <p className="text-xs mt-1 font-medium">
                  {result.passed ? 'Meets passing grade (D or above)' : 'Below 60% passing cutoff'}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase text-slate-600">GPA Estimate</p>
                <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                  {result.linearGpa!.toFixed(2)}
                </p>
                <p className="text-xs text-slate-600 mt-1">Out of 4.00 scale</p>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1">
                <span>Score Progress</span>
                <span>{result.percentage!.toFixed(1)}%</span>
              </div>
              <progress
                value={result.percentage}
                max={100}
                className="w-full h-3 rounded-full overflow-hidden accent-indigo-600"
              />
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied Report' : 'Copy Result'}
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
              >
                <Download className="w-4 h-4" />
                Download .txt
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="text-sm font-bold text-slate-900 mb-3">Grading Scale Breakdown (A–F)</h3>
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
          {GRADE_BANDS.map((band) => {
            const active = !result.error && result.band?.letter === band.letter;
            return (
              <div
                key={band.letter}
                className={`rounded-xl border p-3 text-center ${
                  active ? `${band.tone} ring-2 ring-indigo-500` : 'border-slate-200 bg-slate-50 text-slate-700'
                }`}
              >
                <div className="text-xl font-extrabold">{band.letter}</div>
                <div className="text-xs font-semibold mt-0.5">{band.label.split(' ')[0]}</div>
                <div className="text-xs opacity-80 mt-0.5">{band.gpaPoints.toFixed(1)} GPA</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

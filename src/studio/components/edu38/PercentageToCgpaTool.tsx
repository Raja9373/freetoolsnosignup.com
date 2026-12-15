import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, GraduationCap } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './edu38Export';

interface CbseGradeInfo {
  grade: string;
  gradePoint: string;
  remark: string;
  tone: string;
}

function getCbseGradeFromPercentage(pct: number): CbseGradeInfo {
  if (pct >= 91) {
    return { grade: 'A1', gradePoint: '10.0', remark: 'Outstanding (Distinction)', tone: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
  }
  if (pct >= 81) {
    return { grade: 'A2', gradePoint: '9.0', remark: 'Excellent', tone: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
  }
  if (pct >= 71) {
    return { grade: 'B1', gradePoint: '8.0', remark: 'Very Good', tone: 'text-blue-700 bg-blue-50 border-blue-200' };
  }
  if (pct >= 61) {
    return { grade: 'B2', gradePoint: '7.0', remark: 'Good', tone: 'text-blue-700 bg-blue-50 border-blue-200' };
  }
  if (pct >= 51) {
    return { grade: 'C1', gradePoint: '6.0', remark: 'Above Average', tone: 'text-amber-700 bg-amber-50 border-amber-200' };
  }
  if (pct >= 41) {
    return { grade: 'C2', gradePoint: '5.0', remark: 'Average', tone: 'text-amber-700 bg-amber-50 border-amber-200' };
  }
  if (pct >= 33) {
    return { grade: 'D', gradePoint: '4.0', remark: 'Pass', tone: 'text-orange-700 bg-orange-50 border-orange-200' };
  }
  return { grade: 'E', gradePoint: 'Below 4.0', remark: 'Needs Improvement', tone: 'text-rose-700 bg-rose-50 border-rose-200' };
}

const PRESETS = [95, 85.5, 76, 66.5, 57];

export const PercentageToCgpaTool: React.FC = () => {
  const [percentageInput, setPercentageInput] = useState<string>('95');
  const [copied, setCopied] = useState<boolean>(false);

  const parsed = useMemo(() => {
    const raw = parseFloat(percentageInput);
    if (!Number.isFinite(raw) || raw < 0 || raw > 100) {
      return null;
    }
    const rawCgpa = raw / 9.5;
    const cappedCgpa = Math.min(10, rawCgpa);
    const gradeInfo = getCbseGradeFromPercentage(raw);
    return {
      percentage: raw,
      rawCgpa,
      cappedCgpa,
      exceedsScale: rawCgpa > 10,
      gradeInfo,
    };
  }, [percentageInput]);

  const reportText = useMemo(() => {
    if (!parsed) return '';
    return [
      'Percentage to CGPA Report (CBSE Formula)',
      '========================================',
      `Input Percentage: ${parsed.percentage.toFixed(2)}%`,
      'Formula Used: CGPA = Percentage / 9.5 (CBSE Standard)',
      `Calculated CGPA: ${parsed.cappedCgpa.toFixed(2)} / 10.0${parsed.exceedsScale ? ` (Unclamped: ${parsed.rawCgpa.toFixed(2)})` : ''}`,
      `Equivalent Grade: ${parsed.gradeInfo.grade} (${parsed.gradeInfo.remark})`,
      `CBSE Grade Point Band: ${parsed.gradeInfo.gradePoint}`,
    ].join('\n');
  }, [parsed]);

  const handleCopy = async () => {
    if (!reportText) return;
    const ok = await copyTextToClipboard(reportText);
    if (ok) setCopied(true);
  };

  const handleDownload = () => {
    if (!reportText) return;
    downloadTextFile('percentage-to-cgpa-report.txt', reportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-indigo-600" />
              Percentage to CGPA Converter
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Official CBSE conversion formula: <span className="font-semibold text-slate-700">CGPA = Percentage ÷ 9.5</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => {
                  setPercentageInput(String(val));
                  setCopied(false);
                }}
                className="px-2.5 py-1 rounded-lg text-xs font-semibold border border-slate-200 bg-slate-50 text-slate-700 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-700 transition-colors"
              >
                {val}%
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
          <div>
            <label htmlFor="pct-to-cgpa-input" className="block text-sm font-semibold text-slate-700 mb-1.5">
              Enter Percentage (0 – 100%)
            </label>
            <input
              id="pct-to-cgpa-input"
              type="number"
              min={0}
              max={100}
              step="0.01"
              value={percentageInput}
              onChange={(e) => {
                setPercentageInput(e.target.value);
                setCopied(false);
              }}
              placeholder="e.g. 95"
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-base font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            />
          </div>
          <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 px-4 py-3 text-xs text-indigo-900">
            <span className="font-bold">CBSE Rule:</span> Divide your percentage by <span className="font-bold">9.5</span> to estimate CGPA on a 10-point scale (95% = 10.00 CGPA).
          </div>
        </div>

        {!parsed ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            Please enter a valid percentage between 0 and 100.
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-2xl border border-indigo-200 bg-indigo-50/80 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-indigo-700">CGPA (10-Point Scale)</p>
                <p className="text-3xl font-extrabold text-indigo-950 mt-1" data-testid="cgpa-value">
                  {parsed.cappedCgpa.toFixed(2)}
                </p>
                <p className="text-xs text-indigo-700 mt-1">
                  {parsed.percentage}% ÷ 9.5 = {parsed.rawCgpa.toFixed(2)}
                  {parsed.exceedsScale ? ' (capped at 10.00)' : ''}
                </p>
              </div>

              <div className={`rounded-2xl border p-4 ${parsed.gradeInfo.tone}`}>
                <p className="text-xs font-semibold uppercase tracking-wide">Estimated CBSE Grade</p>
                <p className="text-3xl font-extrabold mt-1" data-testid="cgpa-grade">
                  {parsed.gradeInfo.grade}
                </p>
                <p className="text-xs mt-1 font-medium">{parsed.gradeInfo.remark}</p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">Grade Point Band</p>
                <p className="text-3xl font-extrabold text-slate-900 mt-1">{parsed.gradeInfo.gradePoint}</p>
                <p className="text-xs text-slate-600 mt-1">CBSE 10-point grading scale</p>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-1">
                <span>CGPA Scale Progress</span>
                <span>{parsed.cappedCgpa.toFixed(2)} / 10.00</span>
              </div>
              <progress
                value={parsed.cappedCgpa}
                max={10}
                className="w-full h-3 rounded-full overflow-hidden accent-indigo-600"
              />
            </div>

            <div className="flex flex-wrap gap-2.5 pt-1">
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
        <h3 className="text-sm font-bold text-slate-900 mb-3">Quick Percentage to CGPA Reference (CBSE Formula ÷ 9.5)</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
                <th className="py-2.5 px-3 font-semibold">Percentage</th>
                <th className="py-2.5 px-3 font-semibold">CGPA (÷ 9.5)</th>
                <th className="py-2.5 px-3 font-semibold">CBSE Grade</th>
                <th className="py-2.5 px-3 font-semibold">Remark</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[95, 90, 85, 80, 75, 70, 65, 60, 50, 40].map((pct) => {
                const info = getCbseGradeFromPercentage(pct);
                return (
                  <tr key={pct} className="hover:bg-slate-50">
                    <td className="py-2 px-3 font-semibold text-slate-900">{pct}%</td>
                    <td className="py-2 px-3 font-mono font-semibold text-indigo-700">{(pct / 9.5).toFixed(2)}</td>
                    <td className="py-2 px-3 font-semibold text-slate-800">{info.grade}</td>
                    <td className="py-2 px-3 text-slate-600">{info.remark}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

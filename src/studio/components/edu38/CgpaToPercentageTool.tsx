import React, { useMemo, useState } from 'react';
import { Award, Check, Copy, Download } from 'lucide-react';
import { copyTextToClipboard, downloadCsvFile } from './edu38Export';

interface GradeDetail {
  grade: string;
  division: string;
  tone: string;
}

function getGradeFromCgpa(cgpa: number): GradeDetail {
  const pct = cgpa * 9.5;
  if (cgpa >= 9.1) {
    return { grade: 'A1', division: 'First Division with Distinction', tone: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
  }
  if (cgpa >= 8.1) {
    return { grade: 'A2', division: 'First Division with Distinction', tone: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
  }
  if (cgpa >= 7.1) {
    return { grade: 'B1', division: 'First Division', tone: 'text-blue-700 bg-blue-50 border-blue-200' };
  }
  if (cgpa >= 6.1) {
    return { grade: 'B2', division: pct >= 60 ? 'First Division' : 'Second Division', tone: 'text-blue-700 bg-blue-50 border-blue-200' };
  }
  if (cgpa >= 5.1) {
    return { grade: 'C1', division: 'Second Division', tone: 'text-amber-700 bg-amber-50 border-amber-200' };
  }
  if (cgpa >= 4.1) {
    return { grade: 'C2', division: 'Pass / Third Division', tone: 'text-amber-700 bg-amber-50 border-amber-200' };
  }
  if (cgpa >= 3.5) {
    return { grade: 'D', division: 'Pass', tone: 'text-orange-700 bg-orange-50 border-orange-200' };
  }
  return { grade: 'E', division: 'Needs Improvement', tone: 'text-rose-700 bg-rose-50 border-rose-200' };
}

const REVERSE_TABLE_STEPS = [5.0, 5.5, 6.0, 6.5, 7.0, 7.5, 8.0, 8.5, 9.0, 9.5, 10.0];
const PRESET_CGPAS = [10.0, 9.5, 8.8, 7.5, 6.5];

export const CgpaToPercentageTool: React.FC = () => {
  const [cgpaInput, setCgpaInput] = useState<string>('9.5');
  const [copied, setCopied] = useState<boolean>(false);

  const parsed = useMemo(() => {
    const raw = parseFloat(cgpaInput);
    if (!Number.isFinite(raw) || raw < 0 || raw > 10) return null;
    const percentage = raw * 9.5;
    const detail = getGradeFromCgpa(raw);
    return {
      cgpa: raw,
      percentage,
      detail,
    };
  }, [cgpaInput]);

  const reverseRows = useMemo(
    () =>
      REVERSE_TABLE_STEPS.map((val) => ({
        cgpa: val,
        percentage: val * 9.5,
        detail: getGradeFromCgpa(val),
      })),
    [],
  );

  const summaryText = useMemo(() => {
    if (!parsed) return '';
    return [
      'CGPA to Percentage Conversion (CBSE Formula)',
      `Input CGPA: ${parsed.cgpa.toFixed(2)} / 10.0`,
      `Formula: CGPA × 9.5 = ${parsed.cgpa.toFixed(2)} × 9.5`,
      `Equivalent Percentage: ${parsed.percentage.toFixed(2)}%`,
      `Grade: ${parsed.detail.grade} (${parsed.detail.division})`,
    ].join('\n');
  }, [parsed]);

  const handleCopy = async () => {
    if (!summaryText) return;
    const ok = await copyTextToClipboard(summaryText);
    if (ok) setCopied(true);
  };

  const handleDownloadCsv = () => {
    const rows: Array<Array<string | number>> = [
      ['Type', 'CGPA (0-10)', 'Percentage (CGPA x 9.5)', 'Grade', 'Division'],
    ];
    if (parsed) {
      rows.push([
        'Your Input',
        parsed.cgpa.toFixed(2),
        `${parsed.percentage.toFixed(2)}%`,
        parsed.detail.grade,
        parsed.detail.division,
      ]);
    }
    reverseRows.forEach((row) => {
      rows.push([
        'Reference Table',
        row.cgpa.toFixed(1),
        `${row.percentage.toFixed(2)}%`,
        row.detail.grade,
        row.detail.division,
      ]);
    });
    downloadCsvFile('cgpa-to-percentage-table.csv', rows);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Award className="w-5 h-5 text-indigo-600" />
              CGPA to Percentage Converter
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Standard CBSE multiplier: <span className="font-semibold text-slate-700">Percentage = CGPA × 9.5</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PRESET_CGPAS.map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => {
                  setCgpaInput(val.toFixed(1));
                  setCopied(false);
                }}
                className="px-2.5 py-1 rounded-lg text-xs font-semibold border border-slate-200 bg-slate-50 text-slate-700 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-700 transition-colors"
              >
                {val.toFixed(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
          <div>
            <label htmlFor="cgpa-to-pct-input" className="block text-sm font-semibold text-slate-700 mb-1.5">
              Enter CGPA (0.0 – 10.0)
            </label>
            <input
              id="cgpa-to-pct-input"
              type="number"
              min={0}
              max={10}
              step="0.01"
              value={cgpaInput}
              onChange={(e) => {
                setCgpaInput(e.target.value);
                setCopied(false);
              }}
              placeholder="e.g. 9.5"
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-base font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            />
          </div>
          <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 px-4 py-3 text-xs text-indigo-900">
            <span className="font-bold">Formula:</span> Multiply your 10-point CGPA by <span className="font-bold">9.5</span> (e.g., 10.0 CGPA × 9.5 = 95.00%).
          </div>
        </div>

        {!parsed ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            Please enter a valid CGPA between 0 and 10.
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-2xl border border-indigo-200 bg-indigo-50/80 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-indigo-700">Percentage</p>
                <p className="text-3xl font-extrabold text-indigo-950 mt-1" data-testid="percentage-value">
                  {parsed.percentage.toFixed(2)}%
                </p>
                <p className="text-xs text-indigo-700 mt-1">
                  {parsed.cgpa.toFixed(2)} × 9.5
                </p>
              </div>

              <div className={`rounded-2xl border p-4 ${parsed.detail.tone}`}>
                <p className="text-xs font-semibold uppercase tracking-wide">Grade</p>
                <p className="text-3xl font-extrabold mt-1">{parsed.detail.grade}</p>
                <p className="text-xs mt-1 font-medium">CBSE 10-point band</p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">Standing</p>
                <p className="text-base font-bold text-slate-900 mt-2">{parsed.detail.division}</p>
                <p className="text-xs text-slate-500 mt-1">Based on converted score</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied Result' : 'Copy Result'}
              </button>
              <button
                type="button"
                onClick={handleDownloadCsv}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
              >
                <Download className="w-4 h-4" />
                Download CSV
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h3 className="text-sm font-bold text-slate-900">CGPA to Percentage Reference Table (5.0 – 10.0)</h3>
          <span className="text-xs font-medium text-slate-500">Multiplier: × 9.5</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
                <th className="py-2.5 px-3 font-semibold">CGPA</th>
                <th className="py-2.5 px-3 font-semibold">Percentage</th>
                <th className="py-2.5 px-3 font-semibold">Grade</th>
                <th className="py-2.5 px-3 font-semibold">Division</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reverseRows.map((row) => {
                const isSelected = parsed !== null && Math.abs(parsed.cgpa - row.cgpa) < 0.01;
                return (
                  <tr
                    key={row.cgpa}
                    className={isSelected ? 'bg-indigo-50/80 font-semibold' : 'hover:bg-slate-50'}
                  >
                    <td className="py-2 px-3 font-mono font-semibold text-slate-900">{row.cgpa.toFixed(1)}</td>
                    <td className="py-2 px-3 font-mono font-semibold text-indigo-700">{row.percentage.toFixed(2)}%</td>
                    <td className="py-2 px-3 font-semibold text-slate-800">{row.detail.grade}</td>
                    <td className="py-2 px-3 text-slate-600">{row.detail.division}</td>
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

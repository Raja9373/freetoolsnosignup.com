import React, { useMemo, useState } from 'react';
import { BarChart3, Check, Copy, Download, Plus, Trash2 } from 'lucide-react';
import { copyTextToClipboard, downloadCsvFile } from './edu38Export';

interface SubjectMarksRow {
  id: number;
  subject: string;
  obtained: string;
  total: string;
}

const INITIAL_SUBJECTS: SubjectMarksRow[] = [
  { id: 1, subject: 'Mathematics', obtained: '92', total: '100' },
  { id: 2, subject: 'Science', obtained: '88', total: '100' },
  { id: 3, subject: 'English', obtained: '84', total: '100' },
  { id: 4, subject: 'Social Studies', obtained: '79', total: '100' },
  { id: 5, subject: 'Computer Science', obtained: '95', total: '100' },
];

function getLetterGrade(pct: number): string {
  if (pct >= 90) return 'A+';
  if (pct >= 80) return 'A';
  if (pct >= 70) return 'B';
  if (pct >= 60) return 'C';
  if (pct >= 50) return 'D';
  return 'F';
}

export const MarksPercentageTool: React.FC = () => {
  const [rows, setRows] = useState<SubjectMarksRow[]>(INITIAL_SUBJECTS);
  const [nextId, setNextId] = useState<number>(6);
  const [copied, setCopied] = useState<boolean>(false);

  const summary = useMemo(() => {
    let totalObtained = 0;
    let totalMax = 0;
    let hasInvalidRow = false;

    const evaluated = rows.map((row) => {
      const obtained = parseFloat(row.obtained);
      const total = parseFloat(row.total);
      const valid = Number.isFinite(obtained) && Number.isFinite(total) && total > 0 && obtained >= 0 && obtained <= total;
      if (!valid) hasInvalidRow = true;
      const safeObtained = Number.isFinite(obtained) && obtained >= 0 ? obtained : 0;
      const safeTotal = Number.isFinite(total) && total > 0 ? total : 0;
      if (valid) {
        totalObtained += safeObtained;
        totalMax += safeTotal;
      }
      const pct = safeTotal > 0 ? (safeObtained / safeTotal) * 100 : 0;
      return {
        ...row,
        safeObtained,
        safeTotal,
        pct,
        valid,
        grade: getLetterGrade(pct),
      };
    });

    const overallPct = totalMax > 0 ? (totalObtained / totalMax) * 100 : 0;
    const validRows = evaluated.filter((r) => r.valid);
    const highest = validRows.reduce<(typeof validRows)[number] | null>(
      (best, cur) => (!best || cur.pct > best.pct ? cur : best),
      null,
    );
    const lowest = validRows.reduce<(typeof validRows)[number] | null>(
      (worst, cur) => (!worst || cur.pct < worst.pct ? cur : worst),
      null,
    );

    return {
      evaluated,
      totalObtained,
      totalMax,
      overallPct,
      overallGrade: getLetterGrade(overallPct),
      highest,
      lowest,
      hasInvalidRow,
    };
  }, [rows]);

  const handleAddRow = () => {
    setRows((prev) => [
      ...prev,
      { id: nextId, subject: `Subject ${prev.length + 1}`, obtained: '80', total: '100' },
    ]);
    setNextId((id) => id + 1);
    setCopied(false);
  };

  const handleRemoveRow = (id: number) => {
    setRows((prev) => (prev.length > 1 ? prev.filter((r) => r.id !== id) : prev));
    setCopied(false);
  };

  const handleChange = (id: number, field: keyof Omit<SubjectMarksRow, 'id'>, value: string) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
    setCopied(false);
  };

  const handleCopy = async () => {
    const lines = [
      'Subject Marks & Percentage Report',
      '=================================',
      ...summary.evaluated.map(
        (r) => `${r.subject || 'Subject'}: ${r.safeObtained}/${r.safeTotal} (${r.pct.toFixed(2)}% - ${r.grade})`,
      ),
      '---------------------------------',
      `Total Obtained: ${summary.totalObtained} / ${summary.totalMax}`,
      `Overall Percentage: ${summary.overallPct.toFixed(2)}% (Grade ${summary.overallGrade})`,
    ];
    const ok = await copyTextToClipboard(lines.join('\n'));
    if (ok) setCopied(true);
  };

  const handleDownloadCsv = () => {
    const csvRows: Array<Array<string | number>> = [
      ['Subject', 'Obtained Marks', 'Total Marks', 'Percentage (%)', 'Grade'],
      ...summary.evaluated.map((r) => [
        r.subject || 'Subject',
        r.safeObtained,
        r.safeTotal,
        r.pct.toFixed(2),
        r.grade,
      ]),
      ['OVERALL TOTAL', summary.totalObtained, summary.totalMax, summary.overallPct.toFixed(2), summary.overallGrade],
    ];
    downloadCsvFile('marks-percentage-report.csv', csvRows);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-indigo-600" />
              Subject-Wise Marks & Percentage Calculator
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Enter marks obtained and maximum marks per subject for instant subject-wise and overall percentages.
            </p>
          </div>
          <button
            type="button"
            onClick={handleAddRow}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 border border-indigo-200 px-3.5 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Subject
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
                <th className="py-2.5 px-3 font-semibold">Subject</th>
                <th className="py-2.5 px-3 font-semibold w-28">Obtained</th>
                <th className="py-2.5 px-3 font-semibold w-28">Total</th>
                <th className="py-2.5 px-3 font-semibold w-40">Subject %</th>
                <th className="py-2.5 px-2 w-12 text-center">Del</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {summary.evaluated.map((row) => (
                <tr key={row.id} className={!row.valid ? 'bg-rose-50/50' : ''}>
                  <td className="py-2 px-2">
                    <input
                      type="text"
                      value={row.subject}
                      onChange={(e) => handleChange(row.id, 'subject', e.target.value)}
                      placeholder="Subject name"
                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                    />
                  </td>
                  <td className="py-2 px-2">
                    <input
                      type="number"
                      min={0}
                      step="0.5"
                      value={row.obtained}
                      onChange={(e) => handleChange(row.id, 'obtained', e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
                    />
                  </td>
                  <td className="py-2 px-2">
                    <input
                      type="number"
                      min={1}
                      step="0.5"
                      value={row.total}
                      onChange={(e) => handleChange(row.id, 'total', e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
                    />
                  </td>
                  <td className="py-2 px-3">
                    {row.valid ? (
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                          <span>{row.pct.toFixed(2)}%</span>
                          <span className="text-indigo-700">{row.grade}</span>
                        </div>
                        <progress
                          value={row.pct}
                          max={100}
                          className="w-full h-2 rounded-full overflow-hidden accent-indigo-600"
                        />
                      </div>
                    ) : (
                      <span className="text-xs font-semibold text-rose-600">Check marks</span>
                    )}
                  </td>
                  <td className="py-2 px-2 text-center">
                    <button
                      type="button"
                      onClick={() => handleRemoveRow(row.id)}
                      disabled={rows.length <= 1}
                      aria-label="Remove subject"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 disabled:opacity-30 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {summary.hasInvalidRow && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-800">
            One or more rows have invalid marks (obtained exceeds total or total is 0) and are excluded from the overall total.
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-indigo-200 bg-indigo-50/80 p-4">
            <p className="text-xs font-semibold uppercase text-indigo-700">Overall Percentage</p>
            <p className="text-3xl font-extrabold text-indigo-950 mt-1" data-testid="overall-percentage">
              {summary.overallPct.toFixed(2)}%
            </p>
            <p className="text-xs text-indigo-700 mt-1">Overall Grade: {summary.overallGrade}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase text-slate-600">Total Marks</p>
            <p className="text-3xl font-extrabold text-slate-900 mt-1">
              {summary.totalObtained} <span className="text-lg text-slate-500">/ {summary.totalMax}</span>
            </p>
            <p className="text-xs text-slate-600 mt-1">Across {rows.length} subjects</p>
          </div>
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
            <p className="text-xs font-semibold uppercase text-emerald-700">Best / Lowest</p>
            <p className="text-xs font-bold text-emerald-950 mt-1.5">
              Top: {summary.highest ? `${summary.highest.subject} (${summary.highest.pct.toFixed(1)}%)` : '—'}
            </p>
            <p className="text-xs font-semibold text-slate-700 mt-1">
              Lowest: {summary.lowest ? `${summary.lowest.subject} (${summary.lowest.pct.toFixed(1)}%)` : '—'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied Report' : 'Copy Report'}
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
    </div>
  );
};

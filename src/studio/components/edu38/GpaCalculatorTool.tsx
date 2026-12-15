import React, { useMemo, useState } from 'react';
import { BookOpen, Check, Copy, Download, Plus, Trash2 } from 'lucide-react';
import { copyTextToClipboard, downloadCsvFile } from './edu38Export';

interface GradePointOption {
  letter: string;
  points: number;
  range: string;
}

const GRADE_POINT_SCALE: GradePointOption[] = [
  { letter: 'A+', points: 4.0, range: '97 – 100%' },
  { letter: 'A', points: 4.0, range: '93 – 96%' },
  { letter: 'A-', points: 3.7, range: '90 – 92%' },
  { letter: 'B+', points: 3.3, range: '87 – 89%' },
  { letter: 'B', points: 3.0, range: '83 – 86%' },
  { letter: 'B-', points: 2.7, range: '80 – 82%' },
  { letter: 'C+', points: 2.3, range: '77 – 79%' },
  { letter: 'C', points: 2.0, range: '73 – 76%' },
  { letter: 'C-', points: 1.7, range: '70 – 72%' },
  { letter: 'D+', points: 1.3, range: '67 – 69%' },
  { letter: 'D', points: 1.0, range: '60 – 66%' },
  { letter: 'F', points: 0.0, range: 'Below 60%' },
];

const GRADE_MAP = new Map<string, number>(GRADE_POINT_SCALE.map((g) => [g.letter, g.points]));

interface SubjectRow {
  id: number;
  subject: string;
  credits: string;
  grade: string;
}

const INITIAL_ROWS: SubjectRow[] = [
  { id: 1, subject: 'Data Structures', credits: '4', grade: 'A' },
  { id: 2, subject: 'Calculus II', credits: '3', grade: 'A-' },
  { id: 3, subject: 'Physics Lab', credits: '3', grade: 'B+' },
  { id: 4, subject: 'Technical Writing', credits: '2', grade: 'A' },
];

export const GpaCalculatorTool: React.FC = () => {
  const [rows, setRows] = useState<SubjectRow[]>(INITIAL_ROWS);
  const [nextId, setNextId] = useState<number>(5);
  const [copied, setCopied] = useState<boolean>(false);

  const stats = useMemo(() => {
    let totalCredits = 0;
    let totalQualityPoints = 0;

    const computedRows = rows.map((row) => {
      const credits = parseFloat(row.credits);
      const validCredits = Number.isFinite(credits) && credits > 0 ? credits : 0;
      const gp = GRADE_MAP.get(row.grade) ?? 0;
      const qualityPoints = validCredits * gp;
      totalCredits += validCredits;
      totalQualityPoints += qualityPoints;
      return {
        ...row,
        validCredits,
        gradePoint: gp,
        qualityPoints,
      };
    });

    const weightedGpa = totalCredits > 0 ? totalQualityPoints / totalCredits : 0;
    const standing =
      weightedGpa >= 3.7
        ? "Dean's List / Honors"
        : weightedGpa >= 3.0
          ? 'Good Academic Standing'
          : weightedGpa >= 2.0
            ? 'Satisfactory Standing'
            : 'Academic Warning';

    return {
      computedRows,
      totalCredits,
      totalQualityPoints,
      weightedGpa,
      standing,
    };
  }, [rows]);

  const handleAddRow = () => {
    setRows((prev) => [
      ...prev,
      { id: nextId, subject: `Subject ${prev.length + 1}`, credits: '3', grade: 'B+' },
    ]);
    setNextId((id) => id + 1);
    setCopied(false);
  };

  const handleRemoveRow = (id: number) => {
    setRows((prev) => (prev.length > 1 ? prev.filter((r) => r.id !== id) : prev));
    setCopied(false);
  };

  const handleUpdateRow = (id: number, field: keyof Omit<SubjectRow, 'id'>, value: string) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
    setCopied(false);
  };

  const handleCopy = async () => {
    const lines = [
      'Weighted GPA Summary',
      '====================',
      ...stats.computedRows.map(
        (r) =>
          `${r.subject || 'Untitled'}: ${r.validCredits} credits × ${r.grade} (${r.gradePoint.toFixed(1)}) = ${r.qualityPoints.toFixed(2)} pts`,
      ),
      '--------------------',
      `Total Credits: ${stats.totalCredits.toFixed(2)}`,
      `Total Quality Points: ${stats.totalQualityPoints.toFixed(2)}`,
      `Weighted GPA: ${stats.weightedGpa.toFixed(3)} / 4.000 (${stats.standing})`,
    ];
    const ok = await copyTextToClipboard(lines.join('\n'));
    if (ok) setCopied(true);
  };

  const handleDownloadCsv = () => {
    const csvRows: Array<Array<string | number>> = [
      ['Subject', 'Credits', 'Grade', 'Grade Point', 'Quality Points (Credits x GP)'],
      ...stats.computedRows.map((r) => [
        r.subject || 'Untitled',
        r.validCredits,
        r.grade,
        r.gradePoint.toFixed(1),
        r.qualityPoints.toFixed(2),
      ]),
      ['TOTAL / WEIGHTED GPA', stats.totalCredits.toFixed(2), '-', stats.weightedGpa.toFixed(3), stats.totalQualityPoints.toFixed(2)],
    ];
    downloadCsvFile('weighted-gpa-report.csv', csvRows);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-600" />
              Weighted GPA Calculator
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Formula: <span className="font-semibold text-slate-700">Weighted GPA = Σ(Credits × Grade Point) ÷ ΣCredits</span>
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
                <th className="py-2.5 px-3 font-semibold w-28">Credits</th>
                <th className="py-2.5 px-3 font-semibold w-32">Grade</th>
                <th className="py-2.5 px-3 font-semibold w-28 text-right">Quality Pts</th>
                <th className="py-2.5 px-2 w-12 text-center">Del</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {stats.computedRows.map((row) => (
                <tr key={row.id}>
                  <td className="py-2 px-2">
                    <input
                      type="text"
                      value={row.subject}
                      onChange={(e) => handleUpdateRow(row.id, 'subject', e.target.value)}
                      placeholder="Course name"
                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                    />
                  </td>
                  <td className="py-2 px-2">
                    <input
                      type="number"
                      min={0}
                      max={20}
                      step="0.5"
                      value={row.credits}
                      onChange={(e) => handleUpdateRow(row.id, 'credits', e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
                    />
                  </td>
                  <td className="py-2 px-2">
                    <select
                      value={row.grade}
                      onChange={(e) => handleUpdateRow(row.id, 'grade', e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
                    >
                      {GRADE_POINT_SCALE.map((g) => (
                        <option key={g.letter} value={g.letter}>
                          {g.letter} ({g.points.toFixed(1)})
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-2 px-3 text-right font-mono font-semibold text-slate-800">
                    {row.qualityPoints.toFixed(2)}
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

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-indigo-200 bg-indigo-50/80 p-4">
            <p className="text-xs font-semibold uppercase text-indigo-700">Weighted GPA</p>
            <p className="text-3xl font-extrabold text-indigo-950 mt-1" data-testid="weighted-gpa">
              {stats.weightedGpa.toFixed(2)}
            </p>
            <p className="text-xs text-indigo-700 mt-1">Exact: {stats.weightedGpa.toFixed(3)} / 4.000</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase text-slate-600">Total Credits</p>
            <p className="text-3xl font-extrabold text-slate-900 mt-1">{stats.totalCredits.toFixed(1)}</p>
            <p className="text-xs text-slate-600 mt-1">
              Quality Points: {stats.totalQualityPoints.toFixed(2)}
            </p>
          </div>
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4">
            <p className="text-xs font-semibold uppercase text-emerald-700">Standing</p>
            <p className="text-base font-bold text-emerald-950 mt-2">{stats.standing}</p>
            <p className="text-xs text-emerald-700 mt-1">{rows.length} subjects included</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied GPA' : 'Copy Summary'}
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

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="text-sm font-bold text-slate-900 mb-3">4.0 Grade Points Reference Table</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2">
          {GRADE_POINT_SCALE.map((g) => (
            <div key={g.letter} className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-center">
              <div className="text-sm font-extrabold text-slate-900">{g.letter}</div>
              <div className="text-xs font-bold text-indigo-700">{g.points.toFixed(1)} pts</div>
              <div className="text-[11px] text-slate-500">{g.range}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

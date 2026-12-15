import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Radical } from 'lucide-react';
import { cleanNum, copyTextToClipboard, downloadCsvFile } from './math42Export';

const TABLE_RANGE = Array.from({ length: 21 }, (_, idx) => idx - 10);

export const SquareCubeCalculatorTool: React.FC = () => {
  const [numInput, setNumInput] = useState<string>('8');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const n = parseFloat(numInput);
    if (!Number.isFinite(n)) return null;
    const sq = n * n;
    const cube = n * n * n;
    const sqrtStr =
      n >= 0 ? cleanNum(Math.sqrt(n), 6) : `${cleanNum(Math.sqrt(Math.abs(n)), 6)}i (imaginary)`;
    const cbrt = Math.cbrt(n);
    return { n, sq, cube, sqrtStr, cbrt };
  }, [numInput]);

  const referenceRows = useMemo(
    () =>
      TABLE_RANGE.map((n) => ({
        n,
        sq: n * n,
        cube: n * n * n,
        sqrt: n >= 0 ? cleanNum(Math.sqrt(n), 4) : `${cleanNum(Math.sqrt(Math.abs(n)), 4)}i`,
        cbrt: cleanNum(Math.cbrt(n), 4),
      })),
    [],
  );

  const handleCopy = async () => {
    if (!calc) return;
    const lines = [
      `Square & Cube Calculator for ${cleanNum(calc.n)}`,
      '===========================================',
      `Square (n²): ${cleanNum(calc.sq, 6)}`,
      `Cube (n³): ${cleanNum(calc.cube, 6)}`,
      `Square Root (√n): ${calc.sqrtStr}`,
      `Cube Root (∛n): ${cleanNum(calc.cbrt, 6)}`,
    ];
    const ok = await copyTextToClipboard(lines.join('\n'));
    if (ok) setCopied(true);
  };

  const handleDownloadCsv = () => {
    const rows: Array<Array<string | number>> = [
      ['Type', 'Number (n)', 'Square (n^2)', 'Cube (n^3)', 'Square Root (sqrt)', 'Cube Root (cbrt)'],
    ];
    if (calc) {
      rows.push([
        'Your Input',
        cleanNum(calc.n),
        cleanNum(calc.sq, 6),
        cleanNum(calc.cube, 6),
        calc.sqrtStr,
        cleanNum(calc.cbrt, 6),
      ]);
    }
    referenceRows.forEach((r) => {
      rows.push(['Table (-10 to +10)', r.n, r.sq, r.cube, r.sqrt, r.cbrt]);
    });
    downloadCsvFile('square-cube-table.csv', rows);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Radical className="w-5 h-5 text-indigo-600" />
            Square, Cube, Square Root & Cube Root Calculator
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Enter any real number to compute n², n³, √n, and ∛n instantly, plus view and export the −10 to +10 reference table.
          </p>
        </div>

        <div className="max-w-sm">
          <label htmlFor="sqc-num" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
            Enter Any Number (n)
          </label>
          <input
            id="sqc-num"
            type="number"
            step="any"
            value={numInput}
            onChange={(e) => {
              setNumInput(e.target.value);
              setCopied(false);
            }}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        {!calc ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            Enter a valid number.
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div className="rounded-2xl border border-indigo-200 bg-indigo-50/80 p-4">
                <p className="text-xs font-semibold uppercase text-indigo-700">Square (n²)</p>
                <p className="text-2xl font-extrabold font-mono text-indigo-950 mt-1">{cleanNum(calc.sq, 6)}</p>
              </div>
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4">
                <p className="text-xs font-semibold uppercase text-emerald-700">Cube (n³)</p>
                <p className="text-2xl font-extrabold font-mono text-emerald-950 mt-1">{cleanNum(calc.cube, 6)}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase text-slate-600">Square Root (√n)</p>
                <p className="text-xl font-extrabold font-mono text-slate-900 mt-1">{calc.sqrtStr}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase text-slate-600">Cube Root (∛n)</p>
                <p className="text-xl font-extrabold font-mono text-slate-900 mt-1">{cleanNum(calc.cbrt, 6)}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied Results' : 'Copy Results'}
              </button>
              <button
                type="button"
                onClick={handleDownloadCsv}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                <Download className="w-4 h-4" />
                Download CSV
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="text-sm font-bold text-slate-900 mb-3">Squares, Cubes & Roots Table (−10 to +10)</h3>
        <div className="overflow-x-auto max-h-72 overflow-y-auto rounded-xl border border-slate-200">
          <table className="w-full text-xs sm:text-sm text-left border-collapse">
            <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-600">
              <tr>
                <th className="py-2 px-3 font-semibold">n</th>
                <th className="py-2 px-3 font-semibold">n²</th>
                <th className="py-2 px-3 font-semibold">n³</th>
                <th className="py-2 px-3 font-semibold">√n</th>
                <th className="py-2 px-3 font-semibold">∛n</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              {referenceRows.map((r) => (
                <tr key={r.n} className="hover:bg-slate-50">
                  <td className="py-1.5 px-3 font-bold text-slate-900">{r.n}</td>
                  <td className="py-1.5 px-3 text-indigo-700">{r.sq}</td>
                  <td className="py-1.5 px-3 text-emerald-700">{r.cube}</td>
                  <td className="py-1.5 px-3 text-slate-700">{r.sqrt}</td>
                  <td className="py-1.5 px-3 text-slate-700">{r.cbrt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

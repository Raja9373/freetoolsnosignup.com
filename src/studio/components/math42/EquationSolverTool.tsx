import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, FunctionSquare } from 'lucide-react';
import { cleanNum, copyTextToClipboard, downloadTextFile } from './math42Export';

type EquationMode = 'quadratic' | 'linear';

export const EquationSolverTool: React.FC = () => {
  const [mode, setMode] = useState<EquationMode>('quadratic');
  const [coefA, setCoefA] = useState<string>('1');
  const [coefB, setCoefB] = useState<string>('-5');
  const [coefC, setCoefC] = useState<string>('6');
  const [copied, setCopied] = useState<boolean>(false);

  const solution = useMemo(() => {
    const a = parseFloat(coefA);
    const b = parseFloat(coefB);
    const c = parseFloat(coefC);

    if (mode === 'linear') {
      if (!Number.isFinite(a) || !Number.isFinite(b)) {
        return { error: 'Enter valid numeric coefficients for a and b.' };
      }
      const eqStr = `${cleanNum(a)}x + (${cleanNum(b)}) = 0`;
      if (a === 0) {
        const msg = b === 0 ? 'Infinite solutions (0 = 0 identity)' : 'No solution (contradiction)';
        return {
          error: null,
          eqStr,
          rootsSummary: msg,
          discriminantLabel: 'N/A (Linear equation)',
          graphHint: b === 0 ? 'Horizontal line y = 0 (coincides with x-axis)' : `Horizontal line y = ${cleanNum(b)} (never crosses x-axis)`,
          steps: [`Equation: ${eqStr}`, `Since a = 0, equation reduces to ${cleanNum(b)} = 0 → ${msg}.`],
        };
      }
      const root = -b / a;
      return {
        error: null,
        eqStr,
        rootsSummary: `x = ${cleanNum(root, 6)}`,
        discriminantLabel: 'N/A (Degree 1 Linear)',
        graphHint: `Straight line with slope m = ${cleanNum(a)}, y-intercept (0, ${cleanNum(b)}), x-intercept (${cleanNum(root, 4)}, 0).`,
        steps: [
          `1. Start with: ${cleanNum(a)}x + (${cleanNum(b)}) = 0`,
          `2. Move constant term: ${cleanNum(a)}x = ${cleanNum(-b)}`,
          `3. Divide both sides by ${cleanNum(a)}: x = ${cleanNum(-b)} ÷ ${cleanNum(a)} = ${cleanNum(root, 6)}`,
        ],
      };
    }

    if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(c)) {
      return { error: 'Enter valid numeric coefficients for a, b, and c.' };
    }
    if (a === 0) {
      return { error: 'For a quadratic equation ax² + bx + c = 0, coefficient "a" must not be 0 (switch to Linear mode).' };
    }

    const eqStr = `${cleanNum(a)}x² + (${cleanNum(b)})x + (${cleanNum(c)}) = 0`;
    const disc = b * b - 4 * a * c;
    const vx = -b / (2 * a);
    const vy = a * vx * vx + b * vx + c;
    const opens = a > 0 ? 'upward (U-shaped, minimum at vertex)' : 'downward (∩-shaped, maximum at vertex)';
    const graphHint = `Parabola opens ${opens}. Vertex: (${cleanNum(vx, 4)}, ${cleanNum(vy, 4)}). Axis of symmetry: x = ${cleanNum(vx, 4)}. Y-intercept: (0, ${cleanNum(c)}).`;

    const steps = [
      `1. Equation: ${eqStr}`,
      `2. Discriminant D = b² − 4ac = (${cleanNum(b)})² − 4(${cleanNum(a)})(${cleanNum(c)}) = ${cleanNum(b * b)} − ${cleanNum(4 * a * c)} = ${cleanNum(disc, 6)}`,
    ];

    let rootsSummary = '';
    let discriminantLabel = '';

    if (disc > 0) {
      const sqrtD = Math.sqrt(disc);
      const x1 = (-b + sqrtD) / (2 * a);
      const x2 = (-b - sqrtD) / (2 * a);
      rootsSummary = `x₁ = ${cleanNum(x1, 6)},  x₂ = ${cleanNum(x2, 6)}`;
      discriminantLabel = `D = ${cleanNum(disc, 6)} > 0 (Two distinct real roots)`;
      steps.push(
        `3. √D = √${cleanNum(disc, 6)} = ${cleanNum(sqrtD, 6)}`,
        `4. x₁ = (${cleanNum(-b)} + ${cleanNum(sqrtD, 6)}) ÷ ${cleanNum(2 * a)} = ${cleanNum(x1, 6)}`,
        `5. x₂ = (${cleanNum(-b)} − ${cleanNum(sqrtD, 6)}) ÷ ${cleanNum(2 * a)} = ${cleanNum(x2, 6)}`,
      );
    } else if (disc === 0) {
      const x = -b / (2 * a);
      rootsSummary = `x = ${cleanNum(x, 6)} (double root)`;
      discriminantLabel = 'D = 0 (One repeated real root)';
      steps.push(`3. Since D = 0, x = −b ÷ (2a) = ${cleanNum(-b)} ÷ ${cleanNum(2 * a)} = ${cleanNum(x, 6)}`);
    } else {
      const realPart = -b / (2 * a);
      const imagPart = Math.sqrt(-disc) / Math.abs(2 * a);
      rootsSummary = `x₁ = ${cleanNum(realPart, 5)} + ${cleanNum(imagPart, 5)}i,  x₂ = ${cleanNum(realPart, 5)} − ${cleanNum(imagPart, 5)}i`;
      discriminantLabel = `D = ${cleanNum(disc, 6)} < 0 (Two complex conjugate roots)`;
      steps.push(
        `3. Since D < 0, √D = ${cleanNum(Math.sqrt(-disc), 6)}i`,
        `4. Real part = ${cleanNum(realPart, 5)}, Imaginary part = ±${cleanNum(imagPart, 5)}i`,
      );
    }

    return {
      error: null,
      eqStr,
      rootsSummary,
      discriminantLabel,
      graphHint,
      steps,
    };
  }, [mode, coefA, coefB, coefC]);

  const reportText = useMemo(() => {
    if (solution.error) return '';
    return [
      `Equation Solver Report (${mode === 'quadratic' ? 'Quadratic' : 'Linear'})`,
      '============================================',
      `Equation: ${solution.eqStr}`,
      `Roots: ${solution.rootsSummary}`,
      `Discriminant: ${solution.discriminantLabel}`,
      `Graph Hint: ${solution.graphHint}`,
      '',
      'Steps:',
      ...solution.steps!,
    ].join('\n');
  }, [solution, mode]);

  const handleCopy = async () => {
    if (!reportText) return;
    const ok = await copyTextToClipboard(reportText);
    if (ok) setCopied(true);
  };

  const handleDownload = () => {
    if (!reportText) return;
    downloadTextFile('equation-solution.txt', reportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <FunctionSquare className="w-5 h-5 text-indigo-600" />
              Linear & Quadratic Equation Solver
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Solve linear (ax + b = 0) and quadratic (ax² + bx + c = 0) equations with exact roots, discriminant, steps, and vertex graph hints.
            </p>
          </div>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => {
                setMode('quadratic');
                setCoefA('1');
                setCoefB('-5');
                setCoefC('6');
                setCopied(false);
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border ${
                mode === 'quadratic'
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              Quadratic (ax²+bx+c=0)
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('linear');
                setCoefA('2');
                setCoefB('-10');
                setCopied(false);
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border ${
                mode === 'linear'
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              Linear (ax+b=0)
            </button>
          </div>
        </div>

        <div className={`grid grid-cols-1 ${mode === 'quadratic' ? 'sm:grid-cols-3' : 'sm:grid-cols-2'} gap-4`}>
          <div>
            <label htmlFor="eq-a" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Coefficient a {mode === 'quadratic' ? '(x²)' : '(x)'}
            </label>
            <input
              id="eq-a"
              type="number"
              step="any"
              value={coefA}
              onChange={(e) => {
                setCoefA(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-slate-900"
            />
          </div>
          <div>
            <label htmlFor="eq-b" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Coefficient b {mode === 'quadratic' ? '(x)' : '(constant)'}
            </label>
            <input
              id="eq-b"
              type="number"
              step="any"
              value={coefB}
              onChange={(e) => {
                setCoefB(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-slate-900"
            />
          </div>
          {mode === 'quadratic' && (
            <div>
              <label htmlFor="eq-c" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                Constant c
              </label>
              <input
                id="eq-c"
                type="number"
                step="any"
                value={coefC}
                onChange={(e) => {
                  setCoefC(e.target.value);
                  setCopied(false);
                }}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-slate-900"
              />
            </div>
          )}
        </div>

        {solution.error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {solution.error}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-2xl border border-indigo-200 bg-indigo-50/80 p-5 space-y-1.5">
              <p className="text-xs font-bold uppercase text-indigo-700">Solution Roots</p>
              <p className="text-2xl sm:text-3xl font-extrabold font-mono text-indigo-950" data-testid="equation-roots">
                {solution.rootsSummary}
              </p>
              <p className="text-xs font-semibold text-indigo-800">{solution.discriminantLabel}</p>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-1">
              <p className="text-xs font-bold uppercase text-emerald-800">Graph & Vertex Hint</p>
              <p className="text-sm font-medium text-emerald-950">{solution.graphHint}</p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5">
              <p className="text-xs font-bold uppercase text-slate-600">Step-by-Step Working</p>
              <ul className="space-y-1 font-mono text-xs sm:text-sm text-slate-800">
                {solution.steps!.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied Solution' : 'Copy Solution'}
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

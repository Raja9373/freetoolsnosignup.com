import React, { useMemo, useState } from 'react';
import { Check, ChefHat, Copy, Download } from 'lucide-react';
import { copyTextToClipboard, downloadCsvFile, fmtNum } from './daily45Export';

type CookingUnit = 'cup' | 'tbsp' | 'tsp' | 'ml' | 'gram';
type IngredientKey = 'water' | 'milk' | 'flour' | 'sugar';

const UNIT_LABELS: Record<CookingUnit, string> = {
  cup: 'Cup (240 ml)',
  tbsp: 'Tablespoon (15 ml)',
  tsp: 'Teaspoon (5 ml)',
  ml: 'Millilitres (ml)',
  gram: 'Grams (g)',
};

const UNIT_TO_ML: Record<Exclude<CookingUnit, 'gram'>, number> = {
  cup: 240,
  tbsp: 15,
  tsp: 5,
  ml: 1,
};

const INGREDIENTS: Record<IngredientKey, { label: string; densityGPerMl: number; note: string }> = {
  water: { label: 'Water', densityGPerMl: 1.0, note: '1.00 g/ml (240 g/cup)' },
  milk: { label: 'Whole Milk', densityGPerMl: 1.03, note: '1.03 g/ml (247.2 g/cup)' },
  flour: { label: 'All-Purpose Flour', densityGPerMl: 0.53, note: '0.53 g/ml (127.2 g/cup)' },
  sugar: { label: 'Granulated Sugar', densityGPerMl: 0.85, note: '0.85 g/ml (204 g/cup)' },
};

export const CookingConverterTool: React.FC = () => {
  const [valStr, setValStr] = useState<string>('1');
  const [unit, setUnit] = useState<CookingUnit>('cup');
  const [ingredient, setIngredient] = useState<IngredientKey>('flour');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const val = parseFloat(valStr);
    if (!Number.isFinite(val) || val < 0) {
      return { error: 'Enter a valid non-negative measurement value.' };
    }

    const ing = INGREDIENTS[ingredient];
    const ml = unit === 'gram' ? val / ing.densityGPerMl : val * UNIT_TO_ML[unit];
    const grams = ml * ing.densityGPerMl;

    const results: Array<{ key: CookingUnit; label: string; value: number; formatted: string }> = [
      { key: 'cup', label: 'Cups (240 ml)', value: ml / 240, formatted: `${fmtNum(ml / 240, 3)} cup` },
      { key: 'tbsp', label: 'Tablespoons (15 ml)', value: ml / 15, formatted: `${fmtNum(ml / 15, 2)} tbsp` },
      { key: 'tsp', label: 'Teaspoons (5 ml)', value: ml / 5, formatted: `${fmtNum(ml / 5, 2)} tsp` },
      { key: 'ml', label: 'Millilitres (ml)', value: ml, formatted: `${fmtNum(ml, 2)} ml` },
      { key: 'gram', label: 'Grams (g)', value: grams, formatted: `${fmtNum(grams, 2)} g` },
    ];

    return {
      error: null,
      val,
      ing,
      ml,
      grams,
      results,
    };
  }, [valStr, unit, ingredient]);

  const summaryText = useMemo(() => {
    if (calc.error) return '';
    return [
      `Cooking Conversion — ${calc.ing.label} (Density: ${calc.ing.densityGPerMl} g/ml)`,
      '==============================================================',
      `Input: ${calc.val} ${UNIT_LABELS[unit]}`,
      '',
      ...calc.results.map((r) => `- ${r.label}: ${r.formatted}`),
    ].join('\n');
  }, [calc, unit]);

  const handleCopy = async () => {
    if (!summaryText) return;
    if (await copyTextToClipboard(summaryText)) setCopied(true);
  };

  const handleDownloadCsv = () => {
    if (calc.error) return;
    const rows: Array<Array<string | number>> = [
      ['Ingredient', 'Density (g/ml)', 'Unit', 'Converted Value'],
      ...calc.results.map((r) => [calc.ing.label, calc.ing.densityGPerMl, r.label, r.value.toFixed(4)]),
    ];
    downloadCsvFile(`cooking-conversion-${ingredient}.csv`, rows);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <ChefHat className="w-5 h-5 text-amber-600" />
            Cooking Measurement &amp; Density Converter
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Convert Cup, Tbsp, Tsp, ml, and grams accurately using ingredient-specific culinary densities (Water, Milk, Flour, Sugar).
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="cook-val" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Amount
            </label>
            <input
              id="cook-val"
              type="number"
              step="any"
              value={valStr}
              onChange={(e) => {
                setValStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-slate-900 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="cook-unit" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              From Unit
            </label>
            <select
              id="cook-unit"
              value={unit}
              onChange={(e) => {
                setUnit(e.target.value as CookingUnit);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:border-amber-500 focus:outline-none"
            >
              {(Object.keys(UNIT_LABELS) as CookingUnit[]).map((u) => (
                <option key={u} value={u}>
                  {UNIT_LABELS[u]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="cook-ing" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Ingredient (Density)
            </label>
            <select
              id="cook-ing"
              value={ingredient}
              onChange={(e) => {
                setIngredient(e.target.value as IngredientKey);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:border-amber-500 focus:outline-none"
            >
              {(Object.keys(INGREDIENTS) as IngredientKey[]).map((k) => (
                <option key={k} value={k}>
                  {INGREDIENTS[k].label} ({INGREDIENTS[k].densityGPerMl} g/ml)
                </option>
              ))}
            </select>
          </div>
        </div>

        {calc.error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {calc.error}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4">
                <p className="text-xs font-bold uppercase text-amber-800">Weight in Grams ({calc.ing.label})</p>
                <p className="text-3xl font-extrabold text-amber-950" data-testid="cook-grams">
                  {fmtNum(calc.grams, 2)} g
                </p>
                <p className="text-xs text-amber-800">Density: {calc.ing.note}</p>
              </div>
              <div className="rounded-2xl border border-sky-200 bg-sky-50/80 p-4">
                <p className="text-xs font-bold uppercase text-sky-700">Volume in Millilitres</p>
                <p className="text-3xl font-extrabold text-sky-950" data-testid="cook-ml">
                  {fmtNum(calc.ml, 2)} ml
                </p>
                <p className="text-xs text-sky-800">
                  {fmtNum(calc.ml / 15, 2)} tbsp &middot; {fmtNum(calc.ml / 5, 2)} tsp
                </p>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-600 uppercase">
                  <tr>
                    <th className="px-4 py-2.5 font-bold">Unit</th>
                    <th className="px-4 py-2.5 font-bold">Equivalent ({calc.ing.label})</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {calc.results.map((r) => (
                    <tr
                      key={r.key}
                      className={r.key === unit ? 'bg-amber-50 font-bold text-slate-900' : 'text-slate-700'}
                    >
                      <td className="px-4 py-2.5">{r.label}</td>
                      <td className="px-4 py-2.5 font-mono font-bold text-slate-900">{r.formatted}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-700"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied Table' : 'Copy Table'}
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
    </div>
  );
};

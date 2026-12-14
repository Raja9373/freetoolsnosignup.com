import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeftRight, Check, Copy, FileSpreadsheet, FileText } from 'lucide-react';
import {
  downloadCsvReport,
  downloadPdfCalcReport,
  drawBarComparisonCanvas,
  formatNum,
} from '../../engines/calcBatch19Engine';

type UnitCategory = 'length' | 'weight' | 'temperature' | 'currency';

interface LinearUnitDef {
  id: string;
  label: string;
  symbol: string;
  toBase: number; // multiply by toBase to get base unit (meters / grams / USD)
}

const LENGTH_UNITS: LinearUnitDef[] = [
  { id: 'm', label: 'Meter', symbol: 'm', toBase: 1 },
  { id: 'km', label: 'Kilometer', symbol: 'km', toBase: 1000 },
  { id: 'cm', label: 'Centimeter', symbol: 'cm', toBase: 0.01 },
  { id: 'mm', label: 'Millimeter', symbol: 'mm', toBase: 0.001 },
  { id: 'mi', label: 'Mile', symbol: 'mi', toBase: 1609.344 },
  { id: 'yd', label: 'Yard', symbol: 'yd', toBase: 0.9144 },
  { id: 'ft', label: 'Foot', symbol: 'ft', toBase: 0.3048 },
  { id: 'in', label: 'Inch', symbol: 'in', toBase: 0.0254 },
];

const WEIGHT_UNITS: LinearUnitDef[] = [
  { id: 'kg', label: 'Kilogram', symbol: 'kg', toBase: 1000 },
  { id: 'g', label: 'Gram', symbol: 'g', toBase: 1 },
  { id: 'mg', label: 'Milligram', symbol: 'mg', toBase: 0.001 },
  { id: 'lb', label: 'Pound', symbol: 'lb', toBase: 453.59237 },
  { id: 'oz', label: 'Ounce', symbol: 'oz', toBase: 28.349523125 },
  { id: 't', label: 'Metric Ton', symbol: 't', toBase: 1000000 },
];

// Reference static benchmark FX rates (USD = 1 base) for instant offline browser math
const CURRENCY_UNITS: LinearUnitDef[] = [
  { id: 'USD', label: 'US Dollar', symbol: 'USD', toBase: 1 },
  { id: 'INR', label: 'Indian Rupee', symbol: 'INR', toBase: 1 / 84.0 },
  { id: 'EUR', label: 'Euro', symbol: 'EUR', toBase: 1 / 0.92 },
  { id: 'GBP', label: 'British Pound', symbol: 'GBP', toBase: 1 / 0.79 },
  { id: 'JPY', label: 'Japanese Yen', symbol: 'JPY', toBase: 1 / 154.0 },
  { id: 'AUD', label: 'Australian Dollar', symbol: 'AUD', toBase: 1 / 1.52 },
  { id: 'CAD', label: 'Canadian Dollar', symbol: 'CAD', toBase: 1 / 1.38 },
];

const TEMP_UNITS = [
  { id: 'C', label: 'Celsius', symbol: '°C' },
  { id: 'F', label: 'Fahrenheit', symbol: '°F' },
  { id: 'K', label: 'Kelvin', symbol: 'K' },
];

function convertTemperature(value: number, from: string, to: string): { result: number; formula: string } {
  let c = value;
  if (from === 'F') c = ((value - 32) * 5) / 9;
  else if (from === 'K') c = value - 273.15;

  if (from === to) {
    return { result: value, formula: `Value unchanged (${from} → ${to})` };
  }
  if (from === 'C' && to === 'F') {
    const r = (value * 9) / 5 + 32;
    return { result: r, formula: `°F = (${value} × 9/5) + 32 = ${r.toFixed(4)} °F` };
  }
  if (from === 'F' && to === 'C') {
    return { result: c, formula: `°C = (${value} − 32) × 5/9 = ${c.toFixed(4)} °C` };
  }
  if (from === 'C' && to === 'K') {
    const r = value + 273.15;
    return { result: r, formula: `K = ${value} + 273.15 = ${r.toFixed(4)} K` };
  }
  if (from === 'K' && to === 'C') {
    return { result: c, formula: `°C = ${value} − 273.15 = ${c.toFixed(4)} °C` };
  }
  if (from === 'F' && to === 'K') {
    const r = c + 273.15;
    return { result: r, formula: `K = ((${value} − 32) × 5/9) + 273.15 = ${r.toFixed(4)} K` };
  }
  const f = (c * 9) / 5 + 32;
  return { result: f, formula: `°F = ((${value} − 273.15) × 9/5) + 32 = ${f.toFixed(4)} °F` };
}

function getLinearList(cat: UnitCategory): LinearUnitDef[] {
  if (cat === 'length') return LENGTH_UNITS;
  if (cat === 'weight') return WEIGHT_UNITS;
  return CURRENCY_UNITS;
}

export const UnitConverterCalculatorTool: React.FC = () => {
  const [category, setCategory] = useState<UnitCategory>('length');
  const [amount, setAmount] = useState(10);
  const [fromUnit, setFromUnit] = useState('km');
  const [toUnit, setToUnit] = useState('mi');
  const [copied, setCopied] = useState(false);
  const barCanvasRef = useRef<HTMLCanvasElement>(null);

  const switchCategory = (nextCat: UnitCategory) => {
    setCategory(nextCat);
    if (nextCat === 'length') {
      setFromUnit('km');
      setToUnit('mi');
    } else if (nextCat === 'weight') {
      setFromUnit('kg');
      setToUnit('lb');
    } else if (nextCat === 'temperature') {
      setFromUnit('C');
      setToUnit('F');
    } else {
      setFromUnit('USD');
      setToUnit('INR');
    }
  };

  const unitsMeta = useMemo(() => {
    if (category === 'temperature') return TEMP_UNITS;
    return getLinearList(category);
  }, [category]);

  const conversion = useMemo(() => {
    if (category === 'temperature') {
      const main = convertTemperature(amount, fromUnit, toUnit);
      const allRows = TEMP_UNITS.map((u) => {
        const res = convertTemperature(amount, fromUnit, u.id);
        return { id: u.id, label: u.label, symbol: u.symbol, value: res.result };
      });
      return {
        result: main.result,
        formula: main.formula,
        allRows,
        fromSymbol: TEMP_UNITS.find((u) => u.id === fromUnit)?.symbol || fromUnit,
        toSymbol: TEMP_UNITS.find((u) => u.id === toUnit)?.symbol || toUnit,
      };
    }

    const list = getLinearList(category);
    const fromDef = list.find((u) => u.id === fromUnit) || list[0];
    const toDef = list.find((u) => u.id === toUnit) || list[1];
    const factor = fromDef.toBase / toDef.toBase;
    const result = amount * factor;
    const formula = `${amount} ${fromDef.symbol} × ${factor.toPrecision(6)} = ${result.toFixed(6).replace(/\.?0+$/, '')} ${toDef.symbol}`;

    const allRows = list.map((u) => ({
      id: u.id,
      label: u.label,
      symbol: u.symbol,
      value: (amount * fromDef.toBase) / u.toBase,
    }));

    return {
      result,
      formula,
      allRows,
      fromSymbol: fromDef.symbol,
      toSymbol: toDef.symbol,
    };
  }, [category, amount, fromUnit, toUnit]);

  useEffect(() => {
    setCopied(false);
    if (!barCanvasRef.current) return;
    const topBars = conversion.allRows.slice(0, 4).map((row, i) => ({
      label: row.symbol,
      value: Math.abs(row.value),
      valueLabel: Math.abs(row.value) >= 1000 ? formatNum(row.value, 1) : row.value.toFixed(2),
      color: i === 0 ? '#0A1633' : i === 1 ? '#7C3AED' : i === 2 ? '#C9A227' : '#1E3A8A',
    }));
    drawBarComparisonCanvas(barCanvasRef.current, topBars, `Converted Scale (${category.toUpperCase()})`);
  }, [conversion.allRows, category]);

  const handleSwap = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
  };

  const handleCopy = async () => {
    const text = `${amount} ${conversion.fromSymbol} = ${conversion.result.toFixed(6).replace(/\.?0+$/, '')} ${conversion.toSymbol}\nFormula: ${conversion.formula}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadCsv = () => {
    downloadCsvReport(
      `unit-conversion-${category}-${fromUnit}-to-${toUnit}.csv`,
      ['Unit', 'Symbol', 'Converted Value'],
      conversion.allRows.map((r) => [r.label, r.symbol, r.value.toFixed(6)]),
    );
  };

  const handleDownloadPdf = async () => {
    await downloadPdfCalcReport({
      filename: `unit-conversion-${category}.pdf`,
      title: `Unit Converter Report (${category.toUpperCase()})`,
      subtitle: `${amount} ${conversion.fromSymbol} -> ${conversion.result.toFixed(4)} ${conversion.toSymbol}`,
      summaryRows: [
        ['Category', category.toUpperCase()],
        ['Input Value', `${amount} ${conversion.fromSymbol}`],
        ['Converted Result', `${conversion.result.toFixed(6).replace(/\.?0+$/, '')} ${conversion.toSymbol}`],
      ],
      formulaLines: [`Conversion Formula: ${conversion.formula}`],
      tableHeaders: ['Unit Name', 'Symbol', 'Equivalent Value'],
      tableRows: conversion.allRows.map((r) => [r.label, r.symbol, r.value.toFixed(4)]),
    });
  };

  const formattedResult = Number.isFinite(conversion.result)
    ? conversion.result.toFixed(4).replace(/\.?0+$/, '')
    : '0';

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      {/* Category Switcher */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            ['length', 'Length'],
            ['weight', 'Weight'],
            ['temperature', 'Temperature'],
            ['currency', 'Currency (Ref FX)'],
          ] as Array<[UnitCategory, string]>
        ).map(([catId, label]) => (
          <button
            key={catId}
            type="button"
            onClick={() => switchCategory(catId)}
            className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
              category === catId
                ? 'bg-[#0A1633] text-[#E5C158]'
                : 'bg-[#FAF8F3] text-[#0A1633] border border-[#0A1633]/15 hover:bg-gray-100'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Converter Inputs */}
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-5 space-y-4">
          <label className="block text-sm">
            <span className="font-semibold text-[#0A1633]">Enter Value</span>
            <input
              type="number"
              step="any"
              aria-label="Unit Input Value"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value) || 0)}
              className="mt-1.5 w-full h-11 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-base font-bold tabular-nums"
            />
          </label>

          <div className="grid grid-cols-[1fr_auto_1fr] gap-2 items-end">
            <label className="block text-xs">
              <span className="font-semibold text-[#0A1633]">From Unit</span>
              <select
                aria-label="From Unit"
                value={fromUnit}
                onChange={(e) => setFromUnit(e.target.value)}
                className="mt-1 w-full h-10 px-2.5 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
              >
                {unitsMeta.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.label} ({u.symbol})
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={handleSwap}
              aria-label="Swap Units"
              className="h-10 px-3 rounded-lg bg-[#0A1633] text-[#E5C158] hover:bg-[#13254D] cursor-pointer inline-flex items-center justify-center"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button>

            <label className="block text-xs">
              <span className="font-semibold text-[#0A1633]">To Unit</span>
              <select
                aria-label="To Unit"
                value={toUnit}
                onChange={(e) => setToUnit(e.target.value)}
                className="mt-1 w-full h-10 px-2.5 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
              >
                {unitsMeta.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.label} ({u.symbol})
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="rounded-xl bg-[#0A1633] text-white p-4">
            <p className="text-[11px] uppercase tracking-wider text-white/70 font-semibold">Converted Result</p>
            <p data-testid="unit-output" className="mt-1 text-2xl font-extrabold text-[#E5C158] tabular-nums">
              {formattedResult} {conversion.toSymbol}
            </p>
            <p className="text-xs text-white/75 mt-1">
              {amount} {conversion.fromSymbol} = {formattedResult} {conversion.toSymbol}
            </p>
          </div>
        </div>

        {/* Canvas Chart */}
        <div className="rounded-xl border border-[#0A1633]/12 bg-white p-4 flex flex-col items-center">
          <canvas ref={barCanvasRef} aria-label="Unit Conversion Comparison Chart" />
        </div>
      </div>

      {/* Formula */}
      <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2 text-xs text-[#0A1633]">
        <p className="font-bold text-sm">Exact Conversion Formula</p>
        <p data-testid="unit-formula" className="font-mono bg-white border border-[#0A1633]/10 rounded-lg px-3 py-2">
          {conversion.formula}
        </p>
        {category === 'currency' && (
          <p className="text-[11px] text-[#0A1633]/70">
            Note: Currency values use built-in reference benchmark exchange rates for instant offline calculation.
          </p>
        )}
      </div>

      {/* Actions */}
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
          onClick={handleDownloadCsv}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer"
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>Download Table CSV</span>
        </button>
        <button
          type="button"
          onClick={() => void handleDownloadPdf()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold cursor-pointer"
        >
          <FileText className="w-4 h-4" />
          <span>Download PDF Report</span>
        </button>
      </div>

      {/* All-Units Table */}
      <div className="space-y-2">
        <p className="text-sm font-bold text-[#0A1633]">
          All {category.charAt(0).toUpperCase() + category.slice(1)} Equivalents for {amount} {conversion.fromSymbol}
        </p>
        <div className="overflow-x-auto rounded-xl border border-[#0A1633]/12">
          <table className="w-full text-xs border-collapse tabular-nums">
            <thead className="bg-[#0A1633] text-[#E5C158]">
              <tr>
                <th className="px-3 py-2 text-left">Unit</th>
                <th className="px-3 py-2 text-left">Symbol</th>
                <th className="px-3 py-2 text-right">Converted Value</th>
              </tr>
            </thead>
            <tbody>
              {conversion.allRows.map((row) => (
                <tr key={row.id} className="odd:bg-white even:bg-[#FAF8F3] border-t border-[#0A1633]/10">
                  <td className="px-3 py-1.5 font-semibold text-[#0A1633]">{row.label}</td>
                  <td className="px-3 py-1.5 text-[#7C3AED] font-bold">{row.symbol}</td>
                  <td className="px-3 py-1.5 text-right font-bold text-[#0A1633]">
                    {row.value.toFixed(6).replace(/\.?0+$/, '')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

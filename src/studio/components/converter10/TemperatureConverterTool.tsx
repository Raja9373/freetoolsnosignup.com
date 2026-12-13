import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, Check, Copy } from 'lucide-react';
import {
  TEMPERATURE_UNITS,
  convertTemperature,
  formatSmartNumber,
  getTemperatureFormulaText,
} from '../../engines/converter10Engine';

const TEMP_PRESETS = [
  { label: 'Absolute Zero', c: -273.15 },
  { label: 'Water Freezes', c: 0 },
  { label: 'Room Temp', c: 20 },
  { label: 'Human Body', c: 37 },
  { label: 'Water Boils', c: 100 },
];

export const TemperatureConverterTool: React.FC = () => {
  const [rawInput, setRawInput] = useState<string>('100');
  const [fromUnit, setFromUnit] = useState<string>('c');
  const [toUnit, setToUnit] = useState<string>('f');
  const [copied, setCopied] = useState(false);

  const numericValue = rawInput.trim() === '' ? NaN : Number(rawInput);
  const converted = useMemo(
    () => convertTemperature(numericValue, fromUnit, toUnit),
    [numericValue, fromUnit, toUnit],
  );

  const toMeta = TEMPERATURE_UNITS.find((u) => u.id === toUnit) || TEMPERATURE_UNITS[1];
  const formula = useMemo(
    () =>
      Number.isFinite(numericValue) && Number.isFinite(converted)
        ? getTemperatureFormulaText(numericValue, fromUnit, toUnit, converted)
        : 'Enter a valid temperature value.',
    [numericValue, converted, fromUnit, toUnit],
  );

  const allScales = useMemo(() => {
    if (!Number.isFinite(numericValue)) return [];
    return TEMPERATURE_UNITS.map((u) => ({
      unit: u,
      value: convertTemperature(numericValue, fromUnit, u.id),
    }));
  }, [numericValue, fromUnit]);

  const handleCopy = async () => {
    if (!Number.isFinite(converted)) return;
    await navigator.clipboard.writeText(`${formatSmartNumber(converted, 4)} ${toMeta.symbol}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-7 space-y-6">
      {/* Benchmark Presets */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-xs font-semibold text-[#0A1633]/60 mr-1">Quick Benchmarks:</span>
        {TEMP_PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => {
              setFromUnit('c');
              setRawInput(String(p.c));
            }}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#FAF8F3] text-[#0A1633] border border-[#0A1633]/12 hover:border-[#C9A227] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {p.label} ({p.c}°C)
          </button>
        ))}
      </div>

      {/* Main Converter Row */}
      <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-4 items-end">
        <div className="space-y-2">
          <label htmlFor="temp-input" className="block text-xs font-semibold text-[#0A1633]/70">
            Input Temperature
          </label>
          <input
            id="temp-input"
            type="number"
            step="any"
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] text-[#0A1633] text-lg font-mono font-bold tabular-nums focus:outline-none focus:border-[#7C3AED] focus:bg-white"
          />
          <select
            aria-label="From temperature scale"
            value={fromUnit}
            onChange={(e) => setFromUnit(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#0A1633]/15 bg-white text-sm font-semibold text-[#0A1633] focus:outline-none focus:border-[#7C3AED]"
          >
            {TEMPERATURE_UNITS.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label} ({u.symbol})
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-center md:pb-1">
          <button
            type="button"
            onClick={() => {
              setFromUnit(toUnit);
              setToUnit(fromUnit);
            }}
            aria-label="Swap temperature scales"
            className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#0A1633] text-[#C9A227] hover:bg-[#13244D] transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeftRight className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#0A1633]/70">Converted Temperature</span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#7C3AED] hover:text-[#6D28D9] cursor-pointer whitespace-nowrap shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <div
            data-testid="temp-result-value"
            className="w-full px-4 py-3 rounded-xl border border-[#C9A227]/40 bg-[#0A1633] text-white text-lg font-mono font-bold tabular-nums"
          >
            {formatSmartNumber(converted, 4)}{' '}
            <span className="text-[#C9A227] font-semibold">{toMeta.symbol}</span>
          </div>
          <select
            aria-label="To temperature scale"
            value={toUnit}
            onChange={(e) => setToUnit(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#0A1633]/15 bg-white text-sm font-semibold text-[#0A1633] focus:outline-none focus:border-[#7C3AED]"
          >
            {TEMPERATURE_UNITS.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label} ({u.symbol})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Formula Equation */}
      <div className="pt-3 border-t border-[#0A1633]/10 text-xs font-mono tabular-nums font-semibold text-[#0A1633]">
        Formula: {formula}
      </div>

      {/* All 4 Scales Instant Grid */}
      {allScales.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {allScales.map(({ unit, value }) => (
            <div
              key={unit.id}
              className={`p-3.5 rounded-xl border ${
                unit.id === toUnit
                  ? 'border-[#7C3AED]/40 bg-[#7C3AED]/5'
                  : 'border-[#0A1633]/10 bg-[#FAF8F3]'
              }`}
            >
              <div className="text-xs font-semibold text-[#0A1633]/65">{unit.label}</div>
              <div className="mt-1 text-lg font-mono font-bold tabular-nums text-[#0A1633]">
                {formatSmartNumber(value, 2)} {unit.symbol}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

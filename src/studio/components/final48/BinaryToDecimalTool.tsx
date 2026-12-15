import React, { useMemo, useState } from 'react';
import { AlertCircle, Binary, Check, Copy, Download } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './final48Export';

interface PlaceValueRow {
  bit: string;
  power: number;
  placeValue: string;
  contribution: string;
}

export const BinaryToDecimalTool: React.FC = () => {
  const [input, setInput] = useState<string>('101010');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const clean = input.replace(/[\s_]+/g, '');
    if (!clean) {
      return { valid: false, error: 'Enter a binary number using 0 and 1 digits.', clean: '' };
    }
    if (!/^[01]+$/.test(clean)) {
      return {
        valid: false,
        error: 'Invalid binary input: only digits 0 and 1 (with optional spaces) are allowed.',
        clean,
      };
    }
    if (clean.length > 64) {
      return {
        valid: false,
        error: 'Maximum 64 binary bits supported for the place-value breakdown table.',
        clean,
      };
    }

    const value = BigInt(`0b${clean}`);
    const decimal = value.toString(10);
    const octal = value.toString(8);
    const hex = value.toString(16).toUpperCase();

    const rows: PlaceValueRow[] = clean.split('').map((bit, idx) => {
      const power = clean.length - 1 - idx;
      const placeVal = 1n << BigInt(power);
      const contrib = bit === '1' ? placeVal : 0n;
      return {
        bit,
        power,
        placeValue: placeVal.toString(10),
        contribution: contrib.toString(10),
      };
    });

    const sumTerms = rows
      .filter((r) => r.bit === '1')
      .map((r) => r.placeValue);
    const formula = sumTerms.length > 0 ? `${sumTerms.join(' + ')} = ${decimal}` : '0';

    return {
      valid: true,
      error: '',
      clean,
      decimal,
      octal,
      hex,
      bits: clean.length,
      rows,
      formula,
    };
  }, [input]);

  const buildReport = () => {
    if (!calc.valid) return '';
    const lines = [
      `Binary Input: ${calc.clean} (${calc.bits} bits)`,
      `Decimal (Base 10): ${calc.decimal}`,
      `Octal (Base 8): ${calc.octal}`,
      `Hexadecimal (Base 16): 0x${calc.hex}`,
      `Formula: ${calc.formula}`,
      '',
      'Place Value Breakdown:',
      'Bit\tPower\tPlace Value\tContribution',
      ...calc.rows.map((r) => `${r.bit}\t2^${r.power}\t${r.placeValue}\t${r.contribution}`),
    ];
    return lines.join('\n');
  };

  const handleCopy = async () => {
    const report = buildReport();
    if (!report) return;
    if (await copyTextToClipboard(report)) setCopied(true);
  };

  const handleDownload = () => {
    const report = buildReport();
    if (!report) return;
    downloadTextFile('binary-to-decimal.txt', report);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Binary className="w-5 h-5 text-indigo-600" />
            Binary to Decimal, Octal & Hex Converter
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Validate binary (0/1) strings up to 64 bits and view exact Decimal, Octal, Hexadecimal conversions plus the complete place-value table.
          </p>
        </div>

        <div>
          <label htmlFor="b2d-in" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
            Binary Input (0 and 1 only)
          </label>
          <input
            id="b2d-in"
            type="text"
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setCopied(false);
            }}
            placeholder="e.g. 101010 or 1111 1111"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-mono text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
          {!calc.valid && (
            <p className="mt-2 text-xs font-medium text-rose-600 flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {calc.error}
            </p>
          )}
        </div>

        {calc.valid && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-4">
                <p className="text-[11px] font-semibold uppercase text-indigo-700">Decimal (Base 10)</p>
                <p
                  className="mt-1 text-2xl font-black font-mono text-indigo-950 break-all"
                  data-testid="b2d-decimal"
                >
                  {calc.decimal}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-[11px] font-semibold uppercase text-slate-500">Octal (Base 8)</p>
                <p className="mt-1 text-xl font-black font-mono text-slate-900 break-all" data-testid="b2d-octal">
                  {calc.octal}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-[11px] font-semibold uppercase text-slate-500">Hexadecimal (Base 16)</p>
                <p className="mt-1 text-xl font-black font-mono text-slate-900 break-all" data-testid="b2d-hex">
                  0x{calc.hex}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-mono text-slate-700">
              <span className="font-bold text-slate-900">Sum Formula: </span>
              {calc.formula}
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs" data-testid="b2d-table">
                <thead className="bg-slate-100 text-slate-700 uppercase">
                  <tr>
                    <th className="px-3 py-2 font-bold">Bit</th>
                    <th className="px-3 py-2 font-bold">Power of 2</th>
                    <th className="px-3 py-2 font-bold text-right">Place Value</th>
                    <th className="px-3 py-2 font-bold text-right">Contribution (Bit &times; Value)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white font-mono">
                  {calc.rows.map((r) => (
                    <tr key={r.power} className={r.bit === '1' ? 'bg-indigo-50/40' : ''}>
                      <td className="px-3 py-2 font-bold text-slate-900">{r.bit}</td>
                      <td className="px-3 py-2 text-slate-600">2^{r.power}</td>
                      <td className="px-3 py-2 text-right text-slate-700">{r.placeValue}</td>
                      <td className="px-3 py-2 text-right font-bold text-indigo-700">{r.contribution}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            disabled={!calc.valid}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied Results' : 'Copy Results'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            disabled={!calc.valid}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            Download .txt
          </button>
        </div>
      </div>
    </div>
  );
};

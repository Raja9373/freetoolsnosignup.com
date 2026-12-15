import React, { useMemo, useState } from 'react';
import { AlertCircle, Binary, Check, Copy, Download } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './final48Export';

interface DivisionStep {
  step: number;
  dividend: string;
  quotient: string;
  remainder: string;
}

function groupBinaryNibbles(bin: string): string {
  const paddedLen = Math.ceil(bin.length / 4) * 4;
  const padded = bin.padStart(paddedLen, '0');
  return padded.replace(/(.{4})(?=.)/g, '$1 ');
}

export const DecimalToBinaryTool: React.FC = () => {
  const [input, setInput] = useState<string>('42');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const clean = input.replace(/[\s,]+/g, '');
    if (!clean) {
      return { valid: false, error: 'Enter a non-negative whole decimal number (e.g. 42).' };
    }
    if (!/^\d+$/.test(clean)) {
      return {
        valid: false,
        error: 'Invalid decimal input: please enter digits 0–9 only (non-negative integers).',
      };
    }
    if (clean.length > 20) {
      return {
        valid: false,
        error: 'Please enter a decimal number with up to 20 digits.',
      };
    }

    const value = BigInt(clean);
    const binary = value.toString(2);
    const octal = value.toString(8);
    const hex = value.toString(16).toUpperCase();
    const groupedBinary = groupBinaryNibbles(binary);

    const steps: DivisionStep[] = [];
    if (value === 0n) {
      steps.push({ step: 1, dividend: '0', quotient: '0', remainder: '0' });
    } else {
      let current = value;
      let stepNum = 1;
      while (current > 0n) {
        const quotient = current / 2n;
        const remainder = current % 2n;
        steps.push({
          step: stepNum,
          dividend: current.toString(10),
          quotient: quotient.toString(10),
          remainder: remainder.toString(10),
        });
        current = quotient;
        stepNum += 1;
      }
    }

    return {
      valid: true,
      error: '',
      decimal: value.toString(10),
      binary,
      groupedBinary,
      octal,
      hex,
      bits: binary.length,
      steps,
    };
  }, [input]);

  const buildReport = () => {
    if (!calc.valid) return '';
    const lines = [
      `Decimal Input: ${calc.decimal}`,
      `Binary (Base 2): ${calc.binary} (${calc.bits} bits)`,
      `Binary (4-bit groups): ${calc.groupedBinary}`,
      `Octal (Base 8): ${calc.octal}`,
      `Hexadecimal (Base 16): 0x${calc.hex}`,
      '',
      'Divide-by-2 Steps (Read Remainders Bottom to Top):',
      'Step\tDividend ÷ 2\tQuotient\tRemainder',
      ...calc.steps.map((s) => `${s.step}\t${s.dividend} ÷ 2\t${s.quotient}\t${s.remainder}`),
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
    downloadTextFile('decimal-to-binary.txt', report);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Binary className="w-5 h-5 text-indigo-600" />
            Decimal to Binary, Octal & Hex Converter
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Convert any non-negative decimal integer to Binary, Octal, and Hexadecimal with a full step-by-step divide-by-2 remainder table.
          </p>
        </div>

        <div>
          <label htmlFor="d2b-in" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
            Decimal Number (Base 10)
          </label>
          <input
            id="d2b-in"
            type="text"
            inputMode="numeric"
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setCopied(false);
            }}
            placeholder="e.g. 42 or 255"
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
                <p className="text-[11px] font-semibold uppercase text-indigo-700">
                  Binary (Base 2 &middot; {calc.bits} bits)
                </p>
                <p
                  className="mt-1 text-2xl font-black font-mono text-indigo-950 break-all"
                  data-testid="d2b-binary"
                >
                  {calc.binary}
                </p>
                <p className="mt-1 text-[11px] font-mono text-indigo-700">
                  Grouped: {calc.groupedBinary}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-[11px] font-semibold uppercase text-slate-500">Octal (Base 8)</p>
                <p className="mt-1 text-xl font-black font-mono text-slate-900 break-all" data-testid="d2b-octal">
                  {calc.octal}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-[11px] font-semibold uppercase text-slate-500">Hexadecimal (Base 16)</p>
                <p className="mt-1 text-xl font-black font-mono text-slate-900 break-all" data-testid="d2b-hex">
                  0x{calc.hex}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-600">
                Divide-by-2 Steps (Read remainders from bottom to top &rarr;{' '}
                <span className="font-mono font-bold text-indigo-700">{calc.binary}</span>)
              </p>
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs" data-testid="d2b-table">
                  <thead className="bg-slate-100 text-slate-700 uppercase">
                    <tr>
                      <th className="px-3 py-2 font-bold">Step</th>
                      <th className="px-3 py-2 font-bold">Division</th>
                      <th className="px-3 py-2 font-bold text-right">Quotient</th>
                      <th className="px-3 py-2 font-bold text-right">Remainder (Bit)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white font-mono">
                    {calc.steps.map((s) => (
                      <tr key={s.step} className="hover:bg-slate-50">
                        <td className="px-3 py-2 text-slate-500">#{s.step}</td>
                        <td className="px-3 py-2 text-slate-800">{s.dividend} &divide; 2</td>
                        <td className="px-3 py-2 text-right text-slate-700">{s.quotient}</td>
                        <td className="px-3 py-2 text-right font-bold text-indigo-700">{s.remainder}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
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

import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Receipt } from 'lucide-react';
import {
  copyTextToClipboard,
  downloadTextFile,
  fmtCurrency,
} from './finance44Export';

const TIP_PRESETS = [10, 15, 20];

export const TipCalculatorTool: React.FC = () => {
  const [billStr, setBillStr] = useState<string>('1200');
  const [tipPctStr, setTipPctStr] = useState<string>('15');
  const [personsStr, setPersonsStr] = useState<string>('4');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const bill = parseFloat(billStr);
    const tipPct = parseFloat(tipPctStr);
    const persons = Math.round(parseFloat(personsStr));

    if (!Number.isFinite(bill) || bill < 0) return { error: 'Enter a valid bill amount (0 or higher).' };
    if (!Number.isFinite(tipPct) || tipPct < 0 || tipPct > 200) return { error: 'Enter a tip % between 0 and 200.' };
    if (!Number.isFinite(persons) || persons < 1 || persons > 100) {
      return { error: 'Enter number of people between 1 and 100.' };
    }

    const tipAmount = bill * (tipPct / 100);
    const total = bill + tipAmount;
    const perPerson = total / persons;
    const tipPerPerson = tipAmount / persons;
    const billPerPerson = bill / persons;

    return {
      error: null,
      bill,
      tipPct,
      persons,
      tipAmount,
      total,
      perPerson,
      tipPerPerson,
      billPerPerson,
    };
  }, [billStr, tipPctStr, personsStr]);

  const reportText = useMemo(() => {
    if (calc.error) return '';
    return [
      'Tip & Bill Split Summary',
      '========================',
      `Base Bill: ${fmtCurrency(calc.bill)}`,
      `Tip (${calc.tipPct}%): ${fmtCurrency(calc.tipAmount)}`,
      `Grand Total: ${fmtCurrency(calc.total)}`,
      `Split Between: ${calc.persons} person${calc.persons > 1 ? 's' : ''}`,
      '',
      `Total Per Person: ${fmtCurrency(calc.perPerson)}`,
      `(Bill Share: ${fmtCurrency(calc.billPerPerson)} + Tip Share: ${fmtCurrency(calc.tipPerPerson)})`,
    ].join('\n');
  }, [calc]);

  const handleCopy = async () => {
    if (!reportText) return;
    if (await copyTextToClipboard(reportText)) setCopied(true);
  };

  const handleDownload = () => {
    if (!reportText) return;
    downloadTextFile('tip-split-receipt.txt', reportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Receipt className="w-5 h-5 text-emerald-600" />
            Tip &amp; Bill Split Calculator
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Calculate tip amount, grand total, and exact per-person share with instant 10%, 15%, 20%, or custom tip percentages.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="tip-bill" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Bill Amount
            </label>
            <input
              id="tip-bill"
              type="number"
              step="any"
              value={billStr}
              onChange={(e) => {
                setBillStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="tip-pct" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Tip % (Preset or Custom)
            </label>
            <div className="flex gap-1.5 mb-2">
              {TIP_PRESETS.map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => {
                    setTipPctStr(String(pct));
                    setCopied(false);
                  }}
                  className={`flex-1 rounded-lg py-1.5 text-xs font-bold border transition-colors ${
                    parseFloat(tipPctStr) === pct
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {pct}%
                </button>
              ))}
            </div>
            <input
              id="tip-pct"
              type="number"
              step="0.5"
              value={tipPctStr}
              onChange={(e) => {
                setTipPctStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="tip-persons" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Split Persons
            </label>
            <input
              id="tip-persons"
              type="number"
              min="1"
              max="100"
              value={personsStr}
              onChange={(e) => {
                setPersonsStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        {calc.error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {calc.error}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase text-slate-600">Tip Amount ({calc.tipPct}%)</p>
                <p className="text-3xl font-extrabold text-slate-900" data-testid="tip-amount">
                  {fmtCurrency(calc.tipAmount)}
                </p>
                <p className="text-xs text-slate-500">{fmtCurrency(calc.tipPerPerson)} / person</p>
              </div>
              <div className="rounded-2xl border border-indigo-200 bg-indigo-50/80 p-4">
                <p className="text-xs font-bold uppercase text-indigo-700">Total Bill</p>
                <p className="text-3xl font-extrabold text-indigo-950" data-testid="tip-total">
                  {fmtCurrency(calc.total)}
                </p>
                <p className="text-xs text-indigo-800">Base {fmtCurrency(calc.bill)} + Tip</p>
              </div>
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4">
                <p className="text-xs font-bold uppercase text-emerald-700">Per Person ({calc.persons})</p>
                <p className="text-3xl font-extrabold text-emerald-950" data-testid="tip-per-person">
                  {fmtCurrency(calc.perPerson)}
                </p>
                <p className="text-xs text-emerald-800">
                  Bill {fmtCurrency(calc.billPerPerson)} + Tip {fmtCurrency(calc.tipPerPerson)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied Split' : 'Copy Split'}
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

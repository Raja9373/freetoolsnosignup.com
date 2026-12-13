import React, { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import {
  calculatePregnancyDueDate,
  PregnancyCalcMethod,
} from '../../engines/calculatorBatch10Engine';

function getDefaultLmpDateStr(): string {
  const d = new Date();
  d.setDate(d.getDate() - 84); // 12 weeks ago as realistic default
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const fmtLongDate = (d: Date) =>
  d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

export const PregnancyDueDateTool: React.FC = () => {
  const [method, setMethod] = useState<PregnancyCalcMethod>('lmp');
  const [dateStr, setDateStr] = useState<string>(() => getDefaultLmpDateStr());
  const [cycleLengthStr, setCycleLengthStr] = useState<string>('28');
  const [copied, setCopied] = useState(false);

  const res = useMemo(
    () => calculatePregnancyDueDate(dateStr, method, Number(cycleLengthStr) || 28),
    [dateStr, method, cycleLengthStr],
  );

  const handleCopy = async () => {
    if (!res) return;
    const text = [
      `Estimated Due Date: ${fmtLongDate(res.estimatedDueDate)}`,
      `Current Gestational Age: ${res.gestationalWeeks} weeks, ${res.gestationalDaysRemainder} days`,
      `Current Stage: ${res.trimesterLabel}`,
      `Days Remaining: ${res.daysRemaining} days`,
      `Estimated Conception Date: ${fmtLongDate(res.estimatedConceptionDate)}`,
    ].join('\n');
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      {/* Method Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#0A1633]/10">
        <div className="inline-flex flex-wrap p-1 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/12 gap-1">
          {[
            { id: 'lmp', label: 'Last Period (LMP)' },
            { id: 'conception', label: 'Conception Date' },
            { id: 'ivf3', label: 'IVF 3-Day Transfer' },
            { id: 'ivf5', label: 'IVF 5-Day Transfer' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setMethod(opt.id as PregnancyCalcMethod)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap ${
                method === opt.id ? 'bg-[#0A1633] text-white' : 'text-[#0A1633]/70'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 space-y-4">
          <div>
            <label htmlFor="preg-date" className="block text-xs font-bold text-[#0A1633] mb-1.5">
              {method === 'lmp'
                ? 'First Day of Last Menstrual Period (LMP)'
                : method === 'conception'
                  ? 'Estimated Conception Date'
                  : 'IVF Embryo Transfer Date'}
            </label>
            <input
              id="preg-date"
              data-testid="preg-date-input"
              type="date"
              value={dateStr}
              onChange={(e) => setDateStr(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] font-mono tabular-nums text-sm font-bold text-[#0A1633]"
            />
          </div>

          {method === 'lmp' && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="preg-cycle" className="text-xs font-bold text-[#0A1633]">
                  Average Cycle Length (Days)
                </label>
                <span className="font-mono tabular-nums text-xs font-bold text-[#7C3AED]">
                  {cycleLengthStr} days
                </span>
              </div>
              <input
                id="preg-cycle"
                data-testid="preg-cycle-input"
                type="range"
                min={21}
                max={35}
                step={1}
                value={Number(cycleLengthStr) || 28}
                onChange={(e) => setCycleLengthStr(e.target.value)}
                className="w-full accent-[#7C3AED] cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-[#0A1633]/60 font-mono">
                <span>21d</span>
                <span>28d (Standard)</span>
                <span>35d</span>
              </div>
            </div>
          )}

          {res && (
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-1.5 text-xs text-[#0A1633]/80">
              <div>
                Estimated Conception:{' '}
                <strong className="text-[#0A1633]">{fmtLongDate(res.estimatedConceptionDate)}</strong>
              </div>
              <div>
                Estimated Baby Size:{' '}
                <strong className="text-[#7C3AED]">{res.babySizeComparison}</strong>
              </div>
              <div className="text-[11px] text-[#0A1633]/60 pt-1">
                Calculated using Naegele&apos;s Rule (280 days from LMP adjusted for cycle length). For medical guidance, consult your OB/GYN.
              </div>
            </div>
          )}
        </div>

        {/* Result Hero & Trimester Progress */}
        {res && (
          <div className="lg:col-span-7 rounded-2xl bg-[#0A1633] text-white p-6 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs text-white/70">Estimated Due Date (40 Weeks)</div>
                  <div
                    data-testid="preg-due-date"
                    className="font-display text-2xl sm:text-3xl font-extrabold text-[#E5C158] mt-0.5"
                  >
                    {fmtLongDate(res.estimatedDueDate)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs text-white font-semibold cursor-pointer whitespace-nowrap"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-[#E5C158]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              <div className="grid grid-cols-3 gap-3 pt-3 border-t border-white/15">
                <div>
                  <div className="text-[11px] text-white/70">Current Week</div>
                  <div data-testid="preg-current-week" className="font-mono tabular-nums text-base sm:text-lg font-extrabold text-white">
                    {res.gestationalWeeks}w {res.gestationalDaysRemainder}d
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-white/70">Trimester</div>
                  <div data-testid="preg-trimester" className="text-sm sm:text-base font-extrabold text-[#E5C158]">
                    Trimester {res.trimester}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-white/70">Days Left</div>
                  <div className="font-mono tabular-nums text-base sm:text-lg font-extrabold text-emerald-300">
                    {res.daysRemaining} days
                  </div>
                </div>
              </div>
            </div>

            {/* 40-Week Trimester Progress Bar */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-white/80">
                <span>{res.trimesterLabel}</span>
                <span className="font-mono tabular-nums font-bold text-[#E5C158]">
                  {res.progressPct}% Complete
                </span>
              </div>
              <div className="w-full h-3 rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#7C3AED] to-[#E5C158]"
                  style={{ width: `${res.progressPct}%` }}
                />
              </div>
              <div className="grid grid-cols-3 text-[11px] text-white/60 font-mono">
                <span>T1 (W1–13)</span>
                <span className="text-center">T2 (W14–27)</span>
                <span className="text-right">T3 (W28–40)</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Pregnancy Milestones Schedule Table */}
      {res && (
        <div className="space-y-2 pt-2 border-t border-[#0A1633]/10">
          <h3 className="text-sm font-bold text-[#0A1633]">Trimester & Pregnancy Milestones Timeline</h3>
          <div className="overflow-x-auto rounded-xl border border-[#0A1633]/12">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-[#FAF8F3] border-b border-[#0A1633]/12 text-[#0A1633]/75">
                  <th className="py-2.5 px-3 font-bold">Week</th>
                  <th className="py-2.5 px-3 font-bold">Milestone</th>
                  <th className="py-2.5 px-3 font-bold">Trimester</th>
                  <th className="py-2.5 px-3 font-bold text-right">Estimated Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0A1633]/8">
                {res.milestones.map((m) => (
                  <tr
                    key={m.label}
                    className={m.reached ? 'bg-emerald-50/40' : 'hover:bg-[#FAF8F3]/70'}
                  >
                    <td className="py-2 px-3 font-mono tabular-nums font-bold text-[#7C3AED]">
                      {m.weekLabel}
                    </td>
                    <td className="py-2 px-3 font-semibold text-[#0A1633]">
                      {m.label} {m.reached ? '— Reached' : ''}
                    </td>
                    <td className="py-2 px-3 text-[#0A1633]/75">Trimester {m.trimester}</td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums font-semibold text-[#0A1633]">
                      {fmtLongDate(m.date)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

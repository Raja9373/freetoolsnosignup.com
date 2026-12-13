import React, { useMemo, useState } from 'react';
import { Cake, Check, Copy, AlertCircle } from 'lucide-react';
import { calculateExactAge } from '../../engines/converter10Engine';

function getTodayIso(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export const AgeCalculatorTool: React.FC = () => {
  const [dob, setDob] = useState<string>('1996-05-15');
  const [asOfDate, setAsOfDate] = useState<string>(() => getTodayIso());
  const [copied, setCopied] = useState(false);

  const age = useMemo(() => calculateExactAge(dob, asOfDate), [dob, asOfDate]);

  const handleCopy = async () => {
    if (!age) return;
    await navigator.clipboard.writeText(
      `Age: ${age.years} years, ${age.months} months, ${age.days} days (${age.totalDays.toLocaleString('en-US')} total days)`,
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-7 space-y-6">
      {/* Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="age-dob" className="block text-xs font-semibold text-[#0A1633]/70">
            Date of Birth (DOB)
          </label>
          <input
            id="age-dob"
            type="date"
            value={dob}
            onChange={(e) => setDob(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] text-sm font-mono font-semibold text-[#0A1633] focus:outline-none focus:border-[#7C3AED] focus:bg-white"
          />
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="age-asof" className="block text-xs font-semibold text-[#0A1633]/70">
              Calculate Age On Date
            </label>
            <button
              type="button"
              onClick={() => setAsOfDate(getTodayIso())}
              className="text-xs font-semibold text-[#7C3AED] hover:text-[#6D28D9] cursor-pointer"
            >
              Set to Today
            </button>
          </div>
          <input
            id="age-asof"
            type="date"
            value={asOfDate}
            onChange={(e) => setAsOfDate(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] text-sm font-mono font-semibold text-[#0A1633] focus:outline-none focus:border-[#7C3AED] focus:bg-white"
          />
        </div>
      </div>

      {!age ? (
        <div className="flex items-center gap-2.5 p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs font-medium text-amber-900">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>Date of Birth must be on or before the target date to calculate age.</span>
        </div>
      ) : (
        <>
          {/* Exact Age Focal Result */}
          <div className="rounded-xl bg-[#0A1633] text-white p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="text-xs font-medium text-[#C9A227]">Exact Chronological Age</div>
                <div
                  data-testid="age-result-value"
                  className="mt-1.5 flex flex-wrap items-baseline gap-x-4 gap-y-1 font-mono font-bold tabular-nums"
                >
                  <span>
                    <span className="text-3xl sm:text-4xl text-white">{age.years}</span>{' '}
                    <span className="text-sm font-sans font-medium text-white/75">years</span>
                  </span>
                  <span>
                    <span className="text-3xl sm:text-4xl text-[#C9A227]">{age.months}</span>{' '}
                    <span className="text-sm font-sans font-medium text-white/75">months</span>
                  </span>
                  <span>
                    <span className="text-3xl sm:text-4xl text-white">{age.days}</span>{' '}
                    <span className="text-sm font-sans font-medium text-white/75">days</span>
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-[#C9A227] cursor-pointer whitespace-nowrap shrink-0"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy Age'}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/15 text-xs text-white/80">
              <span>
                Born on a <strong className="text-white">{age.bornWeekday}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Cake className="w-3.5 h-3.5 text-[#C9A227]" />
                {age.isBirthdayToday ? (
                  <strong className="text-[#C9A227]">Happy Birthday today!</strong>
                ) : (
                  <span>
                    Next birthday in{' '}
                    <strong className="text-[#C9A227] font-mono tabular-nums">
                      {age.nextBirthdayMonths}m {age.nextBirthdayDays}d
                    </strong>{' '}
                    ({age.nextBirthdayTotalDays} days · {age.nextBirthdayWeekday})
                  </span>
                )}
              </span>
            </div>
          </div>

          {/* Lifetime Equivalent Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              { label: 'Total Months', val: age.totalMonths },
              { label: 'Total Weeks', val: age.totalWeeks },
              { label: 'Total Days', val: age.totalDays },
              { label: 'Total Hours', val: age.totalHours },
              { label: 'Total Minutes', val: age.totalMinutes },
            ].map((item) => (
              <div key={item.label} className="p-3.5 rounded-xl border border-[#0A1633]/10 bg-[#FAF8F3]">
                <div className="text-xs font-semibold text-[#0A1633]/60">{item.label}</div>
                <div className="mt-1 text-base sm:text-lg font-mono font-bold tabular-nums text-[#0A1633]">
                  {item.val.toLocaleString('en-US')}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, FileSpreadsheet, FileText } from 'lucide-react';
import {
  calculateExactAge,
  downloadCsvReport,
  downloadPdfCalcReport,
  drawPieCanvasChart,
  formatNum,
} from '../../engines/calcBatch19Engine';

function todayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const AgeCalculatorExactTool: React.FC = () => {
  const [dob, setDob] = useState('1995-06-15');
  const [asOfDate, setAsOfDate] = useState(() => todayIsoDate());
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const calc = useMemo(() => calculateExactAge(dob, asOfDate), [dob, asOfDate]);

  useEffect(() => {
    setCopied(false);
    if (!canvasRef.current) return;
    drawPieCanvasChart(
      canvasRef.current,
      [
        { label: 'Year Elapsed', value: Math.max(1, 365 - calc.daysToNextBirthday), color: '#0A1633' },
        { label: 'Until B-Day', value: Math.max(0, calc.daysToNextBirthday), color: '#E5C158' },
      ],
      'Next B-Day',
      calc.valid ? `${calc.daysToNextBirthday}d left` : '--',
    );
  }, [calc.daysToNextBirthday, calc.valid]);

  const handleCopy = async () => {
    if (!calc.valid) return;
    const txt = [
      `Date of Birth: ${dob}`,
      `Target Date: ${asOfDate}`,
      `Exact Age: ${calc.years} years, ${calc.months} months, ${calc.days} days`,
      `Total Days: ${calc.totalDays.toLocaleString()}`,
      `Total Hours: ${calc.totalHours.toLocaleString()}`,
      `Next Birthday: ${calc.daysToNextBirthday} days (${calc.nextBirthdayWeekday})`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(txt);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleCsv = () => {
    downloadCsvReport(
      `age-calculation-${dob}.csv`,
      ['Metric', 'Value'],
      [
        ['Date of Birth', dob],
        ['As Of Date', asOfDate],
        ['Exact Age', `${calc.years} years, ${calc.months} months, ${calc.days} days`],
        ['Total Weeks', calc.totalWeeks],
        ['Total Days', calc.totalDays],
        ['Total Hours', calc.totalHours],
        ['Total Minutes', calc.totalMinutes],
        ['Days to Next Birthday', calc.daysToNextBirthday],
        ['Next Birthday Day', calc.nextBirthdayWeekday],
      ],
    );
  };

  const handlePdf = async () => {
    await downloadPdfCalcReport({
      filename: `age-report-${dob}.pdf`,
      title: 'Exact Age Calculator Report',
      subtitle: `DOB ${dob} to ${asOfDate}`,
      summaryRows: [
        ['Exact Age', `${calc.years} Years, ${calc.months} Months, ${calc.days} Days`],
        ['Total Weeks Lived', formatNum(calc.totalWeeks, 0)],
        ['Total Days Lived', formatNum(calc.totalDays, 0)],
        ['Total Hours Lived', formatNum(calc.totalHours, 0)],
        ['Next Birthday Countdown', `${calc.daysToNextBirthday} days (${calc.nextBirthdayWeekday})`],
      ],
      formulaLines: [
        'Calendar Difference: Borrow exact month lengths (28/29/30/31) when Target Day < Birth Day.',
        `Total Days = floor((TargetTimestamp - BirthTimestamp) / 86,400,000) = ${calc.totalDays.toLocaleString()} days`,
        `Total Hours = Total Days x 24 = ${calc.totalHours.toLocaleString()} hours`,
      ],
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-5 space-y-4">
          <label className="block text-sm">
            <span className="font-semibold text-[#0A1633]">Date of Birth</span>
            <input
              type="date"
              aria-label="Date of Birth"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              className="mt-1.5 w-full h-11 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
            />
          </label>

          <label className="block text-sm">
            <span className="font-semibold text-[#0A1633]">Calculate Age On Date</span>
            <input
              type="date"
              aria-label="Target Date"
              value={asOfDate}
              onChange={(e) => setAsOfDate(e.target.value)}
              className="mt-1.5 w-full h-11 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
            />
          </label>

          {!calc.valid && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
              Date of birth must be on or before the target date.
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="rounded-xl bg-[#0A1633] text-white p-5">
            <p className="text-[11px] uppercase tracking-wider text-white/70 font-semibold">Exact Age</p>
            <p data-testid="age-exact" className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#E5C158] tabular-nums">
              {calc.valid ? `${calc.years} yrs, ${calc.months} mos, ${calc.days} days` : 'Invalid Date Range'}
            </p>
            {calc.valid && (
              <p className="mt-1.5 text-xs text-white/80">
                Next birthday in <strong className="text-[#E5C158]">{calc.daysToNextBirthday} days</strong> ({calc.nextBirthdayWeekday})
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3">
              <p className="text-[11px] font-semibold text-[#0A1633]/60">Total Days</p>
              <p data-testid="age-days" className="text-base font-extrabold text-[#0A1633] tabular-nums">
                {calc.totalDays.toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3">
              <p className="text-[11px] font-semibold text-[#0A1633]/60">Total Hours</p>
              <p data-testid="age-hours" className="text-base font-extrabold text-[#7C3AED] tabular-nums">
                {calc.totalHours.toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3">
              <p className="text-[11px] font-semibold text-[#0A1633]/60">Total Weeks</p>
              <p className="text-base font-extrabold text-[#0A1633] tabular-nums">
                {calc.totalWeeks.toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3">
              <p className="text-[11px] font-semibold text-[#0A1633]/60">Next B-Day</p>
              <p className="text-base font-extrabold text-[#16A34A] tabular-nums">
                {calc.daysToNextBirthday}d
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-white p-4 flex flex-col items-center">
            <p className="text-xs font-bold text-[#0A1633] self-start mb-1">Birthday Year Progress</p>
            <canvas ref={canvasRef} aria-label="Birthday Countdown Donut Chart" />
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2 text-xs text-[#0A1633]">
        <p className="font-bold text-sm">Formula &amp; Calendar Breakdown</p>
        <p className="font-mono bg-white border border-[#0A1633]/10 rounded-lg px-3 py-2">
          Total Days = floor((Target Date − DOB) ÷ 86,400,000 ms) | Total Hours = Total Days × 24
        </p>
        <ul className="list-disc pl-5 space-y-1 text-[#0A1633]/80">
          <li>Calendar Subtraction accounts for exact leap years and 28/29/30/31-day months.</li>
          <li>Lived: {calc.totalDays.toLocaleString()} days = {calc.totalHours.toLocaleString()} hours = {calc.totalMinutes.toLocaleString()} minutes.</li>
        </ul>
      </div>

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          disabled={!calc.valid}
          onClick={() => void handleCopy()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#0A1633]/20 bg-white hover:bg-gray-50 disabled:opacity-45 text-[#0A1633] text-xs font-bold cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Result Copied' : 'Copy Result'}</span>
        </button>
        <button
          type="button"
          disabled={!calc.valid}
          onClick={handleCsv}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-[#E5C158] text-xs font-bold cursor-pointer"
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>Download CSV</span>
        </button>
        <button
          type="button"
          disabled={!calc.valid}
          onClick={() => void handlePdf()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-45 text-white text-xs font-bold cursor-pointer"
        >
          <FileText className="w-4 h-4" />
          <span>Download PDF Report</span>
        </button>
      </div>
    </div>
  );
};

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeftRight, Check, Copy, FileSpreadsheet, FileText } from 'lucide-react';
import {
  calculateDateDifference,
  downloadCsvReport,
  downloadPdfCalcReport,
  drawPieCanvasChart,
} from '../../engines/calcBatch20Engine';

export const DateDifferenceCalculatorTool: React.FC = () => {
  const [startDate, setStartDate] = useState('2025-01-01');
  const [endDate, setEndDate] = useState('2026-12-31');
  const [includeEndDate, setIncludeEndDate] = useState(false);
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const calc = useMemo(
    () => calculateDateDifference(startDate, endDate, includeEndDate),
    [startDate, endDate, includeEndDate],
  );

  useEffect(() => {
    setCopied(false);
    if (!canvasRef.current) return;
    drawPieCanvasChart(
      canvasRef.current,
      [
        { label: 'Workdays', value: Math.max(0, calc.workingDays), color: '#0A1633' },
        { label: 'Weekends', value: Math.max(0, calc.weekendDays), color: '#E5C158' },
      ],
      'Total Days',
      calc.valid ? calc.totalDays.toLocaleString() : '--',
    );
  }, [calc.workingDays, calc.weekendDays, calc.totalDays, calc.valid]);

  const handleSwap = () => {
    setStartDate(endDate);
    setEndDate(startDate);
  };

  const handleCopy = async () => {
    if (!calc.valid) return;
    const txt = [
      `Start Date: ${startDate} | End Date: ${endDate}${includeEndDate ? ' (inclusive)' : ''}`,
      `Exact Span: ${calc.years} years, ${calc.months} months, ${calc.days} days`,
      `Total Days: ${calc.totalDays.toLocaleString()} (${calc.totalWeeks.toLocaleString()} weeks + ${calc.remainderDays} days)`,
      `Working Days (Mon–Fri): ${calc.workingDays.toLocaleString()} | Weekend Days: ${calc.weekendDays.toLocaleString()}`,
      `Countdown: ${calc.countdownLabel}`,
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
      `date-difference-${startDate}-to-${endDate}.csv`,
      ['Metric', 'Value'],
      [
        ['Start Date', startDate],
        ['End Date', endDate],
        ['Include End Date', includeEndDate ? 'Yes (+1 day)' : 'No'],
        ['Exact Difference', `${calc.years} years, ${calc.months} months, ${calc.days} days`],
        ['Total Days', calc.totalDays],
        ['Weeks + Days', `${calc.totalWeeks} weeks, ${calc.remainderDays} days`],
        ['Working Days (Mon-Fri)', calc.workingDays],
        ['Weekend Days (Sat-Sun)', calc.weekendDays],
        ['Total Hours', calc.totalHours],
        ['Countdown Status', calc.countdownLabel],
      ],
    );
  };

  const handlePdf = async () => {
    await downloadPdfCalcReport({
      filename: `date-difference-report.pdf`,
      title: 'Date Difference & Working Days Report',
      subtitle: `${startDate} to ${endDate}${includeEndDate ? ' (Inclusive)' : ''}`,
      summaryRows: [
        ['Start Date', startDate],
        ['End Date', endDate],
        ['Exact Calendar Span', `${calc.years} Years, ${calc.months} Months, ${calc.days} Days`],
        ['Total Days', calc.totalDays.toLocaleString()],
        ['Total Weeks', `${calc.totalWeeks.toLocaleString()} weeks and ${calc.remainderDays} days`],
        ['Working Days (Mon-Fri)', calc.workingDays.toLocaleString()],
        ['Weekend Days (Sat-Sun)', calc.weekendDays.toLocaleString()],
        ['Countdown Status', calc.countdownLabel],
      ],
      formulaLines: [
        'Total Days = round(|EndTimestamp - StartTimestamp| / 86,400,000) + (IncludeEnd ? 1 : 0)',
        `Working Days = (Full Weeks x 5) + Mon-Fri count in remaining ${calc.remainderDays} day(s) = ${calc.workingDays} workdays`,
      ],
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-5 space-y-4">
          <div className="grid grid-cols-[1fr_auto_1fr] gap-2 items-end">
            <label className="block text-sm">
              <span className="font-semibold text-[#0A1633]">Start Date</span>
              <input
                type="date"
                aria-label="Start Date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="mt-1.5 w-full h-11 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
              />
            </label>
            <button
              type="button"
              onClick={handleSwap}
              aria-label="Swap Dates"
              className="h-11 px-3 rounded-lg bg-[#0A1633] text-[#E5C158] hover:bg-[#13254D] cursor-pointer inline-flex items-center justify-center"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button>
            <label className="block text-sm">
              <span className="font-semibold text-[#0A1633]">End Date</span>
              <input
                type="date"
                aria-label="End Date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="mt-1.5 w-full h-11 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
              />
            </label>
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold text-[#0A1633] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={includeEndDate}
              onChange={(e) => setIncludeEndDate(e.target.checked)}
              className="w-4 h-4 accent-[#7C3AED]"
            />
            <span>Include End Date in duration count (+1 day)</span>
          </label>

          <div className="rounded-xl bg-[#0A1633] text-white p-4 space-y-1">
            <p className="text-[11px] uppercase tracking-wider text-white/70 font-semibold">Exact Date Difference</p>
            <p data-testid="datediff-span" className="text-2xl font-extrabold text-[#E5C158] tabular-nums">
              {calc.years} yrs, {calc.months} mos, {calc.days} days
            </p>
            <p className="text-xs text-white/80">{calc.countdownLabel}</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3">
              <p className="text-[11px] font-semibold text-[#0A1633]/60">Total Days</p>
              <p data-testid="datediff-days" className="text-lg font-extrabold text-[#0A1633] tabular-nums">
                {calc.totalDays.toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3">
              <p className="text-[11px] font-semibold text-[#0A1633]/60">Workdays</p>
              <p data-testid="datediff-workdays" className="text-lg font-extrabold text-[#16A34A] tabular-nums">
                {calc.workingDays.toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3">
              <p className="text-[11px] font-semibold text-[#0A1633]/60">Weekends</p>
              <p className="text-lg font-extrabold text-[#7C3AED] tabular-nums">
                {calc.weekendDays.toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3">
              <p className="text-[11px] font-semibold text-[#0A1633]/60">Weeks</p>
              <p className="text-lg font-extrabold text-[#0A1633] tabular-nums">
                {calc.totalWeeks}w {calc.remainderDays}d
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-white p-4 flex flex-col items-center">
            <p className="text-xs font-bold text-[#0A1633] self-start mb-1">Working Days vs Weekend Split</p>
            <canvas ref={canvasRef} aria-label="Working Days vs Weekend Donut Chart" />
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2 text-xs text-[#0A1633]">
        <p className="font-bold text-sm">Formula &amp; Calendar Breakdown</p>
        <p className="font-mono bg-white border border-[#0A1633]/10 rounded-lg px-3 py-2">
          Total Days = |End − Start| ÷ 86,400,000 ms {includeEndDate ? '+ 1' : ''} • Working Days = Mon–Fri count excluding Sat/Sun
        </p>
        <p className="text-[#0A1633]/80">
          {calc.totalDays.toLocaleString()} days = {calc.totalWeeks.toLocaleString()} weeks + {calc.remainderDays} days = {calc.totalHours.toLocaleString()} hours ({calc.workingDays.toLocaleString()} working days + {calc.weekendDays.toLocaleString()} weekend days).
        </p>
      </div>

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
          onClick={handleCsv}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer"
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>Download CSV</span>
        </button>
        <button
          type="button"
          onClick={() => void handlePdf()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold cursor-pointer"
        >
          <FileText className="w-4 h-4" />
          <span>Download PDF Report</span>
        </button>
      </div>
    </div>
  );
};

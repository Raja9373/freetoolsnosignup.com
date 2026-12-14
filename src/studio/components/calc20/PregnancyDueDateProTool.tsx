import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, FileSpreadsheet, FileText } from 'lucide-react';
import {
  calculatePregnancyTimeline,
  downloadCsvReport,
  downloadPdfCalcReport,
  drawPieCanvasChart,
} from '../../engines/calcBatch20Engine';

function todayIso(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export const PregnancyDueDateProTool: React.FC = () => {
  const [lmpDate, setLmpDate] = useState('2026-01-01');
  const [cycleLength, setCycleLength] = useState(28);
  const [asOfDate, setAsOfDate] = useState(() => todayIso());
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const calc = useMemo(
    () => calculatePregnancyTimeline(lmpDate, cycleLength, asOfDate),
    [lmpDate, cycleLength, asOfDate],
  );

  useEffect(() => {
    setCopied(false);
    if (!canvasRef.current) return;
    drawPieCanvasChart(
      canvasRef.current,
      [
        { label: 'Completed', value: Math.max(1, calc.daysElapsed), color: '#7C3AED' },
        { label: 'Remaining', value: Math.max(0, calc.daysRemaining), color: '#E5C158' },
      ],
      'Gestation',
      calc.valid ? `${calc.weeksCompleted}w ${calc.extraDays}d` : '--',
    );
  }, [calc.daysElapsed, calc.daysRemaining, calc.weeksCompleted, calc.extraDays, calc.valid]);

  const handleCopy = async () => {
    if (!calc.valid) return;
    const txt = [
      `LMP Date: ${lmpDate} (Cycle: ${cycleLength} days)`,
      `Estimated Due Date (EDD): ${calc.dueDateFormatted} (${calc.dueDateIso})`,
      `Gestational Age (${asOfDate}): ${calc.weeksCompleted} weeks, ${calc.extraDays} days (${calc.currentTrimester})`,
      `Trimester 1 Ends: ${calc.trimester1End} | Trimester 2: ${calc.trimester2Start} – ${calc.trimester2End} | Trimester 3 Starts: ${calc.trimester3Start}`,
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
      `pregnancy-timeline-${lmpDate}.csv`,
      ['Milestone / Trimester', 'Week Range', 'Dates', 'Clinical Notes'],
      calc.milestones.map((m) => [m.stage, m.weekRange, m.dateRange, m.notes]),
    );
  };

  const handlePdf = async () => {
    await downloadPdfCalcReport({
      filename: `pregnancy-due-date-timeline.pdf`,
      title: 'Pregnancy Due Date & Trimester Timeline Report',
      subtitle: `LMP ${lmpDate} | Cycle Length ${cycleLength} days | EDD ${calc.dueDateFormatted}`,
      summaryRows: [
        ['Last Menstrual Period (LMP)', calc.lmpFormatted],
        ['Cycle Length Adjustment', `${cycleLength} days (${cycleLength - 28 >= 0 ? '+' : ''}${cycleLength - 28} days)`],
        ['Estimated Conception Date', calc.conceptionFormatted],
        ['Estimated Due Date (EDD)', `${calc.dueDateFormatted} (${calc.dueDateIso})`],
        ['Current Gestational Age', `${calc.weeksCompleted} weeks, ${calc.extraDays} days (${calc.currentTrimester})`],
        ['Days Remaining Until Due Date', `${calc.daysRemaining} days`],
      ],
      formulaLines: [
        "Naegele's Rule (Cycle-Adjusted): EDD = LMP + 280 days + (CycleLength - 28) days",
        `Step: ${lmpDate} + ${280 + (cycleLength - 28)} days = ${calc.dueDateIso} (${calc.dueDateFormatted})`,
      ],
      tableHeaders: ['Stage', 'Weeks', 'Date Window'],
      tableRows: calc.milestones.map((m) => [m.stage, m.weekRange, m.dateRange]),
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-5 space-y-4">
          <label className="block text-sm">
            <span className="font-semibold text-[#0A1633]">First Day of Last Menstrual Period (LMP)</span>
            <input
              type="date"
              aria-label="LMP Date"
              value={lmpDate}
              onChange={(e) => setLmpDate(e.target.value)}
              className="mt-1.5 w-full h-11 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
            />
          </label>

          <label className="block text-sm">
            <div className="flex justify-between font-semibold text-[#0A1633]">
              <span>Average Menstrual Cycle Length (Days)</span>
              <span className="tabular-nums text-[#7C3AED]">{cycleLength} days</span>
            </div>
            <input
              type="number"
              min={21}
              max={42}
              aria-label="Cycle Length Days"
              value={cycleLength}
              onChange={(e) => setCycleLength(Math.max(21, Math.min(42, Number(e.target.value) || 28)))}
              className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
            />
            <input
              type="range"
              min={21}
              max={35}
              value={Math.min(35, cycleLength)}
              onChange={(e) => setCycleLength(Number(e.target.value))}
              className="mt-2 w-full accent-[#7C3AED]"
            />
          </label>

          <label className="block text-sm">
            <span className="font-semibold text-[#0A1633]">Check Progress On Date</span>
            <input
              type="date"
              aria-label="Pregnancy Reference Date"
              value={asOfDate}
              onChange={(e) => setAsOfDate(e.target.value)}
              className="mt-1.5 w-full h-11 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
            />
          </label>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl bg-[#0A1633] text-white p-4">
              <p className="text-[11px] uppercase tracking-wider text-white/70 font-semibold">Estimated Due Date</p>
              <p data-testid="preg-edd" className="mt-1 text-xl font-extrabold text-[#E5C158]">
                {calc.dueDateFormatted}
              </p>
              <p data-testid="preg-edd-iso" className="text-[11px] text-white/75 tabular-nums mt-0.5">
                ISO: {calc.dueDateIso}
              </p>
            </div>
            <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
              <p className="text-[11px] uppercase tracking-wider text-[#0A1633]/60 font-semibold">Weeks Completed</p>
              <p data-testid="preg-weeks" className="mt-1 text-xl font-extrabold text-[#7C3AED] tabular-nums">
                {calc.weeksCompleted} wks, {calc.extraDays} days
              </p>
              <p data-testid="preg-trimester" className="text-xs font-bold text-[#0A1633] mt-0.5">
                {calc.currentTrimester}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#0A1633]/12 bg-white p-4 flex flex-col items-center">
            <p className="text-xs font-bold text-[#0A1633] self-start mb-1">
              Gestation Progress ({calc.progressPct.toFixed(1)}% • {calc.daysRemaining} days left)
            </p>
            <canvas ref={canvasRef} aria-label="Pregnancy Progress Donut Chart" />
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2 text-xs text-[#0A1633]">
        <p className="font-bold text-sm">Formula (Cycle-Adjusted Naegele&apos;s Rule)</p>
        <p className="font-mono bg-white border border-[#0A1633]/10 rounded-lg px-3 py-2">
          EDD = LMP Date + 280 days + (Cycle Length − 28) days
        </p>
        <p className="text-[#0A1633]/80">
          {lmpDate} + {280 + (cycleLength - 28)} days = <strong>{calc.dueDateFormatted}</strong> (Est. Conception: {calc.conceptionFormatted}). For medical decisions, always confirm with your OB-GYN ultrasound dating.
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
          <span>Download Timeline CSV</span>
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

      <div className="space-y-2">
        <p className="text-sm font-bold text-[#0A1633]">Trimester Dates &amp; Pregnancy Milestone Timeline</p>
        <div className="overflow-x-auto rounded-xl border border-[#0A1633]/12">
          <table className="w-full text-xs border-collapse">
            <thead className="bg-[#0A1633] text-[#E5C158]">
              <tr>
                <th className="px-3 py-2 text-left">Stage</th>
                <th className="px-3 py-2 text-left">Weeks</th>
                <th className="px-3 py-2 text-left">Date Window</th>
                <th className="px-3 py-2 text-left">Key Milestones</th>
              </tr>
            </thead>
            <tbody>
              {calc.milestones.map((m) => (
                <tr key={m.stage} className="odd:bg-white even:bg-[#FAF8F3] border-t border-[#0A1633]/10">
                  <td className="px-3 py-2 font-bold text-[#0A1633]">{m.stage}</td>
                  <td className="px-3 py-2 text-[#7C3AED] font-semibold">{m.weekRange}</td>
                  <td className="px-3 py-2 font-medium">{m.dateRange}</td>
                  <td className="px-3 py-2 text-[#0A1633]/75">{m.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

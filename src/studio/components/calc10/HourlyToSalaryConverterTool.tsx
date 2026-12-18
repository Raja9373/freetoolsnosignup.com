import React, { useState } from 'react';
import { DollarSign, Clock, Copy, Check, Download } from 'lucide-react';

export const HourlyToSalaryConverterTool: React.FC = () => {
  const [hourlyRate, setHourlyRate] = useState<number>(35);
  const [hoursPerWeek, setHoursPerWeek] = useState<number>(40);
  const [weeksPerYear, setWeeksPerYear] = useState<number>(50);
  const [copied, setCopied] = useState(false);

  const annualSalary = hourlyRate * hoursPerWeek * weeksPerYear;
  const monthlySalary = annualSalary / 12;
  const weeklySalary = hourlyRate * hoursPerWeek;
  const dailySalary = weeklySalary / 5;

  const handleCopy = () => {
    navigator.clipboard.writeText(`Hourly to Salary Breakdown:\nHourly: $${hourlyRate}/hr\nAnnual: $${annualSalary.toLocaleString()}\nMonthly: $${monthlySalary.toLocaleString()}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([
      `HOURLY TO SALARY CONVERSION\n===============================\nHouly Rate: $${hourlyRate}\nHours/Week: ${hoursPerWeek}\nWeeks/Year: ${weeksPerYear}\n\nAnnual Salary: $${annualSalary.toLocaleString()}\nMonthly Salary: $${monthlySalary.toLocaleString()}\nWeekly Salary: $${weeklySalary.toLocaleString()}\nDaily Salary: $${dailySalary.toLocaleString()}\n`
    ], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'hourly-salary-conversion.txt';
    a.click();
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-[#0A1633]">Hourly to Salary Converter</h2>
        <p className="text-xs text-[#0A1633]/70 mt-1">
          Convert hourly wages into weekly, monthly, and annual salaries based on your work schedule.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#0A1633] mb-1">Hourly Rate ($)</label>
            <input
              type="number"
              value={hourlyRate}
              onChange={(e) => setHourlyRate(Number(e.target.value))}
              className="w-full p-3 rounded-xl border border-[#0A1633]/20 text-sm focus:outline-none focus:border-[#C9A227]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#0A1633] mb-1">Hours Per Week</label>
            <input
              type="number"
              value={hoursPerWeek}
              onChange={(e) => setHoursPerWeek(Number(e.target.value))}
              className="w-full p-3 rounded-xl border border-[#0A1633]/20 text-sm focus:outline-none focus:border-[#C9A227]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#0A1633] mb-1">Weeks Worked Per Year</label>
            <input
              type="number"
              value={weeksPerYear}
              onChange={(e) => setWeeksPerYear(Number(e.target.value))}
              className="w-full p-3 rounded-xl border border-[#0A1633]/20 text-sm focus:outline-none focus:border-[#C9A227]"
            />
          </div>
        </div>

        <div className="bg-[#FAF8F3] p-6 rounded-2xl border border-[#0A1633]/15 flex flex-col justify-between space-y-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#0A1633]/60">Estimated Annual Salary</span>
            <p className="text-3xl sm:text-4xl font-extrabold text-[#0A1633] mt-1">${annualSalary.toLocaleString()}</p>
          </div>

          <div className="space-y-2 border-t border-[#0A1633]/10 pt-4 text-xs">
            <div className="flex justify-between">
              <span className="text-[#0A1633]/70">Monthly Salary:</span>
              <span className="font-bold text-[#0A1633]">${monthlySalary.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#0A1633]/70">Weekly Salary:</span>
              <span className="font-bold text-[#0A1633]">${weeklySalary.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#0A1633]/70">Daily Salary (5 days):</span>
              <span className="font-bold text-[#0A1633]">${dailySalary.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <button
              type="button"
              onClick={handleCopy}
              className="flex-1 flex items-center justify-center gap-1.5 py-3 rounded-xl bg-[#0A1633] text-white font-bold text-xs cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />} {copied ? 'Copied' : 'Copy'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="flex-1 flex items-center justify-center gap-1.5 py-3 rounded-xl bg-[#C9A227] text-[#0A1633] font-bold text-xs cursor-pointer"
            >
              <Download className="w-4 h-4" /> Download Report
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

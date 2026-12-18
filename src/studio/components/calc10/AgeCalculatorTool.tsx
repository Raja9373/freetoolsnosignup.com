import React, { useState } from 'react';
import { Calendar, Clock, Copy, Check, Download } from 'lucide-react';

export const AgeCalculatorTool: React.FC = () => {
  const [dob, setDob] = useState<string>('1995-06-15');
  const [copied, setCopied] = useState(false);

  const birthDate = new Date(dob);
  const today = new Date();

  let years = today.getFullYear() - birthDate.getFullYear();
  let months = today.getMonth() - birthDate.getMonth();
  let days = today.getDate() - birthDate.getDate();

  if (days < 0) {
    months--;
    const prevMonth = new Date(today.getFullYear(), today.getMonth(), 0);
    days += prevMonth.getDate();
  }
  if (months < 0) {
    years--;
    months += 12;
  }

  const diffTime = Math.abs(today.getTime() - birthDate.getTime());
  const totalDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  const totalHours = totalDays * 24;

  // Next birthday calculation
  const nextBday = new Date(today.getFullYear(), birthDate.getMonth(), birthDate.getDate());
  if (nextBday < today) {
    nextBday.setFullYear(today.getFullYear() + 1);
  }
  const nextBdayDays = Math.ceil((nextBday.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  const handleCopy = () => {
    navigator.clipboard.writeText(`Age Calculation Result:\n${years} years, ${months} months, ${days} days (${totalDays.toLocaleString()} total days)`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([
      `AGE CALCULATOR REPORT\n=====================\nDate of Birth: ${dob}\nCurrent Date: ${today.toISOString().split('T')[0]}\n\nExact Age: ${years} Years, ${months} Months, ${days} Days\nTotal Days Lived: ${totalDays.toLocaleString()}\nTotal Hours Lived: ${totalHours.toLocaleString()}\nDays Until Next Birthday: ${nextBdayDays}\n`
    ], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'age-calculation.txt';
    a.click();
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-[#0A1633]">Age Calculator</h2>
        <p className="text-xs text-[#0A1633]/70 mt-1">
          Calculate your exact age in years, months, days, total hours, and countdown to your next birthday.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#0A1633] mb-1">Date of Birth</label>
            <input
              type="date"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              className="w-full p-3 rounded-xl border border-[#0A1633]/20 text-sm focus:outline-none focus:border-[#C9A227] bg-white"
            />
          </div>
        </div>

        <div className="bg-[#FAF8F3] p-6 rounded-2xl border border-[#0A1633]/15 flex flex-col justify-between space-y-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#0A1633]/60">Your Exact Age</span>
            <p className="text-3xl sm:text-4xl font-extrabold text-[#0A1633] mt-1">
              {years} Years, {months} Mos, {days} Days
            </p>
          </div>

          <div className="space-y-2 border-t border-[#0A1633]/10 pt-4 text-xs">
            <div className="flex justify-between">
              <span className="text-[#0A1633]/70">Total Days Lived:</span>
              <span className="font-bold text-[#0A1633]">{totalDays.toLocaleString()} days</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#0A1633]/70">Total Hours Lived:</span>
              <span className="font-bold text-[#0A1633]">{totalHours.toLocaleString()} hours</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#0A1633]/70">Next Birthday In:</span>
              <span className="font-bold text-[#7C3AED]">{nextBdayDays} days</span>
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

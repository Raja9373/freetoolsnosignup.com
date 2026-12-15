import React, { useEffect, useMemo, useState } from 'react';
import { Cake, Check, Copy, Download } from 'lucide-react';
import {
  copyTextToClipboard,
  diffCalendarYMD,
  downloadTextFile,
  formatReadableDateUTC,
  getTodayIsoLocal,
  getWeekdayUTC,
  parseIsoDateUTC,
} from './date36Export';

const PLANETS = [
  { name: 'Mercury', orbitalDays: 87.969, note: 'Fastest orbit (~88 Earth days)' },
  { name: 'Venus', orbitalDays: 224.701, note: 'Second planet (~225 Earth days)' },
  { name: 'Mars', orbitalDays: 686.98, note: 'Red planet (~687 Earth days)' },
  { name: 'Jupiter', orbitalDays: 4332.59, note: 'Gas giant (~11.86 Earth years)' },
  { name: 'Saturn', orbitalDays: 10759.22, note: 'Ringed planet (~29.45 Earth years)' },
];

export const AgeCalculatorAdvancedTool: React.FC = () => {
  const [dobIso, setDobIso] = useState<string>('1995-06-15');
  const [asOfIso, setAsOfIso] = useState<string>(getTodayIsoLocal);
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const dob = parseIsoDateUTC(dobIso);
    const ref = parseIsoDateUTC(asOfIso);
    if (!dob || !ref || dob.getTime() > ref.getTime()) {
      return { valid: false as const };
    }

    const ymd = diffCalendarYMD(dob, ref);
    const totalDays = Math.round((ref.getTime() - dob.getTime()) / 86400000);
    const totalHours = totalDays * 24;
    const totalMinutes = totalHours * 60;
    const dayOfWeekBorn = getWeekdayUTC(dob);

    // Next birthday calculation (handles Feb 29 on non-leap years as Feb 28)
    const dobM = dob.getUTCMonth();
    const dobD = dob.getUTCDate();
    const makeBday = (year: number) => {
      const lastDay = new Date(Date.UTC(year, dobM + 1, 0)).getUTCDate();
      return new Date(Date.UTC(year, dobM, Math.min(dobD, lastDay)));
    };
    let nextBday = makeBday(ref.getUTCFullYear());
    if (nextBday.getTime() <= ref.getTime()) {
      nextBday = makeBday(ref.getUTCFullYear() + 1);
    }
    const daysToNextBirthday = Math.round((nextBday.getTime() - ref.getTime()) / 86400000);
    const isBirthdayToday =
      dobM === ref.getUTCMonth() && Math.min(dobD, new Date(Date.UTC(ref.getUTCFullYear(), dobM + 1, 0)).getUTCDate()) === ref.getUTCDate();

    const planetAges = PLANETS.map((p) => ({
      ...p,
      years: totalDays / p.orbitalDays,
    }));

    return {
      valid: true as const,
      dob,
      ref,
      ymd,
      totalDays,
      totalHours,
      totalMinutes,
      dayOfWeekBorn,
      nextBday,
      daysToNextBirthday: isBirthdayToday ? 0 : daysToNextBirthday,
      isBirthdayToday,
      planetAges,
    };
  }, [dobIso, asOfIso]);

  useEffect(() => {
    setCopied(false);
  }, [calc]);

  const buildReport = () => {
    if (!calc.valid) return 'Please enter a Date of Birth on or before the reference date.';
    return [
      'ADVANCED AGE REPORT',
      `Date of Birth: ${dobIso} (${formatReadableDateUTC(calc.dob)} — Born on a ${calc.dayOfWeekBorn})`,
      `Calculated As Of: ${asOfIso}`,
      `Exact Age: ${calc.ymd.years} years, ${calc.ymd.months} months, ${calc.ymd.days} days`,
      `Total Days Lived: ${calc.totalDays.toLocaleString()} days`,
      `Total Hours Lived: ${calc.totalHours.toLocaleString()} hours`,
      `Total Minutes Lived: ${calc.totalMinutes.toLocaleString()} minutes`,
      `Next Birthday: ${formatReadableDateUTC(calc.nextBday)} (${calc.daysToNextBirthday} days away)`,
      '',
      'FUN AGE ON OTHER PLANETS:',
      ...calc.planetAges.map((p) => `- ${p.name}: ${p.years.toFixed(2)} ${p.name} years (${p.note})`),
    ].join('\n');
  };

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(buildReport());
    setCopied(ok);
  };

  const handleDownloadTxt = () => {
    downloadTextFile('advanced-age-report.txt', buildReport());
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <Cake className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Advanced Age Calculator</h2>
              <p className="text-xs text-slate-500">Exact Years/Months/Days, Total Days/Hours/Minutes, Next Birthday &amp; Planet Ages</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Result'}
            </button>
            <button
              type="button"
              onClick={handleDownloadTxt}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#132550]"
            >
              <Download className="h-4 w-4 text-[#E5C158]" />
              Download .TXT
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="age-dob" className="mb-1.5 block text-xs font-semibold text-slate-700">Date of Birth (DOB)</label>
            <input
              id="age-dob"
              type="date"
              value={dobIso}
              onChange={(e) => setDobIso(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="age-asof" className="mb-1.5 block text-xs font-semibold text-slate-700">Age At Date (Default: Today)</label>
            <input
              id="age-asof"
              type="date"
              value={asOfIso}
              onChange={(e) => setAsOfIso(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-[#0A1633]"
            />
          </div>
        </div>

        {!calc.valid && (
          <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
            Date of Birth must be on or before the target calculation date.
          </p>
        )}

        {calc.valid && (
          <>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-xl bg-[#0A1633] p-4 text-white">
                <p className="text-xs text-slate-300">Exact Age</p>
                <p data-testid="age-exact" className="mt-1 text-2xl font-extrabold text-[#E5C158]">
                  {calc.ymd.years} yrs, {calc.ymd.months} mos, {calc.ymd.days} d
                </p>
                <p className="mt-0.5 text-[11px] text-slate-300">Born on {calc.dayOfWeekBorn}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
                <p className="text-xs text-slate-600">Next Birthday In</p>
                <p data-testid="age-next-bday" className="mt-1 text-2xl font-extrabold text-[#16A34A]">
                  {calc.isBirthdayToday ? 'Today!' : `${calc.daysToNextBirthday} days`}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">{formatReadableDateUTC(calc.nextBday)}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
                <p className="text-xs text-slate-600">Day of Week Born</p>
                <p data-testid="age-weekday" className="mt-1 text-2xl font-extrabold text-[#0A1633]">
                  {calc.dayOfWeekBorn}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">{formatReadableDateUTC(calc.dob)}</p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-xs text-slate-500">Total Days</p>
                <p data-testid="age-total-days" className="text-lg font-extrabold text-[#0A1633]">
                  {calc.totalDays.toLocaleString()}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-xs text-slate-500">Total Hours</p>
                <p className="text-lg font-extrabold text-[#0A1633]">{calc.totalHours.toLocaleString()}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-xs text-slate-500">Total Minutes</p>
                <p className="text-lg font-extrabold text-[#0A1633]">{calc.totalMinutes.toLocaleString()}</p>
              </div>
            </div>
          </>
        )}
      </div>

      {calc.valid && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-3 text-sm font-bold text-[#0A1633]">Your Age on Other Planets (Orbital Years)</h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {calc.planetAges.map((p) => (
              <div key={p.name} className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-3.5 text-center">
                <p className="text-xs font-bold text-slate-600">{p.name}</p>
                <p className="mt-1 text-xl font-extrabold text-[#0A1633]">{p.years.toFixed(2)}</p>
                <p className="mt-0.5 text-[10px] text-slate-500">{p.name} yrs</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useEffect, useMemo, useState } from 'react';
import { Cake, Calendar, Check, Copy, Share2 } from 'lucide-react';
import { calculateBirthdayCountdown } from '../../engines/funBatch9Engine';

export const BirthdayCountdownTool: React.FC = () => {
  const [dob, setDob] = useState('1998-08-15');
  const [personName, setPersonName] = useState('');
  const [now, setNow] = useState(() => new Date());
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const data = useMemo(() => calculateBirthdayCountdown(dob, now), [dob, now]);

  const labelOwner = personName.trim() ? `${personName.trim()}'s` : 'My';
  const shareText = data.valid
    ? data.isBirthdayToday
      ? `Happy Birthday! Turning ${data.turningAge} today (${data.nextBirthdayDateLabel})!`
      : `${labelOwner} next birthday is in ${data.daysLeft}d ${data.hoursLeft}h ${data.minutesLeft}m ${data.secondsLeft}s (${data.nextBirthdayWeekday}, ${data.nextBirthdayDateLabel} — turning ${data.turningAge})!`
    : '';

  const handleCopy = async () => {
    if (!shareText) return;
    await navigator.clipboard.writeText(shareText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleShare = async () => {
    if (!shareText) return;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: 'Birthday Countdown', text: shareText });
        return;
      } catch {
        // Fallback to copy
      }
    }
    await handleCopy();
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#FAF8F3] p-4 rounded-xl border border-[#0A1633]/10">
        <label className="block text-xs">
          <span className="font-semibold text-[#0A1633]">Date of Birth</span>
          <input
            type="date"
            data-testid="bday-dob-input"
            value={dob}
            onChange={(e) => setDob(e.target.value)}
            max={new Date().toISOString().slice(0, 10)}
            className="mt-1 w-full h-11 px-3.5 rounded-lg border border-[#0A1633]/20 bg-white text-sm font-medium text-[#0A1633]"
          />
        </label>

        <label className="block text-xs">
          <span className="font-semibold text-[#0A1633]">Name (Optional)</span>
          <input
            type="text"
            value={personName}
            onChange={(e) => setPersonName(e.target.value)}
            placeholder="e.g. Maya"
            className="mt-1 w-full h-11 px-3.5 rounded-lg border border-[#0A1633]/20 bg-white text-sm text-[#0A1633]"
          />
        </label>
      </div>

      {!data.valid ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm font-semibold text-amber-900">
          Select a valid past Date of Birth above to start your live birthday countdown.
        </div>
      ) : (
        <>
          {/* Live Ticking Countdown Banner */}
          <div className="rounded-2xl bg-[#0A1633] text-white p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#E5C158]">
                  <Cake className="w-4 h-4" />
                  <span>{data.isBirthdayToday ? 'Happy Birthday Today!' : 'Live Countdown to Next Birthday'}</span>
                </div>
                <h3 className="mt-1 font-display text-xl sm:text-2xl font-extrabold">
                  {data.isBirthdayToday
                    ? `Celebrating Age ${data.turningAge} Today!`
                    : `Turning ${data.turningAge} on ${data.nextBirthdayWeekday}, ${data.nextBirthdayDateLabel}`}
                </h3>
              </div>
              <span className="px-3 py-1.5 rounded-lg bg-[#7C3AED] text-white text-xs font-bold">
                Zodiac: {data.zodiacSign}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Days', value: data.daysLeft, testId: 'bday-days' },
                { label: 'Hours', value: data.hoursLeft, testId: 'bday-hours' },
                { label: 'Minutes', value: data.minutesLeft, testId: 'bday-minutes' },
                { label: 'Seconds', value: data.secondsLeft, testId: 'bday-seconds' },
              ].map((unit) => (
                <div
                  key={unit.label}
                  className="rounded-xl bg-white/8 border border-white/15 p-4 text-center"
                >
                  <div
                    data-testid={unit.testId}
                    className="text-3xl sm:text-4xl font-extrabold text-[#E5C158] tabular-nums"
                  >
                    {String(unit.value).padStart(2, '0')}
                  </div>
                  <div className="mt-1 text-xs font-bold uppercase tracking-wider text-white/70">
                    {unit.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Extra Life Milestones */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="rounded-xl bg-[#FAF8F3] border border-[#0A1633]/12 p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#0A1633]/60">
                Next Birthday Day
              </div>
              <div className="mt-1 text-lg font-extrabold text-[#0A1633] flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-[#7C3AED]" />
                <span>{data.nextBirthdayWeekday}</span>
              </div>
            </div>
            <div className="rounded-xl bg-[#FAF8F3] border border-[#0A1633]/12 p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#0A1633]/60">
                Upcoming Age
              </div>
              <div className="mt-1 text-lg font-extrabold text-[#0A1633] tabular-nums">
                {data.turningAge} Years Old
              </div>
            </div>
            <div className="rounded-xl bg-[#FAF8F3] border border-[#0A1633]/12 p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#0A1633]/60">
                Total Days Lived
              </div>
              <div className="mt-1 text-lg font-extrabold text-[#7C3AED] tabular-nums">
                {data.daysLived.toLocaleString()} Days
              </div>
            </div>
          </div>

          {/* Copy / Share */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-white text-xs sm:text-sm font-semibold cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-[#E5C158]" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copied Countdown!' : 'Copy Countdown'}</span>
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C9A227] hover:bg-[#B8911E] text-[#0A1633] text-xs sm:text-sm font-bold cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
              <span>Share Birthday Countdown</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
};

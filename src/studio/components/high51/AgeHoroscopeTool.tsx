import React, { useMemo, useState } from 'react';
import { Calendar, Check, Copy, Download, Sparkles } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './high51Export';

interface SignInfo {
  western: string;
  element: string;
  rashi: string;
  rashiEnglish: string;
  trait: string;
}

function getWesternAndVedicSign(month: number, day: number): SignInfo {
  const md = month * 100 + day;
  if (md >= 321 && md <= 419)
    return { western: 'Aries', element: 'Fire', rashi: 'Mesha (मेष)', rashiEnglish: 'Ram', trait: 'Energetic, bold, and natural initiator' };
  if (md >= 420 && md <= 520)
    return { western: 'Taurus', element: 'Earth', rashi: 'Vrishabha (वृषभ)', rashiEnglish: 'Bull', trait: 'Grounded, patient, and dependable' };
  if (md >= 521 && md <= 620)
    return { western: 'Gemini', element: 'Air', rashi: 'Mithuna (मिथुन)', rashiEnglish: 'Twins', trait: 'Curious, adaptable, and articulate' };
  if (md >= 621 && md <= 722)
    return { western: 'Cancer', element: 'Water', rashi: 'Karka (कर्क)', rashiEnglish: 'Crab', trait: 'Empathetic, protective, and intuitive' };
  if (md >= 723 && md <= 822)
    return { western: 'Leo', element: 'Fire', rashi: 'Simha (सिंह)', rashiEnglish: 'Lion', trait: 'Warm-hearted, expressive, and confident' };
  if (md >= 823 && md <= 922)
    return { western: 'Virgo', element: 'Earth', rashi: 'Kanya (कन्या)', rashiEnglish: 'Maiden', trait: 'Detail-focused, thoughtful, and helpful' };
  if (md >= 923 && md <= 1022)
    return { western: 'Libra', element: 'Air', rashi: 'Tula (तुला)', rashiEnglish: 'Scales', trait: 'Diplomatic, balanced, and creative' };
  if (md >= 1023 && md <= 1121)
    return { western: 'Scorpio', element: 'Water', rashi: 'Vrishchika (वृश्चिक)', rashiEnglish: 'Scorpion', trait: 'Focused, resourceful, and loyal' };
  if (md >= 1122 && md <= 1221)
    return { western: 'Sagittarius', element: 'Fire', rashi: 'Dhanu (धनु)', rashiEnglish: 'Archer', trait: 'Optimistic, adventurous, and curious' };
  if (md >= 1222 || md <= 119)
    return { western: 'Capricorn', element: 'Earth', rashi: 'Makara (मकर)', rashiEnglish: 'Sea-Goat', trait: 'Disciplined, steady, and goal-oriented' };
  if (md >= 120 && md <= 218)
    return { western: 'Aquarius', element: 'Air', rashi: 'Kumbha (कुम्भ)', rashiEnglish: 'Water Bearer', trait: 'Original, humanitarian, and inventive' };
  return { western: 'Pisces', element: 'Water', rashi: 'Meena (मीन)', rashiEnglish: 'Fish', trait: 'Imaginative, compassionate, and gentle' };
}

export const AgeHoroscopeTool: React.FC = () => {
  const [dob, setDob] = useState<string>('1998-08-15');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const match = dob.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) return { valid: false, error: 'Please select a valid date of birth.' };

    const y = Number(match[1]);
    const m = Number(match[2]);
    const d = Number(match[3]);
    const birth = new Date(y, m - 1, d);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    if (birth > today || y < 1900) {
      return { valid: false, error: 'Date of birth must be between 1900 and today.' };
    }

    let years = today.getFullYear() - birth.getFullYear();
    let months = today.getMonth() - birth.getMonth();
    let days = today.getDate() - birth.getDate();

    if (days < 0) {
      const prevMonthDays = new Date(today.getFullYear(), today.getMonth(), 0).getDate();
      days += prevMonthDays;
      months -= 1;
    }
    if (months < 0) {
      months += 12;
      years -= 1;
    }

    // Next birthday countdown
    let nextBday = new Date(today.getFullYear(), m - 1, d);
    if (nextBday < today) {
      nextBday = new Date(today.getFullYear() + 1, m - 1, d);
    }
    const msPerDay = 86400000;
    const daysToNextBirthday = Math.round((nextBday.getTime() - today.getTime()) / msPerDay);
    const totalDaysLived = Math.round((today.getTime() - birth.getTime()) / msPerDay);
    const sign = getWesternAndVedicSign(m, d);

    return {
      valid: true,
      error: '',
      years,
      months,
      days,
      daysToNextBirthday,
      totalDaysLived,
      sign,
    };
  }, [dob]);

  const buildReport = () => {
    if (!calc.valid) return '';
    return [
      'Age & Horoscope Summary (Fun & General Info Only)',
      `Date of Birth: ${dob}`,
      `Exact Age: ${calc.years} Years, ${calc.months} Months, ${calc.days} Days`,
      `Total Days Lived: ${calc.totalDaysLived?.toLocaleString('en-US')} days`,
      `Next Birthday Countdown: ${calc.daysToNextBirthday === 0 ? 'Happy Birthday Today!' : `${calc.daysToNextBirthday} days`}`,
      `Western Sun Sign: ${calc.sign?.western} (${calc.sign?.element} Element)`,
      `Vedic Rashi (Sun-Month Guide): ${calc.sign?.rashi} (${calc.sign?.rashiEnglish})`,
      `Personality Note: ${calc.sign?.trait}`,
    ].join('\n');
  };

  const handleCopy = async () => {
    const r = buildReport();
    if (!r) return;
    if (await copyTextToClipboard(r)) setCopied(true);
  };

  const handleDownload = () => {
    const r = buildReport();
    if (!r) return;
    downloadTextFile('age-and-horoscope.txt', r);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-indigo-600" />
            Age Calculator & Sun Sign / Vedic Rashi Finder
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Find your exact age in years, months, and days, next birthday countdown, Western zodiac sign, and Vedic Rashi guide from your birth date.
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-800">
          <Sparkles className="w-3.5 h-3.5" />
          Fun &amp; general information only (Rashi shown uses solar birth-month mapping; Moon Rashi depends on exact birth time).
        </div>

        <div className="max-w-xs">
          <label htmlFor="ah-dob" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
            Date of Birth
          </label>
          <input
            id="ah-dob"
            type="date"
            value={dob}
            onChange={(e) => {
              setDob(e.target.value);
              setCopied(false);
            }}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-mono text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        {!calc.valid && <p className="text-xs font-medium text-rose-600">{calc.error}</p>}

        {calc.valid && calc.sign && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-4">
                <p className="text-[11px] font-semibold uppercase text-indigo-700">Exact Age</p>
                <p className="mt-1 text-lg font-black text-indigo-950" data-testid="ah-age">
                  {calc.years}y {calc.months}m {calc.days}d
                </p>
                <p className="text-[11px] text-indigo-700">
                  {calc.totalDaysLived?.toLocaleString('en-US')} total days
                </p>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                <p className="text-[11px] font-semibold uppercase text-emerald-700">Next Birthday</p>
                <p className="mt-1 text-xl font-black font-mono text-emerald-950" data-testid="ah-countdown">
                  {calc.daysToNextBirthday === 0 ? 'Today!' : `${calc.daysToNextBirthday} days`}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-[11px] font-semibold uppercase text-slate-500">Western Zodiac</p>
                <p className="mt-1 text-xl font-black text-slate-900" data-testid="ah-zodiac">
                  {calc.sign.western}
                </p>
                <p className="text-[11px] text-slate-500">{calc.sign.element} Element</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-[11px] font-semibold uppercase text-slate-500">Vedic Rashi</p>
                <p className="mt-1 text-lg font-black text-slate-900" data-testid="ah-rashi">
                  {calc.sign.rashi}
                </p>
                <p className="text-[11px] text-slate-500">{calc.sign.rashiEnglish}</p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-700">
              <strong>Fun Trait Snapshot:</strong> {calc.sign.trait}.
            </div>
          </>
        )}

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            disabled={!calc.valid}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied Summary' : 'Copy Summary'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            disabled={!calc.valid}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            Download .txt
          </button>
        </div>
      </div>
    </div>
  );
};

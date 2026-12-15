import React, { useEffect, useMemo, useState } from 'react';
import { CalendarClock, Check, Copy, Download } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './edu38Export';

function getDefaultFutureDateInput(daysAhead: number): string {
  const d = new Date(Date.now() + daysAhead * 86400000);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function parseExamTimestamp(dateStr: string): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return NaN;
  const [y, m, d] = dateStr.split('-').map(Number);
  // 9:00 AM local time on exam day
  return new Date(y, m - 1, d, 9, 0, 0).getTime();
}

export const ExamCountdownTool: React.FC = () => {
  const [examName, setExamName] = useState<string>('Final Board Exam');
  const [examDate, setExamDate] = useState<string>(() => getDefaultFutureDateInput(30));
  const [syllabusTopicsInput, setSyllabusTopicsInput] = useState<string>('45');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [copied, setCopied] = useState<boolean>(false);

  const targetMs = useMemo(() => parseExamTimestamp(examDate), [examDate]);
  const isFuture = Number.isFinite(targetMs) && targetMs > nowMs;

  // Single controlled interval while target date is in the future; cleared on finish or unmount
  useEffect(() => {
    if (!isFuture) return;
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, [isFuture]);

  const countdown = useMemo(() => {
    if (!Number.isFinite(targetMs)) {
      return null;
    }
    const diffMs = Math.max(0, targetMs - nowMs);
    const totalSeconds = Math.floor(diffMs / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    const finished = diffMs === 0;

    const rawTopics = parseFloat(syllabusTopicsInput);
    const topics = Number.isFinite(rawTopics) && rawTopics > 0 ? rawTopics : 0;
    const effectiveStudyDays = Math.max(1, Math.ceil(diffMs / 86400000));
    const topicsPerDay = topics > 0 ? topics / effectiveStudyDays : 0;
    const topicsPerWeek = topicsPerDay * Math.min(7, effectiveStudyDays);
    const revisionDays = effectiveStudyDays >= 7 ? Math.max(2, Math.floor(effectiveStudyDays * 0.15)) : 0;
    const activeLearningDays = Math.max(1, effectiveStudyDays - revisionDays);
    const topicsPerLearningDay = topics > 0 ? topics / activeLearningDays : 0;

    return {
      days,
      hours,
      mins,
      secs,
      finished,
      topics,
      effectiveStudyDays,
      topicsPerDay,
      topicsPerWeek,
      revisionDays,
      activeLearningDays,
      topicsPerLearningDay,
    };
  }, [targetMs, nowMs, syllabusTopicsInput]);

  const planText = useMemo(() => {
    if (!countdown) return '';
    return [
      `Exam Countdown & Daily Study Plan — ${examName || 'Upcoming Exam'}`,
      '================================================================',
      `Exam Date: ${examDate} (09:00 local time)`,
      countdown.finished
        ? 'Countdown Status: Exam day has arrived!'
        : `Time Remaining: ${countdown.days} days, ${countdown.hours} hrs, ${countdown.mins} mins, ${countdown.secs} secs`,
      `Total Syllabus Topics: ${countdown.topics}`,
      `Study Days Available: ${countdown.effectiveStudyDays}`,
      `Base Study Pace (Topics / Days): ${countdown.topicsPerDay.toFixed(2)} topics/day`,
      `Weekly Target: ${countdown.topicsPerWeek.toFixed(1)} topics/week`,
      countdown.revisionDays > 0
        ? `Recommended Plan with ${countdown.revisionDays} Revision Days: ${countdown.topicsPerLearningDay.toFixed(2)} topics/day for ${countdown.activeLearningDays} days + ${countdown.revisionDays} full revision days`
        : 'Focus on high-priority revision topics daily.',
    ].join('\n');
  }, [countdown, examName, examDate]);

  const handleCopy = async () => {
    if (!planText) return;
    const ok = await copyTextToClipboard(planText);
    if (ok) setCopied(true);
  };

  const handleDownload = () => {
    if (!planText) return;
    downloadTextFile('exam-countdown-study-plan.txt', planText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <CalendarClock className="w-5 h-5 text-indigo-600" />
            Exam Countdown & Daily Study Planner
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Track exact Days, Hours, Minutes, and Seconds to your exam and automatically calculate topics per day.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="exam-name-input" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Exam Name
            </label>
            <input
              id="exam-name-input"
              type="text"
              value={examName}
              onChange={(e) => {
                setExamName(e.target.value);
                setCopied(false);
              }}
              placeholder="e.g. JEE Main / SAT / Final Exam"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="exam-date-input" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Exam Date
            </label>
            <input
              id="exam-date-input"
              type="date"
              value={examDate}
              onChange={(e) => {
                setExamDate(e.target.value);
                setNowMs(Date.now());
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="exam-topics-input" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Syllabus Topics Count
            </label>
            <input
              id="exam-topics-input"
              type="number"
              min={1}
              max={1000}
              value={syllabusTopicsInput}
              onChange={(e) => {
                setSyllabusTopicsInput(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        {!countdown ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            Please select a valid exam date.
          </div>
        ) : (
          <div className="space-y-5">
            {/* Big Days Left Hero Banner */}
            <div className="rounded-2xl border border-indigo-200 bg-indigo-50/80 p-6 text-center space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-indigo-700">
                {examName || 'Upcoming Exam'} — {examDate}
              </p>
              {countdown.finished ? (
                <div className="text-3xl sm:text-4xl font-extrabold text-emerald-700">
                  Exam Day Is Here! Best of Luck!
                </div>
              ) : (
                <>
                  <div>
                    <span className="text-5xl sm:text-6xl font-extrabold text-indigo-950" data-testid="exam-days-left">
                      {countdown.days}
                    </span>
                    <span className="ml-2 text-lg font-bold text-indigo-700">Days Left</span>
                  </div>
                  <div className="grid grid-cols-4 gap-2.5 max-w-lg mx-auto pt-2">
                    {[
                      { label: 'Days', value: countdown.days },
                      { label: 'Hours', value: countdown.hours },
                      { label: 'Mins', value: countdown.mins },
                      { label: 'Secs', value: countdown.secs },
                    ].map((unit) => (
                      <div key={unit.label} className="rounded-xl border border-indigo-200 bg-white py-2.5 px-2">
                        <div className="text-xl sm:text-2xl font-mono font-extrabold text-slate-900">
                          {String(unit.value).padStart(2, '0')}
                        </div>
                        <div className="text-[11px] font-semibold uppercase text-slate-500">{unit.label}</div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Study Plan Per Day */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-3">
              <h3 className="text-sm font-bold text-slate-900">Daily Study Plan (Syllabus Topics ÷ Days)</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                  <p className="text-xs font-semibold uppercase text-slate-500">Topics Per Day</p>
                  <p className="text-2xl font-extrabold text-indigo-700 mt-1" data-testid="topics-per-day">
                    {countdown.topicsPerDay.toFixed(2)}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {countdown.topics} topics ÷ {countdown.effectiveStudyDays} days
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                  <p className="text-xs font-semibold uppercase text-slate-500">Weekly Pace</p>
                  <p className="text-2xl font-extrabold text-slate-900 mt-1">
                    {countdown.topicsPerWeek.toFixed(1)}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">Topics to finish each week</p>
                </div>
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
                  <p className="text-xs font-semibold uppercase text-emerald-700">With Revision Buffer</p>
                  <p className="text-2xl font-extrabold text-emerald-900 mt-1">
                    {countdown.topicsPerLearningDay.toFixed(2)}/day
                  </p>
                  <p className="text-xs text-emerald-700 mt-0.5">
                    {countdown.revisionDays > 0
                      ? `Leaves ${countdown.revisionDays} final revision days`
                      : 'Focus on daily revision'}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied Study Plan' : 'Copy Plan'}
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
              >
                <Download className="w-4 h-4" />
                Download .txt
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

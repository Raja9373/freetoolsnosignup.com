import React, { useMemo, useState } from 'react';
import { BarChart3, Check, Copy, Download } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './high49Export';

export const InstagramEngagementCalculatorTool: React.FC = () => {
  const [followers, setFollowers] = useState<number>(25000);
  const [avgLikes, setAvgLikes] = useState<number>(950);
  const [avgComments, setAvgComments] = useState<number>(75);
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const f = Math.max(0, Number.isFinite(followers) ? followers : 0);
    const l = Math.max(0, Number.isFinite(avgLikes) ? avgLikes : 0);
    const c = Math.max(0, Number.isFinite(avgComments) ? avgComments : 0);

    const totalInteractions = l + c;
    const rate = f > 0 ? (totalInteractions / f) * 100 : 0;

    let grade: 'Excellent' | 'Good' | 'Average' | 'Low' = 'Low';
    let badgeClass = 'bg-rose-100 text-rose-800 border-rose-200';
    if (rate >= 6) {
      grade = 'Excellent';
      badgeClass = 'bg-emerald-100 text-emerald-800 border-emerald-200';
    } else if (rate >= 3) {
      grade = 'Good';
      badgeClass = 'bg-indigo-100 text-indigo-800 border-indigo-200';
    } else if (rate >= 1) {
      grade = 'Average';
      badgeClass = 'bg-amber-100 text-amber-800 border-amber-200';
    }

    const commentShare = totalInteractions > 0 ? (c / totalInteractions) * 100 : 0;

    return { f, l, c, totalInteractions, rate, grade, badgeClass, commentShare };
  }, [followers, avgLikes, avgComments]);

  const buildReport = () =>
    [
      'Instagram Engagement Rate Report',
      `Followers: ${calc.f.toLocaleString('en-US')}`,
      `Average Likes per Post: ${calc.l.toLocaleString('en-US')}`,
      `Average Comments per Post: ${calc.c.toLocaleString('en-US')}`,
      `Total Interactions (Likes + Comments): ${calc.totalInteractions.toLocaleString('en-US')}`,
      `Formula: (${calc.l} + ${calc.c}) / ${calc.f} × 100 = ${calc.rate.toFixed(2)}%`,
      `Engagement Grade: ${calc.grade}`,
    ].join('\n');

  const handleCopy = async () => {
    if (await copyTextToClipboard(buildReport())) setCopied(true);
  };

  const handleDownload = () => {
    downloadTextFile('instagram-engagement-report.txt', buildReport());
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-indigo-600" />
            Instagram Engagement Rate Calculator
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Compute true Instagram engagement rate using (Avg Likes + Avg Comments) &divide; Followers &times; 100 and benchmark your account grade.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="iec-followers" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Total Followers
            </label>
            <input
              id="iec-followers"
              type="number"
              min={0}
              value={followers}
              onChange={(e) => {
                setFollowers(Number(e.target.value));
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="iec-likes" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Avg Likes per Post
            </label>
            <input
              id="iec-likes"
              type="number"
              min={0}
              value={avgLikes}
              onChange={(e) => {
                setAvgLikes(Number(e.target.value));
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="iec-comments" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Avg Comments per Post
            </label>
            <input
              id="iec-comments"
              type="number"
              min={0}
              value={avgComments}
              onChange={(e) => {
                setAvgComments(Number(e.target.value));
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-4">
            <p className="text-[11px] font-semibold uppercase text-indigo-700">Engagement Rate</p>
            <p className="mt-1 text-3xl font-black font-mono text-indigo-950" data-testid="iec-rate">
              {calc.rate.toFixed(2)}%
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex flex-col justify-between">
            <p className="text-[11px] font-semibold uppercase text-slate-500">Performance Grade</p>
            <span
              data-testid="iec-grade"
              className={`mt-1 inline-flex w-fit items-center rounded-lg border px-3 py-1 text-sm font-bold ${calc.badgeClass}`}
            >
              {calc.grade}
            </span>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-[11px] font-semibold uppercase text-slate-500">Avg Interactions / Post</p>
            <p className="mt-1 text-2xl font-black font-mono text-slate-900">
              {calc.totalInteractions.toLocaleString('en-US')}
            </p>
            <p className="text-[11px] text-slate-500">
              Comments share: {calc.commentShare.toFixed(1)}%
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-700 space-y-1">
          <p className="font-mono">
            <strong>Formula:</strong> ({calc.l.toLocaleString('en-US')} + {calc.c.toLocaleString('en-US')}) &divide;{' '}
            {calc.f.toLocaleString('en-US')} &times; 100 = <strong>{calc.rate.toFixed(2)}%</strong>
          </p>
          <p className="text-slate-500">
            Benchmarks: Excellent (&ge; 6%) &middot; Good (3% – 5.99%) &middot; Average (1% – 2.99%) &middot; Low (&lt; 1%)
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied Report' : 'Copy Report'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Download className="w-4 h-4" />
            Download .txt
          </button>
        </div>
      </div>
    </div>
  );
};

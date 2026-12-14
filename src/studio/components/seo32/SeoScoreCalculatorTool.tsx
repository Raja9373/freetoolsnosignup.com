import React, { useEffect, useMemo, useState } from 'react';
import { Award, Check, Copy, Download } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './seo32Export';

interface FactorBreakdown {
  factor: string;
  inputValue: string;
  points: number;
  maxPoints: number;
  tip: string;
}

export const SeoScoreCalculatorTool: React.FC = () => {
  const [titleLength, setTitleLength] = useState<number>(54);
  const [metaLength, setMetaLength] = useState<number>(145);
  const [h1Present, setH1Present] = useState<boolean>(true);
  const [keywordInTitle, setKeywordInTitle] = useState<boolean>(true);
  const [altCoveragePct, setAltCoveragePct] = useState<number>(85);
  const [wordCount, setWordCount] = useState<number>(1100);
  const [copied, setCopied] = useState<boolean>(false);

  const evaluation = useMemo(() => {
    const tLen = Math.max(0, Number.isFinite(titleLength) ? titleLength : 0);
    const mLen = Math.max(0, Number.isFinite(metaLength) ? metaLength : 0);
    const altPct = Math.min(100, Math.max(0, Number.isFinite(altCoveragePct) ? altCoveragePct : 0));
    const words = Math.max(0, Number.isFinite(wordCount) ? wordCount : 0);

    // 1. Title length (20 pts)
    let titlePts = 0;
    let titleTip = 'Keep title length between 30 and 60 characters for full SERP visibility.';
    if (tLen >= 30 && tLen <= 60) {
      titlePts = 20;
      titleTip = 'Optimal title length (30–60 chars).';
    } else if ((tLen >= 20 && tLen < 30) || (tLen > 60 && tLen <= 70)) {
      titlePts = 12;
      titleTip = tLen < 30 ? 'Title is slightly short; expand to 30–60 chars.' : 'Title exceeds 60 chars and may truncate.';
    } else if (tLen > 0) {
      titlePts = 5;
      titleTip = tLen < 20 ? 'Title is too short (<20 chars).' : 'Title is way too long (>70 chars).';
    } else {
      titleTip = 'Add a descriptive page title tag (30–60 chars).';
    }

    // 2. Meta description length (20 pts)
    let metaPts = 0;
    let metaTip = 'Write a 110–160 character meta description.';
    if (mLen >= 110 && mLen <= 160) {
      metaPts = 20;
      metaTip = 'Optimal meta description length (110–160 chars).';
    } else if ((mLen >= 70 && mLen < 110) || (mLen > 160 && mLen <= 185)) {
      metaPts = 12;
      metaTip = mLen < 110 ? 'Expand meta description closer to 110–160 chars.' : 'Trim meta description to <=160 chars to avoid truncation.';
    } else if (mLen > 0) {
      metaPts = 5;
      metaTip = mLen < 70 ? 'Meta description is too short (<70 chars).' : 'Meta description is far over the 160-char cutoff.';
    } else {
      metaTip = 'Add a meta description (110–160 chars).';
    }

    // 3. H1 present (15 pts)
    const h1Pts = h1Present ? 15 : 0;
    const h1Tip = h1Present ? 'Primary H1 heading is present.' : 'Add a single descriptive <h1> heading at the top of the page.';

    // 4. Primary keyword in title (15 pts)
    const kwPts = keywordInTitle ? 15 : 0;
    const kwTip = keywordInTitle
      ? 'Primary keyword appears in the title tag.'
      : 'Include your primary target keyword naturally near the start of the title.';

    // 5. Images with alt % (15 pts)
    const altPts = Math.round((altPct / 100) * 15);
    const altTip =
      altPct === 100
        ? '100% of images have descriptive alt attributes.'
        : `Add descriptive alt text to remaining ${100 - Math.round(altPct)}% of images.`;

    // 6. Content word count (15 pts)
    let wordPts = 0;
    let wordTip = 'Aim for 800+ words for comprehensive topical depth.';
    if (words >= 800) {
      wordPts = 15;
      wordTip = 'Strong content depth (800+ words).';
    } else if (words >= 400) {
      wordPts = 10;
      wordTip = 'Moderate content length; consider expanding to 800+ words.';
    } else if (words >= 150) {
      wordPts = 5;
      wordTip = 'Thin content (<400 words); add helpful depth and FAQs.';
    } else {
      wordTip = 'Very thin content (<150 words); expand body copy significantly.';
    }

    const breakdown: FactorBreakdown[] = [
      { factor: 'Title Tag Length', inputValue: `${tLen} chars`, points: titlePts, maxPoints: 20, tip: titleTip },
      { factor: 'Meta Description Length', inputValue: `${mLen} chars`, points: metaPts, maxPoints: 20, tip: metaTip },
      { factor: 'H1 Heading Present', inputValue: h1Present ? 'Yes' : 'No', points: h1Pts, maxPoints: 15, tip: h1Tip },
      { factor: 'Keyword in Title', inputValue: keywordInTitle ? 'Yes' : 'No', points: kwPts, maxPoints: 15, tip: kwTip },
      { factor: 'Images With Alt %', inputValue: `${altPct}%`, points: altPts, maxPoints: 15, tip: altTip },
      { factor: 'Content Word Count', inputValue: `${words} words`, points: wordPts, maxPoints: 15, tip: wordTip },
    ];

    const totalScore = breakdown.reduce((acc, b) => acc + b.points, 0);
    let grade: 'A' | 'B' | 'C' | 'D' | 'F' = 'F';
    if (totalScore >= 90) grade = 'A';
    else if (totalScore >= 80) grade = 'B';
    else if (totalScore >= 70) grade = 'C';
    else if (totalScore >= 60) grade = 'D';

    const improvements = breakdown.filter((b) => b.points < b.maxPoints);

    return { breakdown, totalScore, grade, improvements };
  }, [titleLength, metaLength, h1Present, keywordInTitle, altCoveragePct, wordCount]);

  useEffect(() => {
    setCopied(false);
  }, [evaluation]);

  const buildReport = () =>
    [
      'ON-PAGE SEO SCORE REPORT',
      `Total Score: ${evaluation.totalScore}/100 (Grade ${evaluation.grade})`,
      '',
      '--- Weighted Breakdown ---',
      ...evaluation.breakdown.map(
        (b) => `${b.factor} [${b.inputValue}]: ${b.points}/${b.maxPoints} pts`,
      ),
      '',
      '--- Improvement Tips ---',
      ...(evaluation.improvements.length > 0
        ? evaluation.improvements.map((b, i) => `${i + 1}. ${b.factor}: ${b.tip}`)
        : ['All 6 on-page SEO factors achieved full points!']),
    ].join('\n');

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(buildReport());
    setCopied(ok);
  };

  const handleDownload = () => {
    downloadTextFile('seo-score-report.txt', buildReport());
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">On-Page SEO Score Calculator (0–100)</h2>
              <p className="text-xs text-slate-500">Weighted 6-factor scoring rubric • Letter Grade A–F &amp; actionable improvement tips</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Report'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3 py-2 text-xs font-semibold text-white hover:bg-[#132550]"
            >
              <Download className="h-4 w-4 text-[#E5C158]" />
              Download .txt
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label htmlFor="seo-title-len" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Title Length (chars)
            </label>
            <input
              id="seo-title-len"
              type="number"
              min={0}
              max={200}
              value={titleLength}
              onChange={(e) => setTitleLength(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="seo-meta-len" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Meta Description Length (chars)
            </label>
            <input
              id="seo-meta-len"
              type="number"
              min={0}
              max={400}
              value={metaLength}
              onChange={(e) => setMetaLength(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="seo-alt-pct" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Images With Alt (%)
            </label>
            <input
              id="seo-alt-pct"
              type="number"
              min={0}
              max={100}
              value={altCoveragePct}
              onChange={(e) => setAltCoveragePct(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-[#0A1633]"
            />
          </div>
          <div>
            <label htmlFor="seo-word-count" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Page Word Count
            </label>
            <input
              id="seo-word-count"
              type="number"
              min={0}
              step={50}
              value={wordCount}
              onChange={(e) => setWordCount(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-[#0A1633]"
            />
          </div>
          <div className="flex items-end pb-2">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#0A1633]">
              <input
                id="seo-h1-present"
                type="checkbox"
                checked={h1Present}
                onChange={(e) => setH1Present(e.target.checked)}
                className="h-4 w-4 rounded accent-[#0A1633]"
              />
              H1 Heading Present on Page
            </label>
          </div>
          <div className="flex items-end pb-2">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#0A1633]">
              <input
                id="seo-kw-title"
                type="checkbox"
                checked={keywordInTitle}
                onChange={(e) => setKeywordInTitle(e.target.checked)}
                className="h-4 w-4 rounded accent-[#0A1633]"
              />
              Primary Keyword in Title
            </label>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-[#0A1633] p-5 text-white">
            <p className="text-xs text-slate-300">Weighted SEO Score</p>
            <p data-testid="seo-score-val" className="mt-1 text-3xl font-extrabold text-[#E5C158]">
              {evaluation.totalScore} / 100
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-5">
            <p className="text-xs text-slate-600">Overall Grade</p>
            <p data-testid="seo-grade-val" className="mt-1 text-3xl font-extrabold text-[#16A34A]">
              Grade {evaluation.grade}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-3 text-sm font-bold text-[#0A1633]">Score Breakdown Table</h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="px-3 py-2.5 font-semibold">Factor</th>
                <th className="px-3 py-2.5 font-semibold">Entered Value</th>
                <th className="px-3 py-2.5 font-semibold">Points</th>
                <th className="px-3 py-2.5 font-semibold">Recommendation / Status</th>
              </tr>
            </thead>
            <tbody>
              {evaluation.breakdown.map((b) => (
                <tr key={b.factor} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="px-3 py-2.5 font-bold text-[#0A1633]">{b.factor}</td>
                  <td className="px-3 py-2.5 text-slate-700">{b.inputValue}</td>
                  <td className="px-3 py-2.5 font-bold text-[#16A34A]">
                    {b.points} / {b.maxPoints}
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">{b.tip}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

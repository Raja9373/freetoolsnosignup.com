import React, { useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  FileSearch,
} from 'lucide-react';
import {
  checkPlagiarismBasic,
  PlagiarismReport,
} from '../../engines/writingBatch4Engine';

const SAMPLE_TEXT =
  "In today's fast-paced digital world, artificial intelligence is transforming the way teams build software. Our studio built a private browser-first workflow that processes documents directly inside local memory without creating user accounts. Photosynthesis is the process by which green plants convert sunlight into chemical energy.";

export const PlagiarismCheckerTool: React.FC = () => {
  const [text, setText] = useState(SAMPLE_TEXT);
  const [report, setReport] = useState<PlagiarismReport | null>(null);
  const [copied, setCopied] = useState(false);

  const handleCheck = () => {
    if (!text.trim()) return;
    setReport(checkPlagiarismBasic(text));
    setCopied(false);
  };

  const buildReportText = (rep: PlagiarismReport) =>
    [
      'PLAGIARISM CHECK REPORT (BASIC CHECK)',
      `Matched / Similarity: ${rep.plagiarismPct}%`,
      `Unique / Original: ${rep.uniquePct}%`,
      `Matched Sentences: ${rep.matchedSentenceCount} of ${rep.totalSentences}`,
      '',
      'SENTENCE BREAKDOWN:',
      ...rep.sentences.map(
        (s, i) =>
          `${i + 1}. [${s.matched ? `MATCH ${s.similarityPct}% - ${s.sourceLabel}` : 'UNIQUE'}] ${s.sentence}`,
      ),
      '',
      'Disclaimer: Basic check scans against common published phrases, stock expressions, and internal repetition inside your browser.',
    ].join('\n');

  const handleCopyReport = async () => {
    if (!report) return;
    await navigator.clipboard.writeText(buildReportText(report));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadReport = () => {
    if (!report) return;
    const blob = new Blob([buildReportText(report)], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'plagiarism-basic-report.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="plagiarism-input" className="text-sm font-bold text-[#0A1633]">
            Paste Text to Scan for Matched Phrases & Repetition
          </label>
          <span className="text-xs font-semibold text-slate-500 tabular-nums">
            {text.trim() ? text.trim().split(/\s+/).length : 0} words
          </span>
        </div>

        <textarea
          id="plagiarism-input"
          rows={6}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste your essay, blog post, or assignment text..."
          className="w-full rounded-xl border border-slate-300 p-4 text-sm leading-relaxed text-slate-900 focus:border-[#7C3AED] focus:outline-none"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-800">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
            Basic check: scans common published phrases, reference definitions & duplicated lines locally.
          </p>
          <button
            type="button"
            disabled={!text.trim()}
            onClick={handleCheck}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0A1633] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#142652] disabled:opacity-50"
          >
            <FileSearch className="h-4 w-4 text-[#C9A227]" />
            Check Plagiarism
          </button>
        </div>
      </div>

      {report && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-rose-700">Matched / Similarity</p>
              <p className="mt-1 text-2xl font-extrabold text-rose-700 tabular-nums">{report.plagiarismPct}%</p>
              <p className="text-xs text-slate-600 tabular-nums">
                {report.matchedSentenceCount} of {report.totalSentences} sentences flagged
              </p>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">Unique / Original</p>
              <p className="mt-1 text-2xl font-extrabold text-emerald-700 tabular-nums">{report.uniquePct}%</p>
              <p className="text-xs text-slate-600 tabular-nums">{report.wordCount} total words scanned</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex flex-col justify-between">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Export Basic Report</p>
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  onClick={handleCopyReport}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-[#0A1633] hover:bg-slate-100"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadReport}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#C9A227] px-3 py-1.5 text-xs font-bold text-[#0A1633] hover:bg-[#b8921f]"
                >
                  <Download className="h-3.5 w-3.5" />
                  Report
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            <h4 className="text-sm font-bold text-[#0A1633]">Sentence-by-Sentence Highlight</h4>
            <div className="space-y-2">
              {report.sentences.map((item, idx) => (
                <div
                  key={idx}
                  className={`rounded-xl border p-3.5 text-sm leading-relaxed ${
                    item.matched
                      ? 'border-rose-200 bg-rose-50/80 text-slate-900'
                      : 'border-emerald-200/70 bg-emerald-50/40 text-slate-800'
                  }`}
                >
                  <p>{item.sentence}</p>
                  <p className="mt-1.5 text-xs font-semibold tabular-nums">
                    {item.matched ? (
                      <span className="text-rose-700">
                        Matched ({item.similarityPct}%) — {item.sourceLabel}
                      </span>
                    ) : (
                      <span className="text-emerald-700">Unique — No common phrase overlap</span>
                    )}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900">
            <strong>Disclaimer (Basic check):</strong> This browser-local check compares your text against common
            published phrases, reference definitions, stock clichés, and internal repetition. It does not query paid
            academic or private journal databases.
          </div>
        </div>
      )}
    </div>
  );
};

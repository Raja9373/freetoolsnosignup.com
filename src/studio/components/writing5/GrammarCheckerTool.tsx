import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCheck,
  Copy,
  Download,
  SpellCheck,
} from 'lucide-react';
import {
  checkGrammarReal,
  GrammarIssue,
} from '../../engines/writingBatch4Engine';

const SAMPLE_DRAFT =
  'Yesterday i recieve a email from my freind becuase he don\'t know how to seperate teh files. Their was alot of issues in order to finish the the report on time, and we should of checked our grammer before sending it .';

const CATEGORY_STYLES: Record<GrammarIssue['category'], string> = {
  Spelling: 'bg-rose-100 text-rose-900 border-b-2 border-rose-500',
  Grammar: 'bg-amber-100 text-amber-900 border-b-2 border-amber-500',
  Punctuation: 'bg-purple-100 text-purple-900 border-b-2 border-purple-500',
  Clarity: 'bg-sky-100 text-sky-900 border-b-2 border-sky-500',
};

export const GrammarCheckerTool: React.FC = () => {
  const [text, setText] = useState(SAMPLE_DRAFT);
  const [checked, setChecked] = useState(true);
  const [copied, setCopied] = useState(false);

  const report = useMemo(() => (checked ? checkGrammarReal(text) : null), [text, checked]);

  const applySingleFix = (issue: GrammarIssue) => {
    const next = text.slice(0, issue.start) + issue.suggestion + text.slice(issue.end);
    setText(next);
  };

  const applyAllFixes = () => {
    if (!report) return;
    setText(report.correctedText);
  };

  const handleCopyCorrected = async () => {
    const out = report ? report.correctedText : text;
    if (!out.trim()) return;
    await navigator.clipboard.writeText(out);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const out = report ? report.correctedText : text;
    if (!out.trim()) return;
    const blob = new Blob([out], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'grammar-corrected.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  };

  const renderHighlighted = () => {
    if (!report || report.issues.length === 0) {
      return <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-800">{text}</p>;
    }
    const nodes: React.ReactNode[] = [];
    let cursor = 0;
    report.issues.forEach((iss) => {
      if (iss.start > cursor) {
        nodes.push(<React.Fragment key={`t-${cursor}`}>{text.slice(cursor, iss.start)}</React.Fragment>);
      }
      nodes.push(
        <button
          key={iss.id}
          type="button"
          title={`${iss.category}: ${iss.explanation} (Click to replace with "${iss.suggestion}")`}
          onClick={() => applySingleFix(iss)}
          className={`mx-0.5 inline rounded px-1 font-semibold transition-opacity hover:opacity-80 ${CATEGORY_STYLES[iss.category]}`}
        >
          {iss.original}
        </button>,
      );
      cursor = iss.end;
    });
    if (cursor < text.length) {
      nodes.push(<React.Fragment key={`t-end`}>{text.slice(cursor)}</React.Fragment>);
    }
    return <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-800">{nodes}</p>;
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label htmlFor="grammar-input" className="text-sm font-bold text-[#0A1633]">
            Paste or Type Text to Check Grammar & Spelling
          </label>
          {report && (
            <div className="flex items-center gap-4 text-xs font-bold tabular-nums">
              <span className="text-slate-600">Score: {report.score}/100</span>
              <span className={report.issues.length > 0 ? 'text-rose-600' : 'text-emerald-600'}>
                {report.issues.length} {report.issues.length === 1 ? 'issue' : 'issues'} found
              </span>
            </div>
          )}
        </div>

        <textarea
          id="grammar-input"
          rows={6}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setChecked(true);
          }}
          placeholder="Paste your essay, email, or blog paragraph to spot grammar, spelling, and punctuation issues..."
          className="w-full rounded-xl border border-slate-300 p-4 text-sm leading-relaxed text-slate-900 focus:border-[#7C3AED] focus:outline-none"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setChecked(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0A1633] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#142652]"
          >
            <SpellCheck className="h-4 w-4 text-[#C9A227]" />
            Check Grammar
          </button>

          {report && report.issues.length > 0 && (
            <button
              type="button"
              onClick={applyAllFixes}
              className="inline-flex items-center gap-2 rounded-xl bg-[#C9A227] px-5 py-2.5 text-sm font-bold text-[#0A1633] hover:bg-[#b8921f]"
            >
              <CheckCheck className="h-4 w-4" />
              Fix All {report.issues.length} Issues
            </button>
          )}
        </div>
      </div>

      {report && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <h4 className="text-sm font-bold text-[#0A1633]">Inline Highlight Preview (Click any highlight to fix)</h4>
            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
              {renderHighlighted()}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <h4 className="text-sm font-bold text-[#0A1633]">Suggestions ({report.issues.length})</h4>
            {report.issues.length === 0 ? (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
                No spelling, grammar, or punctuation issues detected. Your writing looks clean!
              </div>
            ) : (
              <ul className="max-h-64 space-y-2.5 overflow-y-auto pr-1">
                {report.issues.map((iss) => (
                  <li
                    key={iss.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 p-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#0A1633]">
                        <span className="text-rose-600 line-through">{iss.original}</span> →{' '}
                        <span className="text-emerald-700">{iss.suggestion}</span>{' '}
                        <span className="ml-1 text-[11px] font-semibold text-slate-500">({iss.category})</span>
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600">{iss.explanation}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => applySingleFix(iss)}
                      className="shrink-0 rounded-lg bg-[#0A1633] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#142652]"
                    >
                      Fix
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {report && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h4 className="flex items-center gap-2 text-sm font-bold text-[#0A1633]">
              <AlertCircle className="h-4 w-4 text-emerald-600" />
              Corrected Text Ready
            </h4>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyCorrected}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-[#0A1633] hover:bg-slate-50"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied!' : 'Copy Corrected'}
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0A1633] px-4 py-2 text-xs font-bold text-white hover:bg-[#142652]"
              >
                <Download className="h-3.5 w-3.5 text-[#C9A227]" />
                Download .TXT
              </button>
            </div>
          </div>
          <p id="grammar-corrected-output" className="whitespace-pre-wrap rounded-xl bg-white p-4 text-sm leading-relaxed text-slate-800 border border-emerald-200/80">
            {report.correctedText}
          </p>
        </div>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import {
  ParaphraseMode,
  ParaphraseResult,
  paraphraseTextReal,
} from '../../engines/writingBatch4Engine';

const MODES: Array<{ id: ParaphraseMode; label: string; desc: string }> = [
  { id: 'Standard', label: 'Standard', desc: 'Balanced structural & vocabulary rewrite preserving exact meaning' },
  { id: 'Fluency', label: 'Fluency', desc: 'Smooth natural flow removing stiff wording and clutter' },
  { id: 'Creative', label: 'Creative', desc: 'Fresh expressive phrasing with varied openings & vivid verbs' },
];

const SAMPLE_TEXT =
  'In order to save time on a daily basis, many people use modern online tools because they are very fast and easy to use. Although there are a lot of apps available today, simple browser utilities play an important role in helping students and teams finish their work quickly.';

export const ParaphraseTool: React.FC = () => {
  const [inputText, setInputText] = useState(SAMPLE_TEXT);
  const [mode, setMode] = useState<ParaphraseMode>('Standard');
  const [result, setResult] = useState<ParaphraseResult | null>(null);
  const [showHighlights, setShowHighlights] = useState(true);
  const [copied, setCopied] = useState(false);

  const handleParaphrase = (nextMode: ParaphraseMode = mode) => {
    if (!inputText.trim()) return;
    setResult(paraphraseTextReal(inputText, nextMode));
    setCopied(false);
  };

  const handleCopy = async () => {
    if (!result?.rewritten) return;
    await navigator.clipboard.writeText(result.rewritten);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!result?.rewritten) return;
    const blob = new Blob([result.rewritten], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `paraphrased-${result.mode.toLowerCase()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  };

  const inputWords = inputText.trim() ? inputText.trim().split(/\s+/).length : 0;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
        <div>
          <h4 className="text-sm font-bold text-[#0A1633]">Paraphrasing Mode</h4>
          <div className="mt-2.5 grid gap-3 sm:grid-cols-3">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setMode(m.id);
                  if (inputText.trim()) handleParaphrase(m.id);
                }}
                className={`rounded-xl border p-3.5 text-left transition-colors ${
                  mode === m.id
                    ? 'border-[#0A1633] bg-[#0A1633]/5 ring-1 ring-[#0A1633]'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <p className="text-sm font-bold text-[#0A1633]">{m.label}</p>
                <p className="mt-0.5 text-xs text-slate-600">{m.desc}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          <div className="flex flex-col">
            <div className="flex items-center justify-between">
              <label htmlFor="paraphrase-input" className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Original Text
              </label>
              <span className="text-xs font-semibold text-slate-500 tabular-nums">{inputWords} words</span>
            </div>
            <textarea
              id="paraphrase-input"
              rows={8}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Paste your paragraph, essay, or email here..."
              className="mt-2 flex-1 rounded-xl border border-slate-300 p-4 text-sm leading-relaxed text-slate-900 focus:border-[#7C3AED] focus:outline-none"
            />
          </div>

          <div className="flex flex-col">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Rewritten Output {result ? `(${result.mode})` : ''}
              </span>
              {result && (
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7C3AED]">
                  <input
                    type="checkbox"
                    checked={showHighlights}
                    onChange={(e) => setShowHighlights(e.target.checked)}
                    className="h-3.5 w-3.5 rounded accent-[#7C3AED]"
                  />
                  Highlight changes ({result.changePct}%)
                </label>
              )}
            </div>

            <div
              id="paraphrase-output"
              className="mt-2 min-h-[208px] flex-1 rounded-xl border border-slate-200 bg-slate-50/80 p-4 text-sm leading-relaxed text-slate-900"
            >
              {result ? (
                showHighlights ? (
                  <p className="whitespace-pre-wrap">
                    {result.diffTokens.map((tok, idx) =>
                      tok.changed ? (
                        <mark
                          key={idx}
                          className="rounded bg-[#C9A227]/25 px-0.5 font-medium text-[#0A1633]"
                        >
                          {tok.text}
                        </mark>
                      ) : (
                        <React.Fragment key={idx}>{tok.text}</React.Fragment>
                      ),
                    )}
                  </p>
                ) : (
                  <p className="whitespace-pre-wrap">{result.rewritten}</p>
                )
              ) : (
                <p className="text-slate-400">
                  Click Paraphrase Now to restructure clauses and rewrite your text cleanly.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleParaphrase(mode)}
              disabled={!inputText.trim()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0A1633] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#142652] disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4 text-[#C9A227]" />
              Paraphrase Now
            </button>
            <button
              type="button"
              onClick={() => {
                setInputText('');
                setResult(null);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Clear
            </button>
          </div>

          {result && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-[#0A1633] hover:bg-slate-50"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied!' : 'Copy Text'}
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#C9A227] px-4 py-2 text-xs font-bold text-[#0A1633] hover:bg-[#b8921f]"
              >
                <Download className="h-3.5 w-3.5" />
                Download .TXT
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { Check, Copy, Download, HelpCircle, Shuffle } from 'lucide-react';
import {
  copyTextToClipboard,
  cryptoShuffle,
  downloadTextFile,
  getCryptoRandomInt,
} from './fun37Export';

type Verdict = 'Yes' | 'No' | 'Maybe';

interface DecisionEntry {
  id: number;
  question: string;
  verdict: Verdict;
  confidence: number;
  reasons: string[];
  time: string;
}

const VERDICTS: Verdict[] = ['Yes', 'No', 'Maybe'];

const REASONS_BY_VERDICT: Record<Verdict, string[]> = {
  Yes: [
    'Momentum favors taking action right now.',
    'The potential upside outweighs waiting around.',
    'Trying it gives you real feedback faster than overthinking.',
    'Small, decisive steps usually lead to good surprises.',
    'Timing looks aligned for a confident move forward.',
  ],
  No: [
    'Pausing protects your time and energy for higher priorities.',
    'Skipping this option leaves room for a better opportunity.',
    'The tradeoff does not feel worth the extra effort today.',
    'Holding back gives you clarity before committing.',
    'Keeping things simple is often the smartest play.',
  ],
  Maybe: [
    'Gather one more piece of information before deciding.',
    'Test a small low-risk version first and see how it feels.',
    'Revisit the choice after a short break with fresh eyes.',
    'There are solid pros and cons on both sides right now.',
    'Wait until tomorrow if there is no urgent deadline.',
  ],
};

function makeCryptoDecision(question: string, id: number): DecisionEntry {
  const verdict = VERDICTS[getCryptoRandomInt(VERDICTS.length)];
  const confidence = 55 + getCryptoRandomInt(44); // 55% to 98% inclusive
  const reasons = cryptoShuffle(REASONS_BY_VERDICT[verdict]).slice(0, 3);
  return {
    id,
    question: question.trim() || 'Untitled Question',
    verdict,
    confidence,
    reasons,
    time: new Date().toLocaleTimeString(),
  };
}

export const YesNoDeciderTool: React.FC = () => {
  const [question, setQuestion] = useState<string>('Should I start learning a new skill today?');
  const [history, setHistory] = useState<DecisionEntry[]>(() => [
    makeCryptoDecision('Should I start learning a new skill today?', 1),
  ]);
  const [copied, setCopied] = useState<boolean>(false);

  const latest = history[0] || null;

  const handleDecide = () => {
    const nextId = history.length > 0 ? history[0].id + 1 : 1;
    const entry = makeCryptoDecision(question, nextId);
    setHistory((prev) => [entry, ...prev].slice(0, 30));
    setCopied(false);
  };

  const verdictStyle =
    latest?.verdict === 'Yes'
      ? 'bg-emerald-500 text-white'
      : latest?.verdict === 'No'
      ? 'bg-rose-600 text-white'
      : 'bg-[#E5C158] text-[#0A1633]';

  const buildReport = () =>
    [
      'YES / NO / MAYBE DECIDER (For Fun Only — Crypto Random)',
      ...(latest
        ? [
            `Question: ${latest.question}`,
            `Answer: ${latest.verdict} (${latest.confidence}% fun confidence)`,
            'Reasons:',
            ...latest.reasons.map((r, i) => `  ${i + 1}. ${r}`),
          ]
        : ['No decisions yet.']),
      '',
      'DECISION HISTORY:',
      ...history.map((h) => `#${h.id} [${h.time}] "${h.question}" -> ${h.verdict} (${h.confidence}%)`),
      '',
      'Note: For fun and entertainment only.',
    ].join('\n');

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(buildReport());
    setCopied(ok);
  };

  const handleDownloadTxt = () => {
    downloadTextFile('yes-no-decisions.txt', buildReport());
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-xs font-semibold text-indigo-950">
        For fun and entertainment only — answers and confidence scores are randomly generated with crypto.getRandomValues.
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <HelpCircle className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Yes / No / Maybe Decider (Fun Only)</h2>
              <p className="text-xs text-slate-500">Crypto-random Yes, No, or Maybe + random 55–98% confidence &amp; 3 reasons</p>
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

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="flex-1">
            <label htmlFor="yn-question" className="sr-only">Your Question</label>
            <input
              id="yn-question"
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask any fun yes/no question..."
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm font-bold text-[#0A1633]"
            />
          </div>
          <button
            type="button"
            onClick={handleDecide}
            data-testid="yn-decide-btn"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0A1633] px-5 py-3 text-sm font-extrabold text-white hover:bg-[#132550]"
          >
            <Shuffle className="h-4 w-4 text-[#E5C158]" />
            Decide Now
          </button>
        </div>

        {latest && (
          <div className="mt-6 rounded-2xl bg-[#0A1633] p-6 text-white">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs text-slate-300">Question: &ldquo;{latest.question}&rdquo;</p>
                <div className="mt-2 flex items-center gap-3">
                  <span
                    data-testid="yn-verdict"
                    className={`inline-block rounded-xl px-5 py-2 text-3xl font-extrabold ${verdictStyle}`}
                  >
                    {latest.verdict}
                  </span>
                  <div>
                    <p className="text-xs text-slate-300">Fun Confidence</p>
                    <p data-testid="yn-confidence" className="text-xl font-extrabold text-[#E5C158]">
                      {latest.confidence}%
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5 border-t border-white/15 pt-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-300">
                3 Fun Reasons
              </p>
              <ul data-testid="yn-reasons" className="mt-2 space-y-1.5 text-sm text-slate-100">
                {latest.reasons.map((r, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="font-mono text-xs font-bold text-[#E5C158]">{idx + 1}.</span>
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-3 text-sm font-bold text-[#0A1633]">Decision History ({history.length})</h3>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="px-3 py-2 font-semibold">#</th>
                <th className="px-3 py-2 font-semibold">Question</th>
                <th className="px-3 py-2 font-semibold">Answer</th>
                <th className="px-3 py-2 text-right font-semibold">Confidence</th>
              </tr>
            </thead>
            <tbody>
              {history.map((h) => (
                <tr key={h.id} className="border-b border-slate-100">
                  <td className="px-3 py-2 font-bold text-[#0A1633]">#{h.id}</td>
                  <td className="px-3 py-2 text-slate-700">{h.question}</td>
                  <td className="px-3 py-2 font-extrabold text-[#0A1633]">{h.verdict}</td>
                  <td className="px-3 py-2 text-right font-mono text-slate-600">{h.confidence}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

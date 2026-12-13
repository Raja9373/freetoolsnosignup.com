import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Trash2 } from 'lucide-react';
import { analyzeCharacterStats } from '../../engines/writingBatch8Engine';

const PLATFORM_LIMITS = [
  { label: 'SEO Title Tag', limit: 60 },
  { label: 'Instagram Bio', limit: 150 },
  { label: 'SEO Meta Description', limit: 160 },
  { label: 'SMS Single Segment', limit: 160 },
  { label: 'X / Twitter Post', limit: 280 },
  { label: 'LinkedIn Post', limit: 3000 },
] as const;

export const CharacterCounterTool: React.FC = () => {
  const [text, setText] = useState(
    'Count every character with and without spaces in real time — ideal for SEO titles, meta descriptions, SMS campaigns, and social posts.',
  );
  const [copied, setCopied] = useState(false);

  const stats = useMemo(() => analyzeCharacterStats(text), [text]);

  const handleCopy = async () => {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleDownload = () => {
    const content = [
      'Character Counter Summary',
      '=========================',
      `Characters (with spaces): ${stats.withSpaces}`,
      `Characters (without spaces): ${stats.withoutSpaces}`,
      `Spaces: ${stats.spaces}`,
      `Letters: ${stats.letters}`,
      `Digits: ${stats.digits}`,
      `Punctuation & Symbols: ${stats.punctuation}`,
      `Words: ${stats.words}`,
      `Lines: ${stats.lines}`,
      `UTF-8 Bytes: ${stats.bytesUtf8}`,
      '',
      'Text:',
      text,
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'character-count.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      {/* Primary Character Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="rounded-xl bg-[#0A1633] text-white p-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#E5C158]">With Spaces</div>
          <div data-testid="cc-with-spaces" className="mt-1 text-2xl sm:text-3xl font-extrabold tabular-nums">
            {stats.withSpaces.toLocaleString()}
          </div>
        </div>
        <div className="rounded-xl bg-[#7C3AED] text-white p-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-purple-100">Without Spaces</div>
          <div data-testid="cc-without-spaces" className="mt-1 text-2xl sm:text-3xl font-extrabold tabular-nums">
            {stats.withoutSpaces.toLocaleString()}
          </div>
        </div>
        <div className="rounded-xl bg-[#FAF8F3] border border-[#0A1633]/12 p-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#0A1633]/60">Words</div>
          <div data-testid="cc-words" className="mt-1 text-2xl font-extrabold text-[#0A1633] tabular-nums">
            {stats.words.toLocaleString()}
          </div>
        </div>
        <div className="rounded-xl bg-[#FAF8F3] border border-[#0A1633]/12 p-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#0A1633]/60">Letters</div>
          <div className="mt-1 text-2xl font-extrabold text-[#0A1633] tabular-nums">
            {stats.letters.toLocaleString()}
          </div>
        </div>
        <div className="rounded-xl bg-[#FAF8F3] border border-[#0A1633]/12 p-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#0A1633]/60">Spaces</div>
          <div className="mt-1 text-2xl font-extrabold text-[#0A1633] tabular-nums">
            {stats.spaces.toLocaleString()}
          </div>
        </div>
        <div className="rounded-xl bg-[#FAF8F3] border border-[#0A1633]/12 p-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#0A1633]/60">UTF-8 Bytes</div>
          <div className="mt-1 text-2xl font-extrabold text-[#0A1633] tabular-nums">
            {stats.bytesUtf8.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Input Area */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="char-counter-input" className="text-xs font-bold uppercase tracking-wider text-[#0A1633]">
            Enter or Paste Text
          </label>
          <span className="text-xs text-[#0A1633]/65 tabular-nums">
            Digits: <strong className="text-[#0A1633]">{stats.digits}</strong> · Symbols:{' '}
            <strong className="text-[#0A1633]">{stats.punctuation}</strong> · Lines:{' '}
            <strong className="text-[#0A1633]">{stats.lines}</strong>
          </span>
        </div>
        <textarea
          id="char-counter-input"
          rows={7}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type or paste text to count characters with and without spaces..."
          className="w-full rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3]/60 p-4 text-sm leading-relaxed text-[#0A1633] focus:bg-white focus:border-[#7C3AED] focus:outline-none"
        />
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleCopy}
          disabled={!text}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-white text-xs sm:text-sm font-semibold cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4 text-[#E5C158]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Copied!' : 'Copy Text'}</span>
        </button>
        <button
          type="button"
          onClick={handleDownload}
          disabled={!text}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#C9A227] hover:bg-[#B8911E] disabled:opacity-45 text-[#0A1633] text-xs sm:text-sm font-bold cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Download Stats (.txt)</span>
        </button>
        <button
          type="button"
          onClick={() => setText('')}
          disabled={!text}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#0A1633]/20 text-xs sm:text-sm font-semibold text-[#0A1633] hover:text-rose-700 hover:border-rose-300 disabled:opacity-40 cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
          <span>Clear</span>
        </button>
      </div>

      {/* Social & SEO Character Limits */}
      <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-3">
        <div className="text-xs font-bold uppercase tracking-wider text-[#0A1633]">
          Platform &amp; SEO Character Limit Check
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {PLATFORM_LIMITS.map((item) => {
            const pct = Math.min(100, Math.round((stats.withSpaces / item.limit) * 100));
            const remaining = item.limit - stats.withSpaces;
            const over = remaining < 0;
            return (
              <div key={item.label} className="rounded-lg bg-white border border-[#0A1633]/10 p-3 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#0A1633]">{item.label}</span>
                  <span className={`font-bold tabular-nums ${over ? 'text-rose-600' : 'text-emerald-700'}`}>
                    {stats.withSpaces} / {item.limit}
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#0A1633]/10 overflow-hidden">
                  <div
                    className={`h-full transition-all ${over ? 'bg-rose-600' : pct > 85 ? 'bg-[#C9A227]' : 'bg-[#7C3AED]'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="text-[11px] text-[#0A1633]/65 tabular-nums">
                  {over ? `${Math.abs(remaining)} chars over limit` : `${remaining} chars remaining`}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

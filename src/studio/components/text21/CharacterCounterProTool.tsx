import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Trash2 } from 'lucide-react';
import { downloadTxtFile } from './textExportHelper';

export const CharacterCounterProTool: React.FC = () => {
  const [text, setText] = useState(
    'Launch your campaign faster with live character limits for Twitter/X (280 chars) and SMS segments (160 chars).',
  );
  const [copied, setCopied] = useState(false);

  const metrics = useMemo(() => {
    const withSpaces = text.length;
    const withoutSpaces = text.replace(/\s/g, '').length;
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;
    const lines = text.length === 0 ? 0 : text.split(/\r?\n/).length;
    const utf8Bytes = new TextEncoder().encode(text).length;

    const twitterLimit = 280;
    const twitterRemaining = twitterLimit - withSpaces;
    const twitterPct = Math.min(100, (withSpaces / twitterLimit) * 100);

    const smsLimit = 160;
    const smsRemaining = smsLimit - withSpaces;
    const smsSegments = withSpaces === 0 ? 0 : withSpaces <= 160 ? 1 : Math.ceil(withSpaces / 153);
    const smsPct = Math.min(100, (withSpaces / smsLimit) * 100);

    const metaTitleRemaining = 60 - withSpaces;
    const metaDescRemaining = 160 - withSpaces;

    return {
      withSpaces,
      withoutSpaces,
      words,
      lines,
      utf8Bytes,
      twitterRemaining,
      twitterPct,
      smsRemaining,
      smsSegments,
      smsPct,
      metaTitleRemaining,
      metaDescRemaining,
    };
  }, [text]);

  useEffect(() => {
    setCopied(false);
  }, [text]);

  const buildOutput = () =>
    [
      `Characters (with spaces): ${metrics.withSpaces}`,
      `Characters (without spaces): ${metrics.withoutSpaces}`,
      `Words: ${metrics.words}`,
      `Lines: ${metrics.lines}`,
      `UTF-8 Bytes: ${metrics.utf8Bytes}`,
      `Twitter/X (280): ${metrics.twitterRemaining >= 0 ? `${metrics.twitterRemaining} left` : `${Math.abs(metrics.twitterRemaining)} over`}`,
      `SMS (160): ${metrics.smsSegments} segment(s) (${metrics.smsRemaining >= 0 ? `${metrics.smsRemaining} left` : `${Math.abs(metrics.smsRemaining)} over`})`,
      '',
      text,
    ].join('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    downloadTxtFile('character-count-report.txt', buildOutput());
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="rounded-xl bg-[#0A1633] text-white p-4">
          <p className="text-[11px] uppercase tracking-wider text-white/70 font-semibold">With Spaces</p>
          <p data-testid="cc-with-spaces" className="mt-1 text-2xl font-extrabold text-[#E5C158] tabular-nums">
            {metrics.withSpaces}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
          <p className="text-[11px] uppercase tracking-wider text-[#0A1633]/60 font-semibold">No Spaces</p>
          <p data-testid="cc-no-spaces" className="mt-1 text-2xl font-extrabold text-[#7C3AED] tabular-nums">
            {metrics.withoutSpaces}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
          <p className="text-[11px] uppercase tracking-wider text-[#0A1633]/60 font-semibold">Words</p>
          <p data-testid="cc-words" className="mt-1 text-2xl font-extrabold text-[#0A1633] tabular-nums">
            {metrics.words}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
          <p className="text-[11px] uppercase tracking-wider text-[#0A1633]/60 font-semibold">Lines</p>
          <p data-testid="cc-lines" className="mt-1 text-2xl font-extrabold text-[#0A1633] tabular-nums">
            {metrics.lines}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
          <p className="text-[11px] uppercase tracking-wider text-[#0A1633]/60 font-semibold">UTF-8 Bytes</p>
          <p className="mt-1 text-2xl font-extrabold text-[#0A1633] tabular-nums">{metrics.utf8Bytes}</p>
        </div>
      </div>

      <label className="block space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold text-[#0A1633]">Type or Paste Text</span>
          <button
            type="button"
            onClick={() => setText('')}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#0A1633]/65 hover:text-red-600 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        </div>
        <textarea
          rows={6}
          aria-label="Character Counter Input Text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Start typing to track live character limits..."
          className="w-full p-4 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white text-sm text-[#0A1633]"
        />
      </label>

      {/* Platform Limit Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2">
          <div className="flex justify-between text-xs font-bold">
            <span className="text-[#0A1633]">Twitter / X Post Limit (280 chars)</span>
            <span
              data-testid="cc-twitter-status"
              className={metrics.twitterRemaining < 0 ? 'text-red-600' : 'text-[#16A34A]'}
            >
              {metrics.twitterRemaining >= 0
                ? `${metrics.twitterRemaining} remaining`
                : `${Math.abs(metrics.twitterRemaining)} over limit`}
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-white border border-[#0A1633]/10 overflow-hidden">
            <div
              className={`h-full transition-all ${metrics.twitterRemaining < 0 ? 'bg-red-600' : 'bg-[#7C3AED]'}`}
              style={{ width: `${metrics.twitterPct}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2">
          <div className="flex justify-between text-xs font-bold">
            <span className="text-[#0A1633]">SMS Message Limit (160 chars)</span>
            <span
              data-testid="cc-sms-status"
              className={metrics.smsRemaining < 0 ? 'text-[#C9A227]' : 'text-[#16A34A]'}
            >
              {metrics.smsSegments} SMS •{' '}
              {metrics.smsRemaining >= 0
                ? `${metrics.smsRemaining} left`
                : `${Math.abs(metrics.smsRemaining)} over 1 SMS`}
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-white border border-[#0A1633]/10 overflow-hidden">
            <div
              className={`h-full transition-all ${metrics.smsRemaining < 0 ? 'bg-[#C9A227]' : 'bg-[#0A1633]'}`}
              style={{ width: `${metrics.smsPct}%` }}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3 flex justify-between font-semibold">
          <span>Google SEO Title (60 chars)</span>
          <span className={metrics.metaTitleRemaining < 0 ? 'text-red-600 font-bold' : 'text-[#16A34A] font-bold'}>
            {metrics.withSpaces} / 60
          </span>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3 flex justify-between font-semibold">
          <span>SEO Meta Description (160 chars)</span>
          <span className={metrics.metaDescRemaining < 0 ? 'text-red-600 font-bold' : 'text-[#16A34A] font-bold'}>
            {metrics.withSpaces} / 160
          </span>
        </div>
      </div>

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Text Copied' : 'Copy Text'}</span>
        </button>
        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Download .txt</span>
        </button>
      </div>
    </div>
  );
};

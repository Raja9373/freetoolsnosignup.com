import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Smile, Trash2 } from 'lucide-react';
import {
  copyTextToClipboard,
  downloadTextFile,
  findEmojis,
  stripEmojis,
} from './text30Export';

const SAMPLE_EMOJI_TEXT =
  'Launching our brand-new update today! 🚀✨ Enjoy 100% free browser tools 💻🔥 with zero signup needed 🎉🙌🇮🇳 🚀';

export const EmojiRemoverTool: React.FC = () => {
  const [text, setText] = useState<string>(SAMPLE_EMOJI_TEXT);
  const [replaceWithTag, setReplaceWithTag] = useState<boolean>(false);
  const [collapseSpaces, setCollapseSpaces] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);

  const analysis = useMemo(() => {
    const found = findEmojis(text);
    const freqMap = new Map<string, number>();
    for (const e of found) {
      freqMap.set(e, (freqMap.get(e) ?? 0) + 1);
    }
    const uniqueEmojis = Array.from(freqMap.entries())
      .map(([emoji, count]) => ({ emoji, count }))
      .sort((a, b) => b.count - a.count);

    let cleaned = stripEmojis(text, replaceWithTag ? '[emoji]' : '');
    if (collapseSpaces && !replaceWithTag) {
      cleaned = cleaned.replace(/[ \t]{2,}/g, ' ').replace(/ +([,.;:!?])/g, '$1').trim();
    }

    return {
      found,
      totalCount: found.length,
      uniqueEmojis,
      cleaned,
    };
  }, [text, replaceWithTag, collapseSpaces]);

  useEffect(() => {
    setCopied(false);
  }, [analysis.cleaned]);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(analysis.cleaned);
    setCopied(ok);
  };

  const handleDownload = () => {
    downloadTextFile('emoji-cleaned-text.txt', analysis.cleaned);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <Smile className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Emoji Detector &amp; Remover</h2>
              <p className="text-xs text-slate-500">Unicode Extended Pictographic, ZWJ &amp; Flag detection • Strip or replace with [emoji]</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setText('')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Cleaned'}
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

        <div className="mb-4 flex flex-wrap gap-5 text-xs font-semibold text-[#0A1633]">
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input
              id="emoji-replace-tag"
              type="checkbox"
              checked={replaceWithTag}
              onChange={(e) => setReplaceWithTag(e.target.checked)}
              className="h-4 w-4 rounded accent-[#0A1633]"
            />
            Replace emojis with [emoji] placeholder instead of deleting
          </label>
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={collapseSpaces}
              disabled={replaceWithTag}
              onChange={(e) => setCollapseSpaces(e.target.checked)}
              className="h-4 w-4 rounded accent-[#0A1633]"
            />
            Tidy extra spaces left after removal
          </label>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div>
            <label htmlFor="emoji-input" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Text With Emojis
            </label>
            <textarea
              id="emoji-input"
              rows={7}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste social posts, messages, or documents containing emojis..."
              className="w-full rounded-xl border border-slate-300 p-3.5 text-sm leading-relaxed text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
          <div>
            <p className="mb-1.5 text-xs font-semibold text-slate-700">
              {replaceWithTag ? 'Output with [emoji] Placeholders' : 'Emoji-Free Cleaned Text'}
            </p>
            <pre
              data-testid="emoji-output"
              className="min-h-[178px] whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-[#FAF8F3] p-3.5 font-sans text-sm leading-relaxed text-[#0A1633]"
            >
              {analysis.cleaned || 'Cleaned text will appear here...'}
            </pre>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-4">
          <div className="rounded-xl bg-[#0A1633] p-4 text-white">
            <p className="text-xs text-slate-300">Total Emojis Found</p>
            <p data-testid="emoji-count" className="mt-1 text-2xl font-extrabold text-[#E5C158]">
              {analysis.totalCount}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Unique Emojis</p>
            <p className="mt-1 text-2xl font-extrabold text-[#0A1633]">
              {analysis.uniqueEmojis.length}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-4">
            <p className="text-xs text-slate-600">Cleaned Length</p>
            <p className="mt-1 text-2xl font-extrabold text-[#16A34A]">
              {analysis.cleaned.length} chars
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-3 text-sm font-bold text-[#0A1633]">
          Detected Emojis ({analysis.uniqueEmojis.length} unique)
        </h3>
        {analysis.uniqueEmojis.length === 0 ? (
          <p className="text-xs text-slate-500">No emojis detected in the current text.</p>
        ) : (
          <div data-testid="emoji-list" className="flex flex-wrap gap-2">
            {analysis.uniqueEmojis.map((item) => (
              <span
                key={item.emoji}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-semibold text-[#0A1633]"
              >
                <span>{item.emoji}</span>
                <span className="text-xs text-[#16A34A]">×{item.count}</span>
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

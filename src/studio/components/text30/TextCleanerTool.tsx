import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Sparkles, Trash2 } from 'lucide-react';
import {
  copyTextToClipboard,
  downloadTextFile,
  findEmojis,
  stripEmojis,
} from './text30Export';

const SAMPLE_MESSY_TEXT = `   Hello   World!!  🚀🔥   Visit https://example.com/offer?id=42 right now!   

   Order   #98451 confirmed   🎉   with   extra    spaces   and @#$% symbols.   

   Contact www.freetoolsnosignup.com for 100% free tools!   `;

const URL_REGEX = /(?:https?:\/\/|www\.)[^\s<>()]+/gi;

export const TextCleanerTool: React.FC = () => {
  const [text, setText] = useState<string>(SAMPLE_MESSY_TEXT);
  const [removeExtraSpaces, setRemoveExtraSpaces] = useState<boolean>(true);
  const [removeEmptyLines, setRemoveEmptyLines] = useState<boolean>(true);
  const [removeEmojis, setRemoveEmojis] = useState<boolean>(true);
  const [removeUrls, setRemoveUrls] = useState<boolean>(true);
  const [removeNumbers, setRemoveNumbers] = useState<boolean>(false);
  const [removeSpecialChars, setRemoveSpecialChars] = useState<boolean>(false);
  const [trimLines, setTrimLines] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(() => {
    let working = text.replace(/\r\n/g, '\n');

    let urlsRemoved = 0;
    let emojisRemoved = 0;
    let numbersRemoved = 0;
    let specialCharsRemoved = 0;
    let emptyLinesRemoved = 0;
    let extraSpacesCollapsed = 0;

    if (removeUrls) {
      const matches = working.match(URL_REGEX);
      urlsRemoved = matches ? matches.length : 0;
      working = working.replace(URL_REGEX, '');
    }

    if (removeEmojis) {
      const found = findEmojis(working);
      emojisRemoved = found.length;
      working = stripEmojis(working, '');
    }

    if (removeNumbers) {
      const nums = working.match(/\d+/g);
      numbersRemoved = nums ? nums.length : 0;
      working = working.replace(/\d+/g, '');
    }

    if (removeSpecialChars) {
      const specials = working.match(/[^\p{L}\p{N}\s.,!?'"-]/gu);
      specialCharsRemoved = specials ? specials.length : 0;
      working = working.replace(/[^\p{L}\p{N}\s.,!?'"-]/gu, '');
    }

    if (removeExtraSpaces) {
      const beforeLen = working.length;
      working = working.replace(/[ \t]{2,}/g, ' ');
      extraSpacesCollapsed = Math.max(0, beforeLen - working.length);
    }

    if (trimLines) {
      working = working
        .split('\n')
        .map((line) => line.trim())
        .join('\n');
    }

    if (removeEmptyLines) {
      const lines = working.split('\n');
      const nonEmpty = lines.filter((line) => line.trim().length > 0);
      emptyLinesRemoved = lines.length - nonEmpty.length;
      working = nonEmpty.join('\n');
    }

    const charsRemoved = Math.max(0, text.length - working.length);

    return {
      cleaned: working,
      charsRemoved,
      urlsRemoved,
      emojisRemoved,
      numbersRemoved,
      specialCharsRemoved,
      emptyLinesRemoved,
      extraSpacesCollapsed,
    };
  }, [
    text,
    removeExtraSpaces,
    removeEmptyLines,
    removeEmojis,
    removeUrls,
    removeNumbers,
    removeSpecialChars,
    trimLines,
  ]);

  useEffect(() => {
    setCopied(false);
  }, [result.cleaned]);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(result.cleaned);
    setCopied(ok);
  };

  const handleDownload = () => {
    downloadTextFile('cleaned-text.txt', result.cleaned);
  };

  const toggles: Array<{
    id: string;
    label: string;
    checked: boolean;
    onChange: (v: boolean) => void;
  }> = [
    { id: 'tc-spaces', label: 'Remove extra spaces', checked: removeExtraSpaces, onChange: setRemoveExtraSpaces },
    { id: 'tc-empty', label: 'Remove empty lines', checked: removeEmptyLines, onChange: setRemoveEmptyLines },
    { id: 'tc-emojis', label: 'Remove emojis', checked: removeEmojis, onChange: setRemoveEmojis },
    { id: 'tc-urls', label: 'Remove URLs', checked: removeUrls, onChange: setRemoveUrls },
    { id: 'tc-numbers', label: 'Remove numbers', checked: removeNumbers, onChange: setRemoveNumbers },
    { id: 'tc-special', label: 'Remove special chars', checked: removeSpecialChars, onChange: setRemoveSpecialChars },
    { id: 'tc-trim', label: 'Trim lines', checked: trimLines, onChange: setTrimLines },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">All-in-One Text Cleaner</h2>
              <p className="text-xs text-slate-500">Strip extra spaces, empty lines, emojis, URLs, numbers &amp; symbols in one click</p>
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

        <div className="mb-4 grid grid-cols-2 gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 sm:grid-cols-3 lg:grid-cols-4">
          {toggles.map((tog) => (
            <label
              key={tog.id}
              htmlFor={tog.id}
              className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#0A1633]"
            >
              <input
                id={tog.id}
                type="checkbox"
                checked={tog.checked}
                onChange={(e) => tog.onChange(e.target.checked)}
                className="h-4 w-4 rounded accent-[#0A1633]"
              />
              {tog.label}
            </label>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div>
            <label htmlFor="cleaner-input" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Messy Input Text ({text.length} chars)
            </label>
            <textarea
              id="cleaner-input"
              rows={8}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste raw text to clean..."
              className="w-full rounded-xl border border-slate-300 p-3.5 text-sm leading-relaxed text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
            />
          </div>
          <div>
            <p className="mb-1.5 text-xs font-semibold text-slate-700">
              Live Cleaned Output ({result.cleaned.length} chars)
            </p>
            <pre
              data-testid="cleaner-output"
              className="min-h-[202px] whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-[#FAF8F3] p-3.5 font-sans text-sm leading-relaxed text-[#0A1633]"
            >
              {result.cleaned || 'Cleaned output appears here...'}
            </pre>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          <div className="rounded-xl bg-[#0A1633] p-3 text-white">
            <p className="text-[11px] text-slate-300">Chars Removed</p>
            <p data-testid="cleaner-removed-chars" className="mt-1 text-xl font-extrabold text-[#E5C158]">
              {result.charsRemoved}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-3">
            <p className="text-[11px] text-slate-600">Extra Spaces</p>
            <p className="mt-1 text-xl font-extrabold text-[#0A1633]">{result.extraSpacesCollapsed}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-3">
            <p className="text-[11px] text-slate-600">Empty Lines</p>
            <p className="mt-1 text-xl font-extrabold text-[#0A1633]">{result.emptyLinesRemoved}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-3">
            <p className="text-[11px] text-slate-600">Emojis</p>
            <p className="mt-1 text-xl font-extrabold text-[#16A34A]">{result.emojisRemoved}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-3">
            <p className="text-[11px] text-slate-600">URLs</p>
            <p className="mt-1 text-xl font-extrabold text-[#7C3AED]">{result.urlsRemoved}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-3">
            <p className="text-[11px] text-slate-600">Number Groups</p>
            <p className="mt-1 text-xl font-extrabold text-[#0A1633]">{result.numbersRemoved}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-3">
            <p className="text-[11px] text-slate-600">Special Chars</p>
            <p className="mt-1 text-xl font-extrabold text-[#0A1633]">{result.specialCharsRemoved}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

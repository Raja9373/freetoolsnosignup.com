import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Trash2 } from 'lucide-react';
import { downloadTxtFile } from './dev23Export';

interface RegexMatchItem {
  matchNumber: number;
  value: string;
  index: number;
  endIndex: number;
  groups: string[];
}

const PRESETS = [
  { label: 'Numbers', pattern: '\\d+', flags: 'g', sample: 'Order 123, Qty 45' },
  { label: 'Email', pattern: '[\\w.+-]+@[\\w-]+\\.[\\w.-]+', flags: 'gi', sample: 'Contact asha.dev@example.com or support@tools.io today.' },
  { label: 'URL', pattern: 'https?:\\/\\/[^\\s]+', flags: 'gi', sample: 'Docs at https://example.com/docs and http://localhost:3000/api' },
  { label: 'Phone', pattern: '\\+?\\d{1,3}[-.\\s]?\\(?\\d{3}\\)?[-.\\s]?\\d{3}[-.\\s]?\\d{4}', flags: 'g', sample: 'Call +1-415-555-0192 or (212) 555-0148.' },
  { label: 'Date', pattern: '(\\d{4})-(\\d{2})-(\\d{2})', flags: 'g', sample: 'Release dates: 2025-11-14 and 2026-03-01.' },
];

export const RegexTesterTool: React.FC = () => {
  const [pattern, setPattern] = useState('\\d+');
  const [flags, setFlags] = useState<{ g: boolean; i: boolean; m: boolean; s: boolean }>({
    g: true,
    i: false,
    m: false,
    s: false,
  });
  const [testText, setTestText] = useState('Order 123, Qty 45');
  const [replacement, setReplacement] = useState('[$&]');
  const [copied, setCopied] = useState(false);

  const flagString = `${flags.g ? 'g' : ''}${flags.i ? 'i' : ''}${flags.m ? 'm' : ''}${flags.s ? 's' : ''}`;

  const result = useMemo(() => {
    if (!pattern) {
      return { matches: [] as RegexMatchItem[], replaced: testText, error: '' };
    }
    try {
      const regex = new RegExp(pattern, flagString);
      const matches: RegexMatchItem[] = [];

      if (flags.g) {
        let m: RegExpExecArray | null;
        let guard = 0;
        while ((m = regex.exec(testText)) !== null && guard < 500) {
          guard += 1;
          matches.push({
            matchNumber: matches.length + 1,
            value: m[0],
            index: m.index,
            endIndex: m.index + m[0].length,
            groups: m.slice(1).map((g) => (g === undefined ? 'undefined' : g)),
          });
          if (m[0].length === 0) {
            regex.lastIndex += 1;
          }
        }
      } else {
        const m = regex.exec(testText);
        if (m) {
          matches.push({
            matchNumber: 1,
            value: m[0],
            index: m.index,
            endIndex: m.index + m[0].length,
            groups: m.slice(1).map((g) => (g === undefined ? 'undefined' : g)),
          });
        }
      }

      const replaceRegex = new RegExp(pattern, flagString);
      const replaced = testText.replace(replaceRegex, replacement);
      return { matches, replaced, error: '' };
    } catch (err) {
      return {
        matches: [] as RegexMatchItem[],
        replaced: testText,
        error: err instanceof Error ? err.message : 'Invalid regular expression.',
      };
    }
  }, [pattern, flagString, flags.g, testText, replacement]);

  useEffect(() => {
    setCopied(false);
  }, [pattern, flagString, testText, replacement]);

  const toggleFlag = (key: 'g' | 'i' | 'm' | 's') => {
    setFlags((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const applyPreset = (p: (typeof PRESETS)[number]) => {
    setPattern(p.pattern);
    setFlags({
      g: p.flags.includes('g'),
      i: p.flags.includes('i'),
      m: p.flags.includes('m'),
      s: p.flags.includes('s'),
    });
    setTestText(p.sample);
  };

  const buildReport = () =>
    [
      `=== REGEX TESTER REPORT ===`,
      `Pattern: /${pattern}/${flagString}`,
      `Matches Found: ${result.matches.length}`,
      '',
      'Matches:',
      ...(result.matches.length > 0
        ? result.matches.map(
            (m) =>
              `#${m.matchNumber} "${m.value}" (index ${m.index}..${m.endIndex})${
                m.groups.length > 0 ? ` | groups: [${m.groups.join(', ')}]` : ''
              }`,
          )
        : ['None']),
      '',
      'Replaced Output:',
      result.replaced,
    ].join('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(result.replaced);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    downloadTxtFile('regex-test-report.txt', buildReport());
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      {/* Presets */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-[#0A1633]/70">Common Presets:</span>
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => applyPreset(p)}
              className="px-3 py-1.5 rounded-lg bg-[#FAF8F3] border border-[#0A1633]/15 hover:border-[#7C3AED] text-xs font-bold text-[#0A1633] cursor-pointer whitespace-nowrap"
            >
              {p.label}
            </button>
          ))}
        </div>
        <div className="text-xs font-bold text-[#7C3AED] tabular-nums">
          Matches: <span data-testid="regex-match-count">{result.matches.length}</span>
        </div>
      </div>

      {/* Pattern + Flags */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <label className="block space-y-1.5 md:col-span-2">
          <span className="text-sm font-bold text-[#0A1633]">Regular Expression Pattern</span>
          <div className="flex items-center rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus-within:bg-white px-3">
            <span className="font-mono text-sm text-[#0A1633]/45">/</span>
            <input
              type="text"
              aria-label="Regex Pattern"
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              placeholder="\d+"
              spellCheck={false}
              className="w-full px-2 py-3 bg-transparent font-mono text-sm text-[#0A1633] focus:outline-none"
            />
            <span className="font-mono text-sm text-[#7C3AED] font-bold">/{flagString}</span>
          </div>
        </label>

        <div className="space-y-1.5">
          <span className="text-sm font-bold text-[#0A1633] block">Flags</span>
          <div className="flex items-center gap-1.5">
            {(['g', 'i', 'm', 's'] as const).map((flag) => (
              <button
                key={flag}
                type="button"
                onClick={() => toggleFlag(flag)}
                aria-pressed={flags[flag]}
                className={`flex-1 py-3 rounded-xl font-mono text-xs font-extrabold border cursor-pointer ${
                  flags[flag]
                    ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                    : 'bg-[#FAF8F3] text-[#0A1633]/60 border-[#0A1633]/15'
                }`}
              >
                {flag}
              </button>
            ))}
          </div>
        </div>
      </div>

      {result.error && (
        <div role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-mono text-red-900">
          {result.error}
        </div>
      )}

      {/* Test Text */}
      <label className="block space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold text-[#0A1633]">Test Text</span>
          <button
            type="button"
            onClick={() => setTestText('')}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#0A1633]/65 hover:text-red-600 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        </div>
        <textarea
          rows={4}
          aria-label="Regex Test Text"
          value={testText}
          onChange={(e) => setTestText(e.target.value)}
          placeholder="Paste text to test against your pattern..."
          spellCheck={false}
          className="w-full p-4 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white font-mono text-sm text-[#0A1633] leading-relaxed"
        />
      </label>

      {/* Match List */}
      <div className="space-y-2">
        <p className="text-sm font-bold text-[#0A1633]">Live Matches &amp; Capture Groups</p>
        {result.matches.length > 0 ? (
          <div data-testid="regex-matches" className="overflow-x-auto rounded-xl border border-[#0A1633]/12">
            <table className="w-full text-xs border-collapse font-mono tabular-nums">
              <thead className="bg-[#0A1633] text-[#E5C158]">
                <tr>
                  <th className="px-3 py-2 text-left">#</th>
                  <th className="px-3 py-2 text-left">Match</th>
                  <th className="px-3 py-2 text-left">Index</th>
                  <th className="px-3 py-2 text-left">Groups</th>
                </tr>
              </thead>
              <tbody>
                {result.matches.map((m) => (
                  <tr key={m.matchNumber} className="odd:bg-white even:bg-[#FAF8F3] border-t border-[#0A1633]/10">
                    <td className="px-3 py-2 font-bold text-[#7C3AED]">{m.matchNumber}</td>
                    <td className="px-3 py-2 font-bold text-[#0A1633]">{m.value}</td>
                    <td className="px-3 py-2 text-[#0A1633]/75">
                      {m.index}–{m.endIndex}
                    </td>
                    <td className="px-3 py-2 text-[#0A1633]/80">
                      {m.groups.length > 0 ? m.groups.map((g, i) => `$${i + 1}="${g}"`).join(' · ') : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs text-[#0A1633]/60 bg-[#FAF8F3] rounded-xl p-3.5 border border-[#0A1633]/10">
            No matches found for the current pattern and flags.
          </p>
        )}
      </div>

      {/* Replace Mode */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="block space-y-2">
          <span className="text-sm font-bold text-[#0A1633]">Replacement Pattern</span>
          <input
            type="text"
            aria-label="Regex Replacement Pattern"
            value={replacement}
            onChange={(e) => setReplacement(e.target.value)}
            placeholder="e.g. [$&] or $1"
            spellCheck={false}
            className="w-full px-4 py-3 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white font-mono text-sm text-[#0A1633]"
          />
        </label>
        <label className="block space-y-2">
          <span className="text-sm font-bold text-[#0A1633]">Live Replaced Output</span>
          <textarea
            rows={3}
            readOnly
            aria-label="Regex Replaced Output"
            data-testid="regex-replaced"
            value={result.replaced}
            spellCheck={false}
            className="w-full p-3.5 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] font-mono text-sm text-[#0A1633]"
          />
        </label>
      </div>

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Replaced Output Copied' : 'Copy Replaced Output'}</span>
        </button>
        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>Download .txt</span>
        </button>
      </div>
    </div>
  );
};

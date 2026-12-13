import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, Trash2 } from 'lucide-react';
import { analyzeWordStats, convertCaseText, type CaseMode } from '../../engines/writingBatch8Engine';

const CASE_ACTIONS: Array<{ mode: CaseMode; label: string; sample: string }> = [
  { mode: 'upper', label: 'UPPERCASE', sample: 'HELLO WORLD' },
  { mode: 'lower', label: 'lowercase', sample: 'hello world' },
  { mode: 'title', label: 'Title Case', sample: 'The Art of Writing' },
  { mode: 'sentence', label: 'Sentence case', sample: 'Hello world. New line.' },
  { mode: 'camel', label: 'camelCase', sample: 'helloWorldText' },
  { mode: 'pascal', label: 'PascalCase', sample: 'HelloWorldText' },
  { mode: 'snake', label: 'snake_case', sample: 'hello_world_text' },
  { mode: 'kebab', label: 'kebab-case', sample: 'hello-world-text' },
  { mode: 'alternating', label: 'aLtErNaTiNg', sample: 'hElLo WoRlD' },
  { mode: 'inverse', label: 'InVeRsE', sample: 'hELLO wORLD' },
];

export const CaseConverterTool: React.FC = () => {
  const [sourceText, setSourceText] = useState(
    'the quick brown fox jumps over the lazy dog. convert any headline, essay, or code variable in one click!',
  );
  const [activeMode, setActiveMode] = useState<CaseMode>('title');
  const [copied, setCopied] = useState(false);

  const convertedText = useMemo(
    () => convertCaseText(sourceText, activeMode),
    [sourceText, activeMode],
  );
  const stats = useMemo(() => analyzeWordStats(convertedText), [convertedText]);

  const handleCopy = async () => {
    if (!convertedText) return;
    await navigator.clipboard.writeText(convertedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleApplyToInput = () => {
    setSourceText(convertedText);
  };

  const handleDownload = () => {
    if (!convertedText) return;
    const blob = new Blob([convertedText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `converted-${activeMode}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      {/* Mode Selector Buttons */}
      <div className="space-y-2.5">
        <div className="text-xs font-bold uppercase tracking-wider text-[#0A1633]">
          Select Conversion Mode
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {CASE_ACTIONS.map((btn) => {
            const active = activeMode === btn.mode;
            return (
              <button
                key={btn.mode}
                type="button"
                data-testid={`case-btn-${btn.mode}`}
                onClick={() => setActiveMode(btn.mode)}
                className={`px-3 py-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0A1633] text-white border-[#0A1633]'
                    : 'bg-[#FAF8F3] hover:bg-white text-[#0A1633] border-[#0A1633]/15'
                }`}
              >
                <div className="text-xs font-bold">{btn.label}</div>
                <div className={`text-[11px] truncate mt-0.5 ${active ? 'text-[#E5C158]' : 'text-[#0A1633]/55'}`}>
                  {btn.sample}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Input & Converted Output Side by Side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label htmlFor="case-source-input" className="text-xs font-bold uppercase tracking-wider text-[#0A1633]">
              Original Text
            </label>
            <button
              type="button"
              onClick={() => setSourceText('')}
              disabled={!sourceText}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A1633]/65 hover:text-rose-700 disabled:opacity-40 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear
            </button>
          </div>
          <textarea
            id="case-source-input"
            rows={7}
            value={sourceText}
            onChange={(e) => setSourceText(e.target.value)}
            placeholder="Paste or type your text here..."
            className="w-full rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3]/60 p-4 text-sm leading-relaxed text-[#0A1633] focus:bg-white focus:border-[#7C3AED] focus:outline-none"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label htmlFor="case-output-text" className="text-xs font-bold uppercase tracking-wider text-[#7C3AED]">
              Converted Output ({CASE_ACTIONS.find((c) => c.mode === activeMode)?.label})
            </label>
            <span className="text-xs text-[#0A1633]/65 tabular-nums">
              {stats.words} words · {stats.characters} chars
            </span>
          </div>
          <textarea
            id="case-output-text"
            data-testid="case-output"
            readOnly
            rows={7}
            value={convertedText}
            className="w-full rounded-xl border border-[#7C3AED]/30 bg-[#FAF8F3] p-4 text-sm leading-relaxed text-[#0A1633] focus:outline-none"
          />
        </div>
      </div>

      {/* Action Bar */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleCopy}
          disabled={!convertedText}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-white text-xs sm:text-sm font-semibold cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4 text-[#E5C158]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Copied Output!' : 'Copy Converted Text'}</span>
        </button>
        <button
          type="button"
          onClick={handleDownload}
          disabled={!convertedText}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#C9A227] hover:bg-[#B8911E] disabled:opacity-45 text-[#0A1633] text-xs sm:text-sm font-bold cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Download .TXT</span>
        </button>
        <button
          type="button"
          onClick={handleApplyToInput}
          disabled={!convertedText}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#0A1633]/20 text-xs sm:text-sm font-semibold text-[#0A1633] hover:bg-[#FAF8F3] disabled:opacity-40 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Replace Input</span>
        </button>
      </div>
    </div>
  );
};

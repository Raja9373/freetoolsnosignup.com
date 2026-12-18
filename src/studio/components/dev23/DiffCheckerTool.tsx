import React, { useState } from 'react';
import { Copy, Check, FileDiff } from 'lucide-react';

export const DiffCheckerTool: React.FC = () => {
  const [oldText, setOldText] = useState('Hello world\nThis is original text line 2\nLine 3');
  const [newText, setNewText] = useState('Hello world updated\nThis is original text line 2\nLine 4 added');
  const [copied, setCopied] = useState(false);

  const oldLines = oldText.split('\n');
  const newLines = newText.split('\n');
  const maxLines = Math.max(oldLines.length, newLines.length);

  const handleCopy = async () => {
    const diffReport = `=== DIFF REPORT ===\nOLD:\n${oldText}\n\nNEW:\n${newText}`;
    await navigator.clipboard.writeText(diffReport);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#0A1633]">Side-by-Side Diff Checker</h2>
          <p className="text-xs text-[#0A1633]/70 mt-1">
            Compare text revisions and code snippets side by side with line highlighting.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] font-bold text-xs cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Copied' : 'Copy Diff Report'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="block space-y-2">
          <span className="text-sm font-bold text-[#0A1633]">Original Text (Old)</span>
          <textarea
            rows={6}
            value={oldText}
            onChange={(e) => setOldText(e.target.value)}
            className="w-full p-4 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] font-mono text-xs text-[#0A1633] leading-relaxed"
          />
        </label>
        <label className="block space-y-2">
          <span className="text-sm font-bold text-[#0A1633]">Modified Text (New)</span>
          <textarea
            rows={6}
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
            className="w-full p-4 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] font-mono text-xs text-[#0A1633] leading-relaxed"
          />
        </label>
      </div>

      <div className="space-y-2">
        <span className="text-sm font-bold text-[#0A1633]">Comparison Highlight</span>
        <div className="rounded-xl border border-[#0A1633]/15 overflow-x-auto font-mono text-xs bg-[#FAF8F3] p-4 space-y-1">
          {Array.from({ length: maxLines }).map((_, i) => {
            const o = oldLines[i] ?? '';
            const n = newLines[i] ?? '';
            const isDiff = o !== n;
            return (
              <div
                key={i}
                className={`grid grid-cols-2 gap-2 p-1.5 rounded ${
                  isDiff ? 'bg-amber-100/60 border border-amber-300' : 'bg-transparent'
                }`}
              >
                <div className={`truncate ${isDiff && !o ? 'text-red-600 line-through' : 'text-[#0A1633]/85'}`}>
                  <span className="text-[#0A1633]/40 mr-2">{i + 1}</span>
                  {o || '—'}
                </div>
                <div className={`truncate ${isDiff && !n ? 'text-red-600 line-through' : isDiff ? 'text-green-700 font-bold' : 'text-[#0A1633]/85'}`}>
                  <span className="text-[#0A1633]/40 mr-2">{i + 1}</span>
                  {n || '—'}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

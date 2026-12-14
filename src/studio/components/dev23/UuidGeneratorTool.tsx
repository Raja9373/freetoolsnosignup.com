import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, RefreshCw } from 'lucide-react';
import { downloadTxtFile } from './dev23Export';

const BATCH_COUNTS = [1, 5, 10, 50] as const;

function generateUuidV4(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function createUniqueUuidBatch(count: number): string[] {
  const unique = new Set<string>();
  while (unique.size < count) {
    unique.add(generateUuidV4());
  }
  return Array.from(unique);
}

export const UuidGeneratorTool: React.FC = () => {
  const [count, setCount] = useState<number>(5);
  const [uppercase, setUppercase] = useState(false);
  const [withHyphens, setWithHyphens] = useState(true);
  const [rawUuids, setRawUuids] = useState<string[]>(() => createUniqueUuidBatch(5));
  const [copied, setCopied] = useState(false);

  const formattedUuids = useMemo(() => {
    return rawUuids.map((id) => {
      const hyphenated = withHyphens ? id : id.replace(/-/g, '');
      return uppercase ? hyphenated.toUpperCase() : hyphenated.toLowerCase();
    });
  }, [rawUuids, uppercase, withHyphens]);

  const outputText = useMemo(() => formattedUuids.join('\n'), [formattedUuids]);
  const uniqueCount = useMemo(() => new Set(formattedUuids).size, [formattedUuids]);

  useEffect(() => {
    setCopied(false);
  }, [outputText]);

  const handleSelectCount = (nextCount: number) => {
    setCount(nextCount);
    setRawUuids(createUniqueUuidBatch(nextCount));
  };

  const handleRegenerate = () => {
    setRawUuids(createUniqueUuidBatch(count));
  };

  const handleCopyAll = async () => {
    try {
      await navigator.clipboard.writeText(outputText);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    downloadTxtFile(`uuids-v4-${count}.txt`, outputText);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="rounded-xl bg-[#0A1633] text-white p-3.5">
          <p className="text-xs text-white/75 font-semibold">UUIDs Generated</p>
          <p data-testid="uuid-count" className="mt-1 text-2xl font-extrabold text-[#E5C158] tabular-nums">
            {formattedUuids.length}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Uniqueness Verified</p>
          <p className="mt-1 text-xl font-extrabold text-[#16A34A] tabular-nums">
            {uniqueCount} / {formattedUuids.length} unique
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5 col-span-2 sm:col-span-1">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Length per ID</p>
          <p className="mt-1 text-2xl font-extrabold text-[#7C3AED] tabular-nums">
            {withHyphens ? 36 : 32} chars
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-[#0A1633]">Quantity:</span>
          {BATCH_COUNTS.map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => handleSelectCount(n)}
              aria-pressed={count === n}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold border cursor-pointer tabular-nums ${
                count === n
                  ? 'bg-[#0A1633] text-[#E5C158] border-[#0A1633]'
                  : 'bg-white text-[#0A1633] border-[#0A1633]/15 hover:border-[#7C3AED]'
              }`}
            >
              {n}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex items-center gap-2 text-xs font-bold text-[#0A1633] cursor-pointer">
            <input
              type="checkbox"
              checked={uppercase}
              onChange={(e) => setUppercase(e.target.checked)}
              className="w-4 h-4 accent-[#7C3AED]"
            />
            <span>Uppercase</span>
          </label>
          <label className="inline-flex items-center gap-2 text-xs font-bold text-[#0A1633] cursor-pointer">
            <input
              type="checkbox"
              checked={withHyphens}
              onChange={(e) => setWithHyphens(e.target.checked)}
              className="w-4 h-4 accent-[#7C3AED]"
            />
            <span>Include Hyphens</span>
          </label>
          <button
            type="button"
            onClick={handleRegenerate}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white border border-[#0A1633]/20 hover:border-[#7C3AED] text-xs font-bold text-[#0A1633] cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#7C3AED]" />
            <span>Generate New</span>
          </button>
        </div>
      </div>

      {/* Output */}
      <label className="block space-y-2">
        <span className="text-sm font-bold text-[#0A1633]">
          Generated RFC 4122 UUID v4 Values (via crypto.randomUUID)
        </span>
        <textarea
          rows={Math.min(12, Math.max(5, count))}
          readOnly
          aria-label="Generated UUID v4 Output"
          data-testid="uuid-output"
          value={outputText}
          spellCheck={false}
          className="w-full p-4 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] font-mono text-sm text-[#0A1633] leading-relaxed"
        />
      </label>

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => void handleCopyAll()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'All UUIDs Copied' : 'Copy All'}</span>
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

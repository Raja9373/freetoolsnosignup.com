import React, { useMemo, useState } from 'react';
import { AlertCircle, ArrowLeftRight, Check, Copy } from 'lucide-react';

interface UrlEncoderDecoderToolProps {
  defaultMode?: 'encode' | 'decode';
}

export const UrlEncoderDecoderTool: React.FC<UrlEncoderDecoderToolProps> = ({
  defaultMode = 'encode',
}) => {
  const [mode, setMode] = useState<'encode' | 'decode'>(defaultMode);
  const [encodeStyle, setEncodeStyle] = useState<'component' | 'full'>('component');
  const [input, setInput] = useState<string>(
    defaultMode === 'encode'
      ? 'https://www.freetoolsnosignup.com/search?q=free tools & tips&lang=en'
      : 'https%3A%2F%2Fwww.freetoolsnosignup.com%2Fsearch%3Fq%3Dfree%20tools%20%26%20tips%26lang%3Den',
  );
  const [copied, setCopied] = useState(false);

  const computed = useMemo(() => {
    if (!input) return { output: '', error: null as string | null };
    try {
      if (mode === 'encode') {
        const out = encodeStyle === 'component' ? encodeURIComponent(input) : encodeURI(input);
        return { output: out, error: null as string | null };
      }
      const normalized = input.replace(/\+/g, '%20');
      const out = encodeStyle === 'component' ? decodeURIComponent(normalized) : decodeURI(normalized);
      return { output: out, error: null as string | null };
    } catch {
      return {
        output: '',
        error: 'Malformed percent-encoding sequence (check incomplete % codes).',
      };
    }
  }, [input, mode, encodeStyle]);

  const parsedQueryParams = useMemo(() => {
    const candidate = mode === 'decode' && computed.output ? computed.output : input;
    try {
      const url = new URL(candidate.trim());
      const rows: Array<[string, string]> = [];
      url.searchParams.forEach((v, k) => rows.push([k, v]));
      return rows;
    } catch {
      return [];
    }
  }, [input, mode, computed.output]);

  const handleSwap = () => {
    if (computed.output && !computed.error) {
      setInput(computed.output);
    }
    setMode((m) => (m === 'encode' ? 'decode' : 'encode'));
  };

  const handleCopy = async () => {
    if (!computed.output) return;
    await navigator.clipboard.writeText(computed.output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-7 space-y-5">
      {/* Mode + Style Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="URL encode or decode"
          className="inline-flex p-1 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10 gap-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'encode'}
            onClick={() => setMode('encode')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              mode === 'encode' ? 'bg-[#0A1633] text-white' : 'text-[#0A1633]/75 hover:text-[#0A1633]'
            }`}
          >
            URL Encode
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'decode'}
            onClick={() => setMode('decode')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              mode === 'decode' ? 'bg-[#0A1633] text-white' : 'text-[#0A1633]/75 hover:text-[#0A1633]'
            }`}
          >
            URL Decode
          </button>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10 gap-1">
          <button
            type="button"
            onClick={() => setEncodeStyle('component')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
              encodeStyle === 'component' ? 'bg-[#7C3AED] text-white' : 'text-[#0A1633]/70'
            }`}
          >
            Component (RFC 3986)
          </button>
          <button
            type="button"
            onClick={() => setEncodeStyle('full')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
              encodeStyle === 'full' ? 'bg-[#7C3AED] text-white' : 'text-[#0A1633]/70'
            }`}
          >
            Full URI (Keep :/?&amp;=)
          </button>
        </div>
      </div>

      {/* Input / Output Boxes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="url-input" className="block text-xs font-semibold text-[#0A1633]/70">
            {mode === 'encode' ? 'Raw URL or Query String' : 'Percent-Encoded URL'}
          </label>
          <textarea
            id="url-input"
            rows={6}
            spellCheck={false}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="w-full p-4 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] focus:bg-white focus:outline-none focus:border-[#7C3AED] font-mono text-xs sm:text-sm text-[#0A1633]"
          />
        </div>

        <div className="space-y-1.5">
          <span className="block text-xs font-semibold text-[#0A1633]/70">
            {mode === 'encode' ? 'Encoded Output' : 'Decoded Output'}
          </span>
          <textarea
            readOnly
            data-testid="url-output"
            rows={6}
            value={computed.output}
            className="w-full p-4 rounded-xl border border-[#C9A227]/35 bg-[#0A1633] text-white font-mono text-xs sm:text-sm focus:outline-none"
          />
        </div>
      </div>

      {computed.error && (
        <div className="flex items-center gap-2 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-800">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{computed.error}</span>
        </div>
      )}

      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#0A1633]/10">
        <button
          type="button"
          onClick={handleSwap}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
        >
          <ArrowLeftRight className="w-4 h-4" />
          <span>Swap &amp; {mode === 'encode' ? 'Decode Back' : 'Encode Back'}</span>
        </button>

        <button
          type="button"
          disabled={!computed.output}
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13244D] text-white text-xs font-bold cursor-pointer disabled:opacity-40 whitespace-nowrap shrink-0"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-[#C9A227]" /> : <Copy className="w-3.5 h-3.5 text-[#C9A227]" />}
          <span>{copied ? 'Copied' : 'Copy Output'}</span>
        </button>
      </div>

      {/* Live Query Parameter Breakdown */}
      {parsedQueryParams.length > 0 && (
        <div className="space-y-2 pt-2">
          <h3 className="text-sm font-bold text-[#0A1633]">Parsed Query Parameters</h3>
          <div className="overflow-x-auto rounded-xl border border-[#0A1633]/10">
            <table className="w-full text-xs sm:text-sm text-left">
              <thead className="bg-[#FAF8F3] text-xs font-semibold text-[#0A1633]/65 border-b border-[#0A1633]/10">
                <tr>
                  <th className="px-4 py-2">Parameter Key</th>
                  <th className="px-4 py-2">Decoded Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0A1633]/8 font-mono">
                {parsedQueryParams.map(([k, v], i) => (
                  <tr key={`${k}-${i}`}>
                    <td className="px-4 py-2 font-semibold text-[#7C3AED]">{k}</td>
                    <td className="px-4 py-2 text-[#0A1633] break-all">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Trash2 } from 'lucide-react';
import { downloadTxtFile } from './dev23Export';

type UrlMode = 'encode-component' | 'decode' | 'encode-full';

interface ParsedParam {
  key: string;
  value: string;
  raw: string;
}

function parseQueryParams(input: string): ParsedParam[] {
  const trimmed = input.trim();
  if (!trimmed) return [];
  let query = '';
  const qIdx = trimmed.indexOf('?');
  if (qIdx >= 0) {
    query = trimmed.slice(qIdx + 1).split('#')[0];
  } else if (trimmed.includes('=') && !trimmed.includes(' ')) {
    query = trimmed.split('#')[0];
  }
  if (!query) return [];

  return query
    .split('&')
    .filter(Boolean)
    .map((pair) => {
      const eqIdx = pair.indexOf('=');
      const rawKey = eqIdx >= 0 ? pair.slice(0, eqIdx) : pair;
      const rawVal = eqIdx >= 0 ? pair.slice(eqIdx + 1) : '';
      const safeDecode = (s: string) => {
        try {
          return decodeURIComponent(s.replace(/\+/g, ' '));
        } catch {
          return s;
        }
      };
      return {
        key: safeDecode(rawKey),
        value: safeDecode(rawVal),
        raw: pair,
      };
    });
}

export const UrlEncoderDecoderTool: React.FC = () => {
  const [mode, setMode] = useState<UrlMode>('encode-component');
  const [input, setInput] = useState('https://www.freetoolsnosignup.com/search?a=1&b=hello world&tag=dev&tools');
  const [copied, setCopied] = useState(false);

  const computed = useMemo(() => {
    let output = '';
    let error = '';
    try {
      if (mode === 'encode-component') {
        output = encodeURIComponent(input);
      } else if (mode === 'encode-full') {
        output = encodeURI(input);
      } else {
        output = decodeURIComponent(input);
      }
    } catch {
      error = 'Malformed percent-encoding sequence in URL input (e.g. incomplete % escape).';
    }
    const params = parseQueryParams(input);
    return { output, error, params };
  }, [input, mode]);

  useEffect(() => {
    setCopied(false);
  }, [input, mode]);

  const handleCopy = async () => {
    if (!computed.output) return;
    try {
      await navigator.clipboard.writeText(computed.output);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    const content = [
      `=== URL ${mode.toUpperCase()} RESULT ===`,
      `Input: ${input}`,
      `Output: ${computed.output}`,
      '',
      `Parsed Query Parameters (${computed.params.length}):`,
      ...(computed.params.length > 0
        ? computed.params.map((p, idx) => `${idx + 1}. ${p.key} = ${p.value}`)
        : ['None']),
    ].join('\n');
    downloadTxtFile('url-encoded-decoded.txt', content);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-white rounded-lg border border-[#0A1633]/12">
          <button
            type="button"
            onClick={() => setMode('encode-component')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer whitespace-nowrap ${
              mode === 'encode-component' ? 'bg-[#0A1633] text-[#E5C158]' : 'text-[#0A1633]/70 hover:text-[#0A1633]'
            }`}
          >
            Encode Component
          </button>
          <button
            type="button"
            onClick={() => setMode('decode')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer whitespace-nowrap ${
              mode === 'decode' ? 'bg-[#0A1633] text-[#E5C158]' : 'text-[#0A1633]/70 hover:text-[#0A1633]'
            }`}
          >
            Decode URI
          </button>
          <button
            type="button"
            onClick={() => setMode('encode-full')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer whitespace-nowrap ${
              mode === 'encode-full' ? 'bg-[#0A1633] text-[#E5C158]' : 'text-[#0A1633]/70 hover:text-[#0A1633]'
            }`}
          >
            Encode Full URL
          </button>
        </div>

        <button
          type="button"
          onClick={() => setInput('')}
          className="inline-flex items-center gap-1 text-xs font-bold text-[#0A1633]/65 hover:text-red-600 cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear</span>
        </button>
      </div>

      <label className="block space-y-2">
        <span className="text-sm font-bold text-[#0A1633]">URL or Query String Input</span>
        <textarea
          rows={4}
          aria-label="URL Input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Paste a URL or query string like ?a=1&b=2..."
          spellCheck={false}
          className="w-full p-4 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white font-mono text-sm text-[#0A1633] leading-relaxed"
        />
      </label>

      {computed.error && (
        <div role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-semibold text-red-900">
          {computed.error}
        </div>
      )}

      <label className="block space-y-2">
        <span className="text-sm font-bold text-[#0A1633]">Processed URL Output</span>
        <textarea
          rows={4}
          readOnly
          aria-label="URL Output"
          data-testid="url-output"
          value={computed.output}
          spellCheck={false}
          className="w-full p-4 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] font-mono text-sm text-[#0A1633] leading-relaxed break-all"
        />
      </label>

      {/* Query Parameter Parser Table */}
      <div className="space-y-2">
        <p className="text-sm font-bold text-[#0A1633]">
          Parsed Query Parameters ({computed.params.length})
        </p>
        {computed.params.length > 0 ? (
          <div data-testid="url-params-table" className="overflow-x-auto rounded-xl border border-[#0A1633]/12">
            <table className="w-full text-xs border-collapse font-mono">
              <thead className="bg-[#0A1633] text-[#E5C158]">
                <tr>
                  <th className="px-3 py-2 text-left">#</th>
                  <th className="px-3 py-2 text-left">Parameter Key</th>
                  <th className="px-3 py-2 text-left">Decoded Value</th>
                </tr>
              </thead>
              <tbody>
                {computed.params.map((param, idx) => (
                  <tr key={`${param.key}-${idx}`} className="odd:bg-white even:bg-[#FAF8F3] border-t border-[#0A1633]/10">
                    <td className="px-3 py-2 text-[#0A1633]/60 tabular-nums">{idx + 1}</td>
                    <td className="px-3 py-2 font-bold text-[#7C3AED]">{param.key}</td>
                    <td className="px-3 py-2 text-[#0A1633]">{param.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs text-[#0A1633]/60 bg-[#FAF8F3] rounded-xl p-3.5 border border-[#0A1633]/10">
            Include query parameters like <code>?a=1&amp;b=2</code> to inspect parsed rows here.
          </p>
        )}
      </div>

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => void handleCopy()}
          disabled={!computed.output}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-[#E5C158] text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Output Copied' : 'Copy Output'}</span>
        </button>
        <button
          type="button"
          onClick={handleDownload}
          disabled={!computed.output}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-45 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>Download .txt</span>
        </button>
      </div>
    </div>
  );
};

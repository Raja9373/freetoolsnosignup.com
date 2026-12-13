import React, { useMemo, useRef, useState } from 'react';
import { AlertCircle, ArrowLeftRight, Check, Copy, Download, Upload } from 'lucide-react';

function encodeUtf8ToBase64(text: string, urlSafe: boolean): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  const b64 = btoa(binary);
  return urlSafe ? b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') : b64;
}

function decodeBase64ToUtf8(input: string): string {
  const cleaned = input.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
  if (!cleaned) return '';
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(cleaned)) {
    throw new Error('Input contains invalid Base64 characters.');
  }
  const padLen = (4 - (cleaned.length % 4)) % 4;
  const padded = cleaned + '='.repeat(padLen);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder('utf-8', { fatal: false }).decode(bytes);
}

export const Base64Tool: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const [input, setInput] = useState<string>('FreeToolsNoSignup — UTF-8 Base64 Test 2026!');
  const [urlSafe, setUrlSafe] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const computed = useMemo(() => {
    if (!input) return { output: '', error: null as string | null };
    try {
      const output = mode === 'encode' ? encodeUtf8ToBase64(input, urlSafe) : decodeBase64ToUtf8(input);
      return { output, error: null as string | null };
    } catch (err) {
      return {
        output: '',
        error: err instanceof Error ? err.message : 'Invalid Base64 string.',
      };
    }
  }, [input, mode, urlSafe]);

  const handleSwapRoundTrip = () => {
    if (computed.error || !computed.output) {
      setMode((m) => (m === 'encode' ? 'decode' : 'encode'));
      return;
    }
    setInput(computed.output);
    setMode((m) => (m === 'encode' ? 'decode' : 'encode'));
  };

  const handleFileEncode = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      const rawB64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;
      setMode('decode');
      setInput(rawB64);
    };
    reader.readAsDataURL(file);
  };

  const handleCopy = async () => {
    if (!computed.output) return;
    await navigator.clipboard.writeText(computed.output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const handleDownload = () => {
    if (!computed.output) return;
    const blob = new Blob([computed.output], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = mode === 'encode' ? 'encoded-base64.txt' : 'decoded-text.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-7 space-y-5">
      {/* Mode + Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Base64 direction"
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
            Encode (Text → Base64)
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
            Decode (Base64 → Text)
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {mode === 'encode' && (
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#0A1633]/80 cursor-pointer">
              <input
                type="checkbox"
                checked={urlSafe}
                onChange={(e) => setUrlSafe(e.target.checked)}
                className="rounded border-[#0A1633]/25 text-[#7C3AED]"
              />
              <span>URL-Safe (- / _)</span>
            </label>
          )}

          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFileEncode(f);
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#0A1633]/15 text-xs font-semibold text-[#0A1633] hover:border-[#7C3AED] cursor-pointer whitespace-nowrap shrink-0"
          >
            <Upload className="w-3.5 h-3.5 text-[#7C3AED]" />
            <span>Load File</span>
          </button>
        </div>
      </div>

      {/* Input / Output Split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#0A1633]/70">
            <label htmlFor="b64-input">
              {mode === 'encode' ? 'Plain UTF-8 Text Input' : 'Base64 Input String'}
            </label>
            <span className="font-mono tabular-nums text-[#0A1633]/55">
              {new TextEncoder().encode(input).length} bytes
            </span>
          </div>
          <textarea
            id="b64-input"
            rows={8}
            spellCheck={false}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={mode === 'encode' ? 'Paste any text to encode to Base64...' : 'Paste Base64 string to decode...'}
            className="w-full p-4 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] focus:bg-white focus:outline-none focus:border-[#7C3AED] font-mono text-xs sm:text-sm text-[#0A1633]"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#0A1633]/70">
            <span>{mode === 'encode' ? 'Base64 Output' : 'Decoded UTF-8 Text Output'}</span>
            <span className="font-mono tabular-nums text-[#0A1633]/55">
              {computed.output.length} chars
            </span>
          </div>
          <textarea
            readOnly
            data-testid="b64-output"
            rows={8}
            value={computed.output}
            placeholder="Converted output appears instantly here..."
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

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#0A1633]/10">
        <button
          type="button"
          onClick={handleSwapRoundTrip}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
        >
          <ArrowLeftRight className="w-4 h-4" />
          <span>Swap &amp; {mode === 'encode' ? 'Decode Back' : 'Encode Back'}</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!computed.output}
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#0A1633]/15 text-xs font-semibold text-[#0A1633] hover:border-[#7C3AED] cursor-pointer disabled:opacity-40 whitespace-nowrap shrink-0"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Output'}</span>
          </button>
          <button
            type="button"
            disabled={!computed.output}
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13244D] text-white text-xs font-bold cursor-pointer disabled:opacity-40 whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5 text-[#C9A227]" />
            <span>Download .TXT</span>
          </button>
        </div>
      </div>
    </div>
  );
};

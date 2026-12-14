import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Trash2, Upload } from 'lucide-react';
import { downloadBlobFile, downloadTxtFile } from './dev23Export';

type Mode = 'encode' | 'decode' | 'file';

function bytesToBase64(bytes: Uint8Array): string {
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

function base64ToBytes(raw: string): { bytes: Uint8Array; mime: string | null } {
  const trimmed = raw.trim();
  let mime: string | null = null;
  let payload = trimmed;
  const dataUrlMatch = trimmed.match(/^data:([^;]+);base64,(.*)$/is);
  if (dataUrlMatch) {
    mime = dataUrlMatch[1];
    payload = dataUrlMatch[2];
  }
  const compact = payload.replace(/\s+/g, '');
  if (!compact) return { bytes: new Uint8Array(0), mime };
  if (compact.length % 4 === 1 || !/^[A-Za-z0-9+/]*={0,2}$/.test(compact)) {
    throw new Error('Input contains invalid Base64 characters or malformed padding.');
  }
  const binary = atob(compact);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return { bytes, mime };
}

export const Base64EncoderDecoderTool: React.FC = () => {
  const [mode, setMode] = useState<Mode>('encode');
  const [textInput, setTextInput] = useState('Hello Tools');
  const [fileBase64, setFileBase64] = useState('');
  const [fileMeta, setFileMeta] = useState<{ name: string; size: number; mime: string } | null>(null);
  const [includeDataUrl, setIncludeDataUrl] = useState(false);
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    if (mode === 'file') {
      const output =
        fileBase64 && includeDataUrl && fileMeta
          ? `data:${fileMeta.mime || 'application/octet-stream'};base64,${fileBase64}`
          : fileBase64;
      return { output, error: '', decodedBytes: null as Uint8Array | null, detectedMime: fileMeta?.mime || null };
    }

    if (mode === 'encode') {
      const bytes = new TextEncoder().encode(textInput);
      return {
        output: textInput.length > 0 ? bytesToBase64(bytes) : '',
        error: '',
        decodedBytes: bytes,
        detectedMime: 'text/plain',
      };
    }

    // decode mode
    if (!textInput.trim()) {
      return { output: '', error: '', decodedBytes: null as Uint8Array | null, detectedMime: null as string | null };
    }
    try {
      const { bytes, mime } = base64ToBytes(textInput);
      const decodedText = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
      return { output: decodedText, error: '', decodedBytes: bytes, detectedMime: mime };
    } catch (err) {
      return {
        output: '',
        error: err instanceof Error ? err.message : 'Invalid Base64 string.',
        decodedBytes: null,
        detectedMime: null,
      };
    }
  }, [mode, textInput, fileBase64, fileMeta, includeDataUrl]);

  useEffect(() => {
    setCopied(false);
  }, [mode, textInput, fileBase64, includeDataUrl]);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (reader.result instanceof ArrayBuffer) {
        const bytes = new Uint8Array(reader.result);
        setFileBase64(bytesToBase64(bytes));
        setFileMeta({
          name: file.name,
          size: file.size,
          mime: file.type || 'application/octet-stream',
        });
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleCopy = async () => {
    if (!result.output) return;
    try {
      await navigator.clipboard.writeText(result.output);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadTxt = () => {
    if (!result.output) return;
    downloadTxtFile(mode === 'decode' ? 'base64-decoded.txt' : 'base64-encoded.txt', result.output);
  };

  const handleDecodeDownloadBinary = () => {
    if (!result.decodedBytes || result.decodedBytes.length === 0) return;
    const mime = result.detectedMime || 'application/octet-stream';
    const ext = mime.includes('png')
      ? 'png'
      : mime.includes('jpeg')
        ? 'jpg'
        : mime.includes('pdf')
          ? 'pdf'
          : mime.includes('json')
            ? 'json'
            : mime.includes('text')
              ? 'txt'
              : 'bin';
    const copyBytes = new Uint8Array(result.decodedBytes.length);
    copyBytes.set(result.decodedBytes);
    downloadBlobFile(`decoded-file.${ext}`, new Blob([copyBytes], { type: mime }));
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-white rounded-lg border border-[#0A1633]/12">
          <button
            type="button"
            onClick={() => setMode('encode')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer whitespace-nowrap ${
              mode === 'encode' ? 'bg-[#0A1633] text-[#E5C158]' : 'text-[#0A1633]/70 hover:text-[#0A1633]'
            }`}
          >
            Encode Text → Base64
          </button>
          <button
            type="button"
            onClick={() => setMode('decode')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer whitespace-nowrap ${
              mode === 'decode' ? 'bg-[#0A1633] text-[#E5C158]' : 'text-[#0A1633]/70 hover:text-[#0A1633]'
            }`}
          >
            Decode Base64 → Text
          </button>
          <button
            type="button"
            onClick={() => setMode('file')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer whitespace-nowrap ${
              mode === 'file' ? 'bg-[#0A1633] text-[#E5C158]' : 'text-[#0A1633]/70 hover:text-[#0A1633]'
            }`}
          >
            Encode File → Base64
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            setTextInput('');
            setFileBase64('');
            setFileMeta(null);
          }}
          className="inline-flex items-center gap-1 text-xs font-bold text-[#0A1633]/65 hover:text-red-600 cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear</span>
        </button>
      </div>

      {mode === 'file' ? (
        <div className="rounded-xl border border-dashed border-[#0A1633]/25 bg-[#FAF8F3] p-6 space-y-3">
          <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0A1633] text-[#E5C158] text-xs font-bold cursor-pointer">
            <Upload className="w-4 h-4" />
            <span>Choose Any Local File</span>
            <input
              type="file"
              aria-label="Upload File for Base64 Encoding"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
          {fileMeta ? (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#0A1633]/80">
              <span>
                <strong>{fileMeta.name}</strong> · {fileMeta.size.toLocaleString()} bytes · {fileMeta.mime}
              </span>
              <label className="inline-flex items-center gap-1.5 font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeDataUrl}
                  onChange={(e) => setIncludeDataUrl(e.target.checked)}
                  className="accent-[#7C3AED]"
                />
                <span>Include data: URL prefix</span>
              </label>
            </div>
          ) : (
            <p className="text-xs text-[#0A1633]/65">
              File is read strictly in your browser using FileReader; nothing is uploaded to a server.
            </p>
          )}
        </div>
      ) : (
        <label className="block space-y-2">
          <span className="text-sm font-bold text-[#0A1633]">
            {mode === 'encode' ? 'Plain Text Input (UTF-8)' : 'Base64 Input (Raw or data: URL)'}
          </span>
          <textarea
            rows={5}
            aria-label="Base64 Tool Input"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder={mode === 'encode' ? 'Hello Tools' : 'SGVsbG8gVG9vbHM='}
            spellCheck={false}
            className="w-full p-4 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white font-mono text-sm text-[#0A1633] leading-relaxed"
          />
        </label>
      )}

      {result.error && (
        <div
          role="alert"
          data-testid="b64-error"
          className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-semibold text-red-900"
        >
          {result.error}
        </div>
      )}

      <label className="block space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-sm font-bold text-[#0A1633]">
            {mode === 'decode' ? 'Decoded Output' : 'Base64 Output'}
          </span>
          <span className="text-[#0A1633]/65 tabular-nums">{result.output.length} chars</span>
        </div>
        <textarea
          rows={5}
          readOnly
          aria-label="Base64 Tool Output"
          data-testid="b64-output"
          value={result.output}
          spellCheck={false}
          className="w-full p-4 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] font-mono text-sm text-[#0A1633] leading-relaxed break-all"
        />
      </label>

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => void handleCopy()}
          disabled={!result.output}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-[#E5C158] text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Output Copied' : 'Copy Output'}</span>
        </button>
        <button
          type="button"
          onClick={handleDownloadTxt}
          disabled={!result.output}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-45 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>Download .txt</span>
        </button>
        {mode === 'decode' && (
          <button
            type="button"
            onClick={handleDecodeDownloadBinary}
            disabled={!result.decodedBytes || result.decodedBytes.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/20 hover:border-[#7C3AED] disabled:opacity-45 text-[#0A1633] text-xs font-bold cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4 text-[#7C3AED]" />
            <span>Decode to Download File</span>
          </button>
        )}
      </div>
    </div>
  );
};

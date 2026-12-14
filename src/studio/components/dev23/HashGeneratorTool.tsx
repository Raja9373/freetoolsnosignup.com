import React, { useEffect, useState } from 'react';
import { Check, Copy, Download, Trash2, Upload } from 'lucide-react';
import { downloadTxtFile } from './dev23Export';

function bytesToHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer), (b) => b.toString(16).padStart(2, '0')).join('');
}

// Pure-TypeScript RFC 1321 MD5 implementation (explicit non-cryptographic fallback since Web Crypto omits MD5)
function computeMd5Hex(inputBytes: Uint8Array): string {
  const s = [
    7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
    5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
    4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
    6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21,
  ];
  const K = new Uint32Array(64);
  for (let i = 0; i < 64; i += 1) {
    K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 0x100000000) >>> 0;
  }

  const origLen = inputBytes.length;
  const bitLen = origLen * 8;
  const paddedLen = (((origLen + 8) >> 6) + 1) << 6;
  const padded = new Uint8Array(paddedLen);
  padded.set(inputBytes);
  padded[origLen] = 0x80;

  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, bitLen >>> 0, true);
  view.setUint32(paddedLen - 4, Math.floor(bitLen / 0x100000000) >>> 0, true);

  let a0 = 0x67452301;
  let b0 = 0xefcdab89;
  let c0 = 0x98badcfe;
  let d0 = 0x10325476;

  for (let offset = 0; offset < paddedLen; offset += 64) {
    const M = new Uint32Array(16);
    for (let j = 0; j < 16; j += 1) {
      M[j] = view.getUint32(offset + j * 4, true);
    }

    let A = a0;
    let B = b0;
    let C = c0;
    let D = d0;

    for (let i = 0; i < 64; i += 1) {
      let F: number;
      let g: number;
      if (i < 16) {
        F = (B & C) | (~B & D);
        g = i;
      } else if (i < 32) {
        F = (D & B) | (~D & C);
        g = (5 * i + 1) % 16;
      } else if (i < 48) {
        F = B ^ C ^ D;
        g = (3 * i + 5) % 16;
      } else {
        F = C ^ (B | ~D);
        g = (7 * i) % 16;
      }
      const sum = (F + A + K[i] + M[g]) >>> 0;
      const rot = ((sum << s[i]) | (sum >>> (32 - s[i]))) >>> 0;
      A = D;
      D = C;
      C = B;
      B = (B + rot) >>> 0;
    }

    a0 = (a0 + A) >>> 0;
    b0 = (b0 + B) >>> 0;
    c0 = (c0 + C) >>> 0;
    d0 = (d0 + D) >>> 0;
  }

  const out = new Uint8Array(16);
  const outView = new DataView(out.buffer);
  outView.setUint32(0, a0, true);
  outView.setUint32(4, b0, true);
  outView.setUint32(8, c0, true);
  outView.setUint32(12, d0, true);
  return Array.from(out, (b) => b.toString(16).padStart(2, '0')).join('');
}

interface HashResult {
  sha256: string;
  sha1: string;
  md5: string;
  byteLength: number;
}

export const HashGeneratorTool: React.FC = () => {
  const [sourceMode, setSourceMode] = useState<'text' | 'file'>('text');
  const [text, setText] = useState('hello');
  const [fileBytes, setFileBytes] = useState<Uint8Array | null>(null);
  const [fileName, setFileName] = useState('');
  const [hashes, setHashes] = useState<HashResult>({
    sha256: '',
    sha1: '',
    md5: '',
    byteLength: 0,
  });
  const [copiedKey, setCopiedKey] = useState<'sha256' | 'sha1' | 'md5' | null>(null);

  useEffect(() => {
    let cancelled = false;
    const rawBytes =
      sourceMode === 'file' ? fileBytes || new Uint8Array(0) : new TextEncoder().encode(text);
    const bufferCopy = new ArrayBuffer(rawBytes.byteLength);
    new Uint8Array(bufferCopy).set(rawBytes);

    const run = async () => {
      const [sha256Buf, sha1Buf] = await Promise.all([
        crypto.subtle.digest('SHA-256', bufferCopy),
        crypto.subtle.digest('SHA-1', bufferCopy),
      ]);
      const md5Hex = computeMd5Hex(rawBytes);
      if (!cancelled) {
        setHashes({
          sha256: bytesToHex(sha256Buf),
          sha1: bytesToHex(sha1Buf),
          md5: md5Hex,
          byteLength: rawBytes.byteLength,
        });
      }
    };

    void run();
    return () => {
      cancelled = true;
    };
  }, [sourceMode, text, fileBytes]);

  useEffect(() => {
    setCopiedKey(null);
  }, [hashes]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (reader.result instanceof ArrayBuffer) {
        setFileBytes(new Uint8Array(reader.result));
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleCopy = async (key: 'sha256' | 'sha1' | 'md5', value: string) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
    } catch {
      setCopiedKey(null);
    }
  };

  const handleDownload = () => {
    const report = [
      '=== HASH GENERATOR REPORT ===',
      `Source: ${sourceMode === 'file' ? `File (${fileName || 'none'})` : 'UTF-8 Text'}`,
      `Input Bytes: ${hashes.byteLength}`,
      '',
      `SHA-256 (Web Crypto, ${hashes.sha256.length} hex chars / 256-bit):`,
      hashes.sha256,
      '',
      `SHA-1 (Web Crypto, ${hashes.sha1.length} hex chars / 160-bit):`,
      hashes.sha1,
      '',
      `MD5 (Pure-JS Fallback — Legacy Checksum Only, ${hashes.md5.length} hex chars / 128-bit):`,
      hashes.md5,
    ].join('\n');
    downloadTxtFile('hash-report.txt', report);
  };

  const rows: Array<{
    key: 'sha256' | 'sha1' | 'md5';
    label: string;
    note: string;
    value: string;
    bits: number;
    testId: string;
  }> = [
    {
      key: 'sha256',
      label: 'SHA-256',
      note: 'Web Crypto API · Recommended',
      value: hashes.sha256,
      bits: 256,
      testId: 'hash-sha256',
    },
    {
      key: 'sha1',
      label: 'SHA-1',
      note: 'Web Crypto API · Legacy Compatibility',
      value: hashes.sha1,
      bits: 160,
      testId: 'hash-sha1',
    },
    {
      key: 'md5',
      label: 'MD5',
      note: 'Pure-JS RFC 1321 Fallback · Non-Cryptographic Checksum',
      value: hashes.md5,
      bits: 128,
      testId: 'hash-md5',
    },
  ];

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
        <div className="flex items-center gap-1 p-1 bg-white rounded-lg border border-[#0A1633]/12">
          <button
            type="button"
            onClick={() => setSourceMode('text')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer whitespace-nowrap ${
              sourceMode === 'text' ? 'bg-[#0A1633] text-[#E5C158]' : 'text-[#0A1633]/70 hover:text-[#0A1633]'
            }`}
          >
            Hash Text
          </button>
          <button
            type="button"
            onClick={() => setSourceMode('file')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer whitespace-nowrap ${
              sourceMode === 'file' ? 'bg-[#0A1633] text-[#E5C158]' : 'text-[#0A1633]/70 hover:text-[#0A1633]'
            }`}
          >
            Hash Local File
          </button>
        </div>

        <span className="text-xs font-bold text-[#0A1633]/70 tabular-nums">
          Input Size: {hashes.byteLength.toLocaleString()} bytes
        </span>
      </div>

      {sourceMode === 'text' ? (
        <label className="block space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-[#0A1633]">Input Text (UTF-8)</span>
            <button
              type="button"
              onClick={() => setText('')}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#0A1633]/65 hover:text-red-600 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          </div>
          <textarea
            rows={4}
            aria-label="Text to Hash"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type or paste any text to compute live SHA-256, SHA-1, and MD5 digests..."
            spellCheck={false}
            className="w-full p-4 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white font-mono text-sm text-[#0A1633]"
          />
        </label>
      ) : (
        <div className="rounded-xl border border-dashed border-[#0A1633]/25 bg-[#FAF8F3] p-6 space-y-2">
          <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0A1633] text-[#E5C158] text-xs font-bold cursor-pointer">
            <Upload className="w-4 h-4" />
            <span>Select File to Hash Locally</span>
            <input
              type="file"
              aria-label="Upload File to Hash"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
          <p className="text-xs text-[#0A1633]/70">
            {fileName
              ? `Loaded ${fileName} (${hashes.byteLength.toLocaleString()} bytes)`
              : 'Hashed strictly in browser memory with Web Crypto API.'}
          </p>
        </div>
      )}

      {/* Hash Rows */}
      <div className="space-y-3">
        {rows.map((row) => (
          <div key={row.key} className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs">
                <span className="font-extrabold text-[#0A1633]">{row.label}</span>
                <span aria-hidden="true"> · </span>
                <span className="text-[#0A1633]/65">{row.note}</span>
                <span aria-hidden="true"> · </span>
                <span className="font-mono font-bold text-[#7C3AED] tabular-nums">
                  {row.value.length} chars ({row.bits}-bit)
                </span>
              </div>
              <button
                type="button"
                onClick={() => void handleCopy(row.key, row.value)}
                disabled={!row.value}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-[#0A1633]/15 hover:border-[#7C3AED] text-xs font-bold text-[#0A1633] cursor-pointer whitespace-nowrap"
              >
                {copiedKey === row.key ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKey === row.key ? 'Copied' : `Copy ${row.label}`}</span>
              </button>
            </div>
            <p
              data-testid={row.testId}
              className="p-3 rounded-lg bg-white border border-[#0A1633]/10 font-mono text-xs sm:text-sm text-[#0A1633] break-all select-all"
            >
              {row.value || 'Computing...'}
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={handleDownload}
          disabled={!hashes.sha256}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-45 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>Download Report (.txt)</span>
        </button>
      </div>
    </div>
  );
};

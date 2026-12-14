import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, ShieldCheck, Trash2 } from 'lucide-react';
import { downloadJsonFile } from './dev23Export';

function encodeBase64Url(jsonObj: object): string {
  const bytes = new TextEncoder().encode(JSON.stringify(jsonObj));
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

const SAMPLE_JWT = `${encodeBase64Url({ alg: 'HS256', typ: 'JWT' })}.${encodeBase64Url({
  sub: 'usr_42',
  name: 'Asha Rao',
  role: 'developer',
  iat: 1700000000,
  exp: 1893456000,
})}.dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk`;

function decodeBase64UrlToJson(segment: string): Record<string, unknown> {
  const clean = segment.trim();
  if (!clean || !/^[A-Za-z0-9_-]+$/.test(clean)) {
    throw new Error('Segment contains invalid Base64URL characters.');
  }
  const padded = clean.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (clean.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  const decoded = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
  const parsed = JSON.parse(decoded) as unknown;
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Decoded JWT section is not a JSON object.');
  }
  return parsed as Record<string, unknown>;
}

function formatEpochClaim(value: unknown): { utc: string; local: string; ms: number } | null {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null;
  const ms = value > 1e12 ? value : value * 1000;
  const date = new Date(ms);
  if (Number.isNaN(date.getTime())) return null;
  return {
    utc: date.toISOString(),
    local: date.toLocaleString(),
    ms,
  };
}

export const JwtDecoderTool: React.FC = () => {
  const [token, setToken] = useState(SAMPLE_JWT);
  const [copied, setCopied] = useState(false);

  const decoded = useMemo(() => {
    const trimmed = token.trim();
    if (!trimmed) {
      return {
        valid: false,
        empty: true,
        error: '',
        header: null as Record<string, unknown> | null,
        payload: null as Record<string, unknown> | null,
        signature: '',
        headerJson: '',
        payloadJson: '',
        expInfo: null as { utc: string; local: string; ms: number; expired: boolean } | null,
        iatInfo: null as { utc: string; local: string; ms: number } | null,
      };
    }

    const parts = trimmed.split('.');
    if (parts.length !== 3) {
      return {
        valid: false,
        empty: false,
        error: `Expected 3 dot-separated JWT segments (header.payload.signature), found ${parts.length}.`,
        header: null,
        payload: null,
        signature: '',
        headerJson: '',
        payloadJson: '',
        expInfo: null,
        iatInfo: null,
      };
    }

    try {
      const header = decodeBase64UrlToJson(parts[0]);
      const payload = decodeBase64UrlToJson(parts[1]);
      const rawExp = formatEpochClaim(payload.exp);
      const expInfo = rawExp ? { ...rawExp, expired: rawExp.ms < Date.now() } : null;
      const iatInfo = formatEpochClaim(payload.iat);

      return {
        valid: true,
        empty: false,
        error: '',
        header,
        payload,
        signature: parts[2],
        headerJson: JSON.stringify(header, null, 2),
        payloadJson: JSON.stringify(payload, null, 2),
        expInfo,
        iatInfo,
      };
    } catch (err) {
      return {
        valid: false,
        empty: false,
        error: err instanceof Error ? err.message : 'Unable to decode JWT segments.',
        header: null,
        payload: null,
        signature: '',
        headerJson: '',
        payloadJson: '',
        expInfo: null,
        iatInfo: null,
      };
    }
  }, [token]);

  useEffect(() => {
    setCopied(false);
  }, [token]);

  const handleCopyPayload = async () => {
    if (!decoded.payloadJson) return;
    try {
      await navigator.clipboard.writeText(decoded.payloadJson);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadJson = () => {
    if (!decoded.valid) return;
    downloadJsonFile('jwt-decoded.json', {
      header: decoded.header,
      payload: decoded.payload,
      signature: decoded.signature,
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] px-4 py-3 text-xs text-[#0A1633]/85 flex items-start gap-2.5">
        <ShieldCheck className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
        <span>
          <strong className="text-[#0A1633]">100% Local Browser Decoding:</strong> Your JWT never leaves this page and is never transmitted over the network. Signature verification is not performed without your secret key.
        </span>
      </div>

      {/* Status & Claim Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl bg-[#0A1633] text-white p-3.5">
          <p className="text-xs text-white/75 font-semibold">Expiration Status</p>
          <p
            data-testid="jwt-exp-status"
            className={`mt-1 text-lg font-extrabold ${
              !decoded.valid
                ? 'text-white/70'
                : !decoded.expInfo
                  ? 'text-[#E5C158]'
                  : decoded.expInfo.expired
                    ? 'text-red-300'
                    : 'text-[#16A34A]'
            }`}
          >
            {!decoded.valid
              ? '—'
              : !decoded.expInfo
                ? 'No exp claim'
                : decoded.expInfo.expired
                  ? 'Expired'
                  : 'Valid (Not Expired)'}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Algorithm</p>
          <p className="mt-1 text-xl font-extrabold text-[#7C3AED] font-mono">
            {decoded.header && typeof decoded.header.alg === 'string' ? decoded.header.alg : '—'}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Issued At (iat UTC)</p>
          <p className="mt-1 text-xs font-bold text-[#0A1633] font-mono break-all">
            {decoded.iatInfo ? decoded.iatInfo.utc : '—'}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Expires At (exp UTC)</p>
          <p className="mt-1 text-xs font-bold text-[#0A1633] font-mono break-all">
            {decoded.expInfo ? decoded.expInfo.utc : '—'}
          </p>
        </div>
      </div>

      {/* Token Input */}
      <label className="block space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-bold text-[#0A1633]">Encoded JWT Token</span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setToken(SAMPLE_JWT)}
              className="text-xs font-bold text-[#7C3AED] hover:underline cursor-pointer"
            >
              Load Sample JWT
            </button>
            <button
              type="button"
              onClick={() => setToken('')}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#0A1633]/65 hover:text-red-600 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          </div>
        </div>
        <textarea
          rows={4}
          aria-label="Encoded JWT Token"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder="Paste header.payload.signature JWT here..."
          spellCheck={false}
          className="w-full p-4 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white font-mono text-xs sm:text-sm text-[#0A1633] leading-relaxed break-all"
        />
      </label>

      {decoded.error && (
        <div role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-semibold text-red-900">
          {decoded.error}
        </div>
      )}

      {/* Decoded Header & Payload */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <p className="text-sm font-bold text-[#0A1633]">Decoded Header (JSON)</p>
          <pre
            data-testid="jwt-header"
            className="p-4 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] font-mono text-xs text-[#0A1633] overflow-x-auto min-h-36"
          >
            {decoded.headerJson || '// Header JSON appears here'}
          </pre>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-bold text-[#0A1633]">Decoded Payload (Claims JSON)</p>
          <pre
            data-testid="jwt-payload"
            className="p-4 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] font-mono text-xs text-[#0A1633] overflow-x-auto min-h-36"
          >
            {decoded.payloadJson || '// Payload JSON appears here'}
          </pre>
        </div>
      </div>

      {/* Signature Display */}
      {decoded.valid && (
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-1">
          <p className="text-xs font-bold text-[#0A1633]/70">Signature Segment (Base64URL)</p>
          <p className="font-mono text-xs text-[#7C3AED] break-all">{decoded.signature}</p>
          {decoded.expInfo && (
            <p className="text-xs text-[#0A1633]/75 pt-1">
              Local Expiration Time: <strong>{decoded.expInfo.local}</strong>
            </p>
          )}
        </div>
      )}

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => void handleCopyPayload()}
          disabled={!decoded.valid}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-[#E5C158] text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Payload Copied' : 'Copy Payload'}</span>
        </button>
        <button
          type="button"
          onClick={handleDownloadJson}
          disabled={!decoded.valid}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-45 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>Download .json</span>
        </button>
      </div>
    </div>
  );
};

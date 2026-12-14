import React, { useEffect, useState } from 'react';
import { AlertCircle, Check, CheckCircle2, Copy, Download, KeyRound, ShieldCheck } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './dev31Export';

const DEFAULT_HEADER = `{
  "alg": "HS256",
  "typ": "JWT"
}`;

const DEFAULT_PAYLOAD = `{
  "sub": "1234567890",
  "name": "Asha Sharma",
  "role": "developer",
  "iat": 1700000000
}`;

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function utf8ToBase64Url(str: string): string {
  return bytesToBase64Url(new TextEncoder().encode(str));
}

function base64UrlToBytes(b64u: string): Uint8Array {
  const padded = b64u.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (b64u.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function base64UrlToUtf8(b64u: string): string {
  return new TextDecoder().decode(base64UrlToBytes(b64u));
}

async function signHs256(signingInput: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(signingInput));
  return bytesToBase64Url(new Uint8Array(signature));
}

async function verifyHs256(signingInput: string, sigB64Url: string, secret: string): Promise<boolean> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['verify'],
  );
  const sigBytes = base64UrlToBytes(sigB64Url);
  const sigCopy = new Uint8Array(sigBytes.byteLength);
  sigCopy.set(sigBytes);
  return crypto.subtle.verify('HMAC', key, sigCopy, new TextEncoder().encode(signingInput));
}

export const JwtEncoderTool: React.FC = () => {
  const [mode, setMode] = useState<'encode' | 'verify'>('encode');
  const [headerJson, setHeaderJson] = useState<string>(DEFAULT_HEADER);
  const [payloadJson, setPayloadJson] = useState<string>(DEFAULT_PAYLOAD);
  const [secret, setSecret] = useState<string>('my-local-dev-secret-256');
  const [encodedJwt, setEncodedJwt] = useState<string>('');
  const [encodeError, setEncodeError] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  // Verify state
  const [verifyToken, setVerifyToken] = useState<string>('');
  const [verifySecret, setVerifySecret] = useState<string>('my-local-dev-secret-256');
  const [verifyStatus, setVerifyStatus] = useState<'idle' | 'valid' | 'invalid'>('idle');
  const [verifyMessage, setVerifyMessage] = useState<string>('');
  const [decodedHeader, setDecodedHeader] = useState<string>('');
  const [decodedPayload, setDecodedPayload] = useState<string>('');

  useEffect(() => {
    let cancelled = false;
    setCopied(false);

    async function computeJwt() {
      try {
        const parsedHeader = JSON.parse(headerJson);
        const parsedPayload = JSON.parse(payloadJson);
        if (!secret) {
          if (!cancelled) {
            setEncodedJwt('');
            setEncodeError('Enter a signing secret to compute the HS256 signature.');
          }
          return;
        }
        const hEnc = utf8ToBase64Url(JSON.stringify(parsedHeader));
        const pEnc = utf8ToBase64Url(JSON.stringify(parsedPayload));
        const signingInput = `${hEnc}.${pEnc}`;
        const sig = await signHs256(signingInput, secret);
        if (!cancelled) {
          setEncodedJwt(`${signingInput}.${sig}`);
          setEncodeError('');
        }
      } catch (err) {
        if (!cancelled) {
          setEncodedJwt('');
          setEncodeError(err instanceof Error ? `JSON Error: ${err.message}` : 'Invalid Header or Payload JSON.');
        }
      }
    }

    computeJwt();
    return () => {
      cancelled = true;
    };
  }, [headerJson, payloadJson, secret]);

  useEffect(() => {
    let cancelled = false;

    async function runVerify() {
      const trimmed = verifyToken.trim();
      if (!trimmed) {
        if (!cancelled) {
          setVerifyStatus('idle');
          setVerifyMessage('');
          setDecodedHeader('');
          setDecodedPayload('');
        }
        return;
      }

      const parts = trimmed.split('.');
      if (parts.length !== 3) {
        if (!cancelled) {
          setVerifyStatus('invalid');
          setVerifyMessage('JWT must have exactly 3 dot-separated parts (header.payload.signature).');
          setDecodedHeader('');
          setDecodedPayload('');
        }
        return;
      }

      try {
        const hText = JSON.stringify(JSON.parse(base64UrlToUtf8(parts[0])), null, 2);
        const pText = JSON.stringify(JSON.parse(base64UrlToUtf8(parts[1])), null, 2);
        const isValid = verifySecret ? await verifyHs256(`${parts[0]}.${parts[1]}`, parts[2], verifySecret) : false;
        if (!cancelled) {
          setDecodedHeader(hText);
          setDecodedPayload(pText);
          setVerifyStatus(isValid ? 'valid' : 'invalid');
          setVerifyMessage(
            isValid
              ? 'Valid HS256 Signature — Token matches the provided secret.'
              : 'Invalid Signature — Secret does not match or token payload was altered.',
          );
        }
      } catch {
        if (!cancelled) {
          setVerifyStatus('invalid');
          setVerifyMessage('Malformed Base64URL or JSON inside JWT.');
          setDecodedHeader('');
          setDecodedPayload('');
        }
      }
    }

    runVerify();
    return () => {
      cancelled = true;
    };
  }, [verifyToken, verifySecret]);

  const handleCopyJwt = async () => {
    const textToCopy = mode === 'encode' ? encodedJwt : verifyToken;
    if (!textToCopy) return;
    const ok = await copyTextToClipboard(textToCopy);
    setCopied(ok);
  };

  const handleDownload = () => {
    const content =
      mode === 'encode'
        ? encodedJwt
        : `JWT Verification Status: ${verifyStatus.toUpperCase()}\n${verifyMessage}\n\nHeader:\n${decodedHeader}\n\nPayload:\n${decodedPayload}`;
    if (!content) return;
    downloadTextFile(mode === 'encode' ? 'signed-jwt.txt' : 'jwt-verification.txt', content);
  };

  const handleTransferToVerify = () => {
    setVerifyToken(encodedJwt);
    setVerifySecret(secret);
    setMode('verify');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-2.5 rounded-xl border border-[#16A34A]/25 bg-[#16A34A]/10 p-3.5 text-xs text-[#0A1633]">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" />
        <p>
          <strong>100% Local Web Crypto API:</strong> Your HMAC-SHA256 secret and JWT payload are processed exclusively in your browser memory and are never transmitted over the network.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <KeyRound className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">JWT Encoder &amp; HS256 Verifier</h2>
              <p className="text-xs text-slate-500">Real Base64URL encoding + HMAC-SHA256 signing &amp; signature verification</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopyJwt}
              disabled={mode === 'encode' ? !encodedJwt : !verifyToken}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100 disabled:opacity-45"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy JWT'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={mode === 'encode' ? !encodedJwt : !verifyToken}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3 py-2 text-xs font-semibold text-white hover:bg-[#132550] disabled:opacity-45"
            >
              <Download className="h-4 w-4 text-[#E5C158]" />
              Download .txt
            </button>
          </div>
        </div>

        <div className="mb-5 flex gap-2 border-b border-slate-200 pb-3">
          <button
            type="button"
            onClick={() => setMode('encode')}
            className={`rounded-lg px-4 py-2 text-xs font-bold ${
              mode === 'encode'
                ? 'bg-[#0A1633] text-[#E5C158]'
                : 'border border-slate-200 bg-slate-50 text-slate-700'
            }`}
          >
            Encode &amp; Sign (HS256)
          </button>
          <button
            type="button"
            onClick={() => setMode('verify')}
            className={`rounded-lg px-4 py-2 text-xs font-bold ${
              mode === 'verify'
                ? 'bg-[#0A1633] text-[#E5C158]'
                : 'border border-slate-200 bg-slate-50 text-slate-700'
            }`}
          >
            Verify Signature
          </button>
        </div>

        {mode === 'encode' ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label htmlFor="jwt-header" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Header (JSON)
                </label>
                <textarea
                  id="jwt-header"
                  rows={6}
                  value={headerJson}
                  onChange={(e) => setHeaderJson(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 p-3 font-mono text-xs text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="jwt-payload" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Payload Claims (JSON)
                </label>
                <textarea
                  id="jwt-payload"
                  rows={6}
                  value={payloadJson}
                  onChange={(e) => setPayloadJson(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 p-3 font-mono text-xs text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="jwt-secret" className="mb-1.5 block text-xs font-semibold text-slate-700">
                HMAC-SHA256 Signing Secret (Local Browser Only)
              </label>
              <input
                id="jwt-secret"
                type="text"
                value={secret}
                onChange={(e) => setSecret(e.target.value)}
                placeholder="Enter HS256 secret key..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-xs font-semibold text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
              />
            </div>

            {encodeError && (
              <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {encodeError}
              </div>
            )}

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-700">Live Signed JWT Output</p>
                {encodedJwt && (
                  <button
                    type="button"
                    onClick={handleTransferToVerify}
                    className="text-xs font-bold text-[#7C3AED] hover:underline"
                  >
                    Test this JWT in Verify Mode →
                  </button>
                )}
              </div>
              <pre
                data-testid="jwt-output"
                className="min-h-[86px] whitespace-pre-wrap break-all rounded-xl border border-slate-200 bg-[#0A1633] p-4 font-mono text-xs leading-relaxed text-[#E5C158]"
              >
                {encodedJwt || 'Signed JWT token will appear here...'}
              </pre>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label htmlFor="jwt-verify-token" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Paste JWT to Verify
              </label>
              <textarea
                id="jwt-verify-token"
                rows={4}
                value={verifyToken}
                onChange={(e) => setVerifyToken(e.target.value)}
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                className="w-full rounded-xl border border-slate-300 p-3 font-mono text-xs text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="jwt-verify-secret" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Verification Secret
              </label>
              <input
                id="jwt-verify-secret"
                type="text"
                value={verifySecret}
                onChange={(e) => setVerifySecret(e.target.value)}
                placeholder="Enter secret to verify HS256 signature..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-xs font-semibold text-[#0A1633] focus:border-[#0A1633] focus:outline-none"
              />
            </div>

            {verifyStatus !== 'idle' && (
              <div
                data-testid="jwt-verify-result"
                className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-bold ${
                  verifyStatus === 'valid'
                    ? 'border-[#16A34A]/30 bg-[#16A34A]/15 text-[#15803D]'
                    : 'border-red-200 bg-red-50 text-red-700'
                }`}
              >
                {verifyStatus === 'valid' ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0" />
                )}
                {verifyMessage}
              </div>
            )}

            {(decodedHeader || decodedPayload) && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <p className="mb-1 text-xs font-semibold text-slate-600">Decoded Header</p>
                  <pre className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-3 font-mono text-xs text-[#0A1633]">
                    {decodedHeader}
                  </pre>
                </div>
                <div>
                  <p className="mb-1 text-xs font-semibold text-slate-600">Decoded Payload</p>
                  <pre className="rounded-xl border border-slate-200 bg-[#FAF8F3] p-3 font-mono text-xs text-[#0A1633]">
                    {decodedPayload}
                  </pre>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

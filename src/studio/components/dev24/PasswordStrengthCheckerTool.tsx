import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Eye, EyeOff, ShieldCheck, Trash2, X } from 'lucide-react';
import { downloadTextFile } from './dev24Export';

const SAMPLE_STRONG = 'S@feDev#2026!Key';
const SAMPLE_WEAK = 'password123';

const COMMON_PATTERNS = [
  'password',
  '123456',
  '12345678',
  'qwerty',
  'admin',
  'welcome',
  'letmein',
  'iloveyou',
  'abc123',
  'monkey',
  'dragon',
  'football',
  'baseball',
  'passw0rd',
  '000000',
  '111111',
];

function hasSequentialChars(pw: string): boolean {
  const lower = pw.toLowerCase();
  for (let i = 0; i <= lower.length - 4; i += 1) {
    const c0 = lower.charCodeAt(i);
    const c1 = lower.charCodeAt(i + 1);
    const c2 = lower.charCodeAt(i + 2);
    const c3 = lower.charCodeAt(i + 3);
    if (c1 === c0 + 1 && c2 === c1 + 1 && c3 === c2 + 1) return true;
    if (c1 === c0 - 1 && c2 === c1 - 1 && c3 === c2 - 1) return true;
  }
  return false;
}

function hasCommonPattern(pw: string): boolean {
  const lower = pw.toLowerCase();
  if (COMMON_PATTERNS.some((pat) => lower.includes(pat))) return true;
  if (/(.)\1{2,}/.test(pw)) return true;
  if (hasSequentialChars(pw)) return true;
  return false;
}

function formatCrackTime(entropyBits: number): string {
  if (entropyBits <= 0) return 'Instantly';
  // Offline fast GPU attack model: 10 billion (1e10) guesses/sec, average half keyspace
  const guesses = Math.pow(2, Math.max(0, entropyBits - 1));
  const seconds = guesses / 1e10;

  if (seconds < 1) return 'Instantly (< 1 second)';
  if (seconds < 60) return `${Math.round(seconds)} seconds`;
  const minutes = seconds / 60;
  if (minutes < 60) return `${Math.round(minutes)} minutes`;
  const hours = minutes / 60;
  if (hours < 24) return `${Math.round(hours)} hours`;
  const days = hours / 24;
  if (days < 30) return `${Math.round(days)} days`;
  const months = days / 30.44;
  if (months < 12) return `${Math.round(months)} months`;
  const years = days / 365.25;
  if (years < 1000) return `${Math.round(years).toLocaleString()} years`;
  if (years < 1e6) return `${(years / 1000).toFixed(1)} thousand years`;
  if (years < 1e9) return `${(years / 1e6).toFixed(1)} million years`;
  if (years < 1e12) return `${(years / 1e9).toFixed(1)} billion years`;
  return 'Centuries+ (> 1 trillion years)';
}

interface PasswordAnalysis {
  score: number;
  label: 'Empty' | 'Weak' | 'Fair' | 'Strong' | 'Very Strong';
  entropyBits: number;
  crackTime: string;
  poolSize: number;
  checks: Array<{ id: string; label: string; pass: boolean }>;
}

function analyzePassword(password: string): PasswordAnalysis {
  const hasLength12 = password.length >= 12;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasDigit = /\d/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);
  const noCommon = password.length > 0 && !hasCommonPattern(password);

  const checks = [
    { id: 'length', label: 'Length 12+ characters', pass: hasLength12 },
    { id: 'upper', label: 'Uppercase letter (A–Z)', pass: hasUpper },
    { id: 'lower', label: 'Lowercase letter (a–z)', pass: hasLower },
    { id: 'digit', label: 'Number (0–9)', pass: hasDigit },
    { id: 'symbol', label: 'Special symbol (!@#$...)', pass: hasSymbol },
    { id: 'pattern', label: 'No common pattern or repeat', pass: noCommon },
  ];

  if (!password) {
    return {
      score: 0,
      label: 'Empty',
      entropyBits: 0,
      crackTime: '—',
      poolSize: 0,
      checks,
    };
  }

  let poolSize = 0;
  if (hasLower) poolSize += 26;
  if (hasUpper) poolSize += 26;
  if (hasDigit) poolSize += 10;
  if (hasSymbol) poolSize += 32;

  const rawEntropy = poolSize > 0 ? password.length * Math.log2(poolSize) : 0;
  const uniqueRatio = new Set(password).size / password.length;
  const patternFactor = noCommon ? 1 : 0.45;
  const entropyBits = Math.max(0, Math.round(rawEntropy * (0.65 + 0.35 * uniqueRatio) * patternFactor * 10) / 10);

  let score = 0;
  score += Math.min(34, password.length * 2.5);
  if (hasUpper) score += 12;
  if (hasLower) score += 12;
  if (hasDigit) score += 12;
  if (hasSymbol) score += 15;
  if (hasLength12) score += 10;
  if (noCommon) score += 10;
  else score -= 30;
  if (password.length < 8) score = Math.min(score, 32);

  const clampedScore = Math.max(0, Math.min(100, Math.round(score)));
  const label: PasswordAnalysis['label'] =
    clampedScore < 35
      ? 'Weak'
      : clampedScore < 60
        ? 'Fair'
        : clampedScore < 80
          ? 'Strong'
          : 'Very Strong';

  return {
    score: clampedScore,
    label,
    entropyBits,
    crackTime: formatCrackTime(entropyBits),
    poolSize,
    checks,
  };
}

export const PasswordStrengthCheckerTool: React.FC = () => {
  const [password, setPassword] = useState(SAMPLE_STRONG);
  const [showPassword, setShowPassword] = useState(false);
  const [copied, setCopied] = useState(false);

  const analysis = useMemo(() => analyzePassword(password), [password]);

  useEffect(() => {
    setCopied(false);
  }, [password]);

  const handleCopy = async () => {
    if (!password) return;
    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadReport = () => {
    if (!password) return;
    const masked =
      password.length <= 2
        ? '*'.repeat(password.length)
        : `${password[0]}${'*'.repeat(password.length - 2)}${password[password.length - 1]}`;
    const report = [
      'Password Strength Audit Report (Local Browser Analysis)',
      '======================================================',
      `Masked Sample: ${masked} (${password.length} characters)`,
      `Strength Score: ${analysis.score} / 100 (${analysis.label})`,
      `Estimated Entropy: ${analysis.entropyBits} bits (character pool: ${analysis.poolSize})`,
      `Estimated Offline Crack Time: ${analysis.crackTime}`,
      '',
      'Security Checks:',
      ...analysis.checks.map((c) => `[${c.pass ? 'PASS' : 'FAIL'}] ${c.label}`),
      '',
      'Privacy Note: Raw password is never included in this report or transmitted anywhere.',
    ].join('\n');
    downloadTextFile('password-strength-report.txt', report);
  };

  const barColor =
    analysis.label === 'Very Strong'
      ? 'bg-[#16A34A]'
      : analysis.label === 'Strong'
        ? 'bg-[#7C3AED]'
        : analysis.label === 'Fair'
          ? 'bg-[#EAB308]'
          : 'bg-red-500';

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#16A34A]/25 bg-[#16A34A]/5 px-4 py-2.5 text-xs text-[#0A1633]">
        <span className="inline-flex items-center gap-2 font-bold">
          <ShieldCheck className="w-4 h-4 text-[#16A34A]" />
          <span>100% Client-Side: Your password is never stored, logged, or sent to any server.</span>
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl bg-[#0A1633] text-white p-3.5">
          <p className="text-xs text-white/75 font-semibold">Strength Score</p>
          <p data-testid="pw-score" className="mt-1 text-xl font-extrabold text-[#E5C158] tabular-nums">
            {analysis.score} / 100
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Rating</p>
          <p data-testid="pw-label" className="mt-1 text-xl font-extrabold text-[#7C3AED]">
            {analysis.label}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Entropy</p>
          <p data-testid="pw-entropy" className="mt-1 text-xl font-extrabold text-[#0A1633] tabular-nums">
            {analysis.entropyBits} bits
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Est. Crack Time</p>
          <p data-testid="pw-crack-time" className="mt-1 text-sm font-extrabold text-[#16A34A]">
            {analysis.crackTime}
          </p>
        </div>
      </div>

      {/* Password Input */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="dev24-pw-input" className="text-sm font-bold text-[#0A1633]">
            Enter Password to Test
          </label>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setPassword(SAMPLE_WEAK)}
              className="text-xs font-bold text-[#0A1633]/70 hover:text-[#0A1633] cursor-pointer"
            >
              Weak Sample
            </button>
            <button
              type="button"
              onClick={() => setPassword(SAMPLE_STRONG)}
              className="text-xs font-bold text-[#7C3AED] hover:underline cursor-pointer"
            >
              Strong Sample
            </button>
            <button
              type="button"
              onClick={() => setPassword('')}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#0A1633]/65 hover:text-red-600 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          </div>
        </div>

        <div className="relative">
          <input
            id="dev24-pw-input"
            type={showPassword ? 'text' : 'password'}
            aria-label="Password Input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Type or paste a password to analyze locally..."
            autoComplete="off"
            spellCheck={false}
            className="w-full h-12 pl-4 pr-24 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white font-mono text-sm text-[#0A1633]"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-[#0A1633]/15 text-xs font-bold text-[#0A1633] cursor-pointer"
          >
            {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{showPassword ? 'Hide' : 'Show'}</span>
          </button>
        </div>

        {/* Strength Meter Bar */}
        <div className="space-y-1">
          <div className="h-3 w-full rounded-full bg-[#0A1633]/10 overflow-hidden">
            <div
              className={`h-full transition-all duration-200 ${barColor}`}
              style={{ width: `${analysis.score}%` }}
            />
          </div>
          <p className="text-xs text-[#0A1633]/65">
            Length: <strong>{password.length}</strong> characters · Character Pool:{' '}
            <strong>{analysis.poolSize}</strong>
          </p>
        </div>
      </div>

      {/* Checklist */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {analysis.checks.map((check) => (
          <div
            key={check.id}
            data-testid={`pw-check-${check.id}`}
            className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-xs font-semibold ${
              check.pass
                ? 'border-[#16A34A]/30 bg-[#16A34A]/8 text-[#0A1633]'
                : 'border-[#0A1633]/12 bg-[#FAF8F3] text-[#0A1633]/70'
            }`}
          >
            {check.pass ? (
              <Check className="w-4 h-4 text-[#16A34A] shrink-0" />
            ) : (
              <X className="w-4 h-4 text-red-500 shrink-0" />
            )}
            <span>{check.label}</span>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => void handleCopy()}
          disabled={!password}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-[#E5C158] text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Password Copied' : 'Copy Password'}</span>
        </button>
        <button
          type="button"
          onClick={handleDownloadReport}
          disabled={!password}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-45 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>Download Report .txt</span>
        </button>
      </div>
    </div>
  );
};

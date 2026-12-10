import React, { useMemo, useState } from 'react';
import { Check, Copy, Eye, EyeOff, KeyRound, ShieldAlert, ShieldCheck } from 'lucide-react';

const COMMON_PASSWORDS = new Set([
  'password', '123456', '12345678', '123456789', 'qwerty', 'abc123', 'admin',
  'letmein', 'welcome', 'monkey', 'dragon', 'iloveyou', '111111', 'passw0rd',
  'qwerty123', 'football', 'baseball', '000000', 'sunshine', 'princess',
]);

function evaluatePasswordStrength(pw: string) {
  if (!pw) {
    return {
      score: 0,
      label: 'Empty',
      colorClass: 'bg-gray-300',
      textClass: 'text-[#0A1633]/60',
      crackTime: '0 seconds',
      suggestions: ['Type a password above or click Generate Strong Password.'],
      checks: { length: false, upper: false, lower: false, number: false, symbol: false },
    };
  }

  const lowerNorm = pw.toLowerCase();
  const isCommon = COMMON_PASSWORDS.has(lowerNorm);
  const hasUpper = /[A-Z]/.test(pw);
  const hasLower = /[a-z]/.test(pw);
  const hasNumber = /[0-9]/.test(pw);
  const hasSymbol = /[^A-Za-z0-9]/.test(pw);
  const longEnough = pw.length >= 12;

  let poolSize = 0;
  if (hasLower) poolSize += 26;
  if (hasUpper) poolSize += 26;
  if (hasNumber) poolSize += 10;
  if (hasSymbol) poolSize += 32;
  const entropyBits = pw.length * Math.log2(Math.max(2, poolSize));

  let score = 0;
  if (!isCommon) {
    score += Math.min(40, pw.length * 3);
    if (hasUpper) score += 14;
    if (hasLower) score += 12;
    if (hasNumber) score += 14;
    if (hasSymbol) score += 20;
    if (/(.)\1{2,}/.test(pw)) score -= 12;
    if (/1234|abcd|qwer/i.test(pw)) score -= 15;
  } else {
    score = 8;
  }
  score = Math.max(4, Math.min(100, score));

  let crackTime = 'Instant (< 1 second)';
  if (!isCommon) {
    // Estimated at 10^10 offline guesses/sec
    const guesses = Math.pow(2, entropyBits) / 2;
    const secs = guesses / 1e10;
    if (secs < 1) crackTime = 'Instant (< 1 second)';
    else if (secs < 60) crackTime = `${Math.round(secs)} seconds`;
    else if (secs < 3600) crackTime = `${Math.round(secs / 60)} minutes`;
    else if (secs < 86400) crackTime = `${Math.round(secs / 3600)} hours`;
    else if (secs < 2592000) crackTime = `${Math.round(secs / 86400)} days`;
    else if (secs < 31536000) crackTime = `${Math.round(secs / 2592000)} months`;
    else if (secs < 31536000 * 1000) crackTime = `${Math.round(secs / 31536000)} years to crack`;
    else crackTime = '1,000+ years (Centuries)';
  }

  const suggestions: string[] = [];
  if (isCommon) suggestions.push('Never use common breached passwords like "password", "123456", or "qwerty".');
  if (pw.length < 12) suggestions.push('Use at least 12–16 characters for strong protection.');
  if (!hasUpper) suggestions.push('Add uppercase letters (A–Z).');
  if (!hasLower) suggestions.push('Add lowercase letters (a–z).');
  if (!hasNumber) suggestions.push('Add numbers (0–9).');
  if (!hasSymbol) suggestions.push('Add special symbols (!@#$%^&*).');
  if (/(.)\1{2,}/.test(pw)) suggestions.push('Avoid repeating the same character 3+ times.');
  if (suggestions.length === 0) suggestions.push('Excellent! Your password has high entropy and mixed character classes.');

  const label = score >= 75 ? 'Strong' : score >= 45 ? 'Medium' : 'Weak';
  const colorClass = score >= 75 ? 'bg-emerald-500' : score >= 45 ? 'bg-amber-500' : 'bg-red-500';
  const textClass = score >= 75 ? 'text-emerald-700' : score >= 45 ? 'text-amber-700' : 'text-red-700';

  return {
    score,
    label,
    colorClass,
    textClass,
    crackTime,
    suggestions,
    checks: { length: longEnough, upper: hasUpper, lower: hasLower, number: hasNumber, symbol: hasSymbol },
  };
}

function generateCryptoStrongPassword(length = 16): string {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnopqrstuvwxyz';
  const nums = '23456789';
  const syms = '!@#$%^&*_-+=?';
  const all = upper + lower + nums + syms;
  const buf = new Uint32Array(length);
  crypto.getRandomValues(buf);
  const chars = [
    upper[buf[0] % upper.length],
    lower[buf[1] % lower.length],
    nums[buf[2] % nums.length],
    syms[buf[3] % syms.length],
  ];
  for (let i = 4; i < length; i++) {
    chars.push(all[buf[i] % all.length]);
  }
  // Fisher-Yates shuffle using crypto values
  const shuf = new Uint32Array(length);
  crypto.getRandomValues(shuf);
  for (let i = chars.length - 1; i > 0; i--) {
    const j = shuf[i] % (i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}

export const PasswordStrengthProTool: React.FC = () => {
  const [password, setPassword] = useState('P@sswordCheck99');
  const [showPw, setShowPw] = useState(true);
  const [copied, setCopied] = useState(false);

  const analysis = useMemo(() => evaluatePasswordStrength(password), [password]);

  const handleGenerate = () => {
    setPassword(generateCryptoStrongPassword(16));
    setShowPw(true);
  };

  const handleCopy = async () => {
    if (!password) return;
    await navigator.clipboard.writeText(password);
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      <div className="space-y-2">
        <label className="block text-sm font-semibold text-[#0A1633]">
          Type or Paste Password to Test Live
        </label>
        <div className="relative flex items-center">
          <input
            type={showPw ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Type any password..."
            className="w-full h-12 pl-4 pr-24 rounded-xl border border-[#0A1633]/25 bg-[#FAF8F3]/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0A1633] font-mono text-base text-[#0A1633]"
          />
          <button
            type="button"
            onClick={() => setShowPw((s) => !s)}
            aria-label={showPw ? 'Hide password' : 'Show password'}
            className="absolute right-3 p-2 text-[#0A1633]/65 hover:text-[#0A1633] cursor-pointer"
          >
            {showPw ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleGenerate}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-white text-xs sm:text-sm font-semibold cursor-pointer"
        >
          <KeyRound className="w-4 h-4 text-[#E5C158]" />
          <span>Generate Strong Password</span>
        </button>
        {password && (
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#0A1633]/20 text-xs sm:text-sm font-semibold text-[#0A1633] cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied!' : 'Copy Password'}</span>
          </button>
        )}
      </div>

      {/* Strength Meter + Crack Time */}
      <div className="rounded-xl bg-[#FAF8F3] border border-[#0A1633]/12 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {analysis.score >= 75 ? (
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
            ) : (
              <ShieldAlert className="w-5 h-5 text-amber-600" />
            )}
            <span className={`font-display font-extrabold text-xl ${analysis.textClass}`}>
              {analysis.label} ({analysis.score}/100)
            </span>
          </div>
          <div className="text-xs sm:text-sm font-bold text-[#0A1633]">
            Estimated Time to Crack: <span className={analysis.textClass}>{analysis.crackTime}</span>
          </div>
        </div>

        <div className="w-full h-3.5 rounded-full bg-[#0A1633]/10 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${analysis.colorClass}`}
            style={{ width: `${analysis.score}%` }}
          />
        </div>

        {/* Character Checklist */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
          {(
            [
              { key: 'length', label: '12+ Chars' },
              { key: 'upper', label: 'Uppercase' },
              { key: 'lower', label: 'Lowercase' },
              { key: 'number', label: 'Numbers' },
              { key: 'symbol', label: 'Symbols' },
            ] as const
          ).map(({ key, label }) => {
            const passed = analysis.checks[key];
            return (
              <div
                key={key}
                className={`px-2.5 py-1.5 rounded-lg border font-semibold text-center ${
                  passed
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-white border-[#0A1633]/12 text-[#0A1633]/55'
                }`}
              >
                {passed ? '✓ ' : '○ '}
                {label}
              </div>
            );
          })}
        </div>

        {/* Suggestions */}
        <div className="pt-2 border-t border-[#0A1633]/10 space-y-1.5">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0A1633]/70">
            Security Recommendations
          </span>
          <ul className="space-y-1 text-xs sm:text-sm text-[#0A1633]/85">
            {analysis.suggestions.map((sug, i) => (
              <li key={i}>• {sug}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { ArrowLeftRight, Check, Copy, Download, Languages, Loader2, Trash2, Volume2 } from 'lucide-react';

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Spanish (Español)' },
  { code: 'fr', label: 'French (Français)' },
  { code: 'de', label: 'German (Deutsch)' },
  { code: 'hi', label: 'Hindi (हिन्दी)' },
  { code: 'pt', label: 'Portuguese (Português)' },
  { code: 'it', label: 'Italian (Italiano)' },
  { code: 'ja', label: 'Japanese (日本語)' },
  { code: 'zh-CN', label: 'Chinese Simplified (中文)' },
  { code: 'ko', label: 'Korean (한국어)' },
  { code: 'ar', label: 'Arabic (العربية)' },
  { code: 'ru', label: 'Russian (Русский)' },
  { code: 'nl', label: 'Dutch (Nederlands)' },
  { code: 'tr', label: 'Turkish (Türkçe)' },
  { code: 'pl', label: 'Polish (Polski)' },
  { code: 'bn', label: 'Bengali (বাংলা)' },
  { code: 'ta', label: 'Tamil (தமிழ்)' },
  { code: 'te', label: 'Telugu (తెలుగు)' },
  { code: 'ur', label: 'Urdu (اردو)' },
  { code: 'id', label: 'Indonesian (Bahasa)' },
  { code: 'vi', label: 'Vietnamese (Tiếng Việt)' },
  { code: 'th', label: 'Thai (ไทย)' },
] as const;

export const TranslatorTool: React.FC = () => {
  const [sourceLang, setSourceLang] = useState('en');
  const [targetLang, setTargetLang] = useState('es');
  const [sourceText, setSourceText] = useState('Hello, how are you today? Thank you for using our free online tools.');
  const [translatedText, setTranslatedText] = useState('');
  const [detectedNote, setDetectedNote] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleTranslate = async () => {
    const trimmed = sourceText.trim();
    if (!trimmed || loading) return;

    setLoading(true);
    setError(null);
    setDetectedNote(null);

    try {
      const qs = new URLSearchParams({
        q: trimmed,
        from: sourceLang,
        to: targetLang,
      });
      const res = await fetch(`/api/translate?${qs.toString()}`);
      const data = (await res.json().catch(() => ({}))) as {
        translatedText?: string;
        from?: string;
        provider?: string;
        error?: string;
      };
      if (!res.ok || !data.translatedText) {
        throw new Error(data.error || `Translation failed (HTTP ${res.status})`);
      }
      setTranslatedText(data.translatedText);
      setDetectedNote(`${data.provider || 'MyMemory API'} · ${data.from || sourceLang} → ${targetLang}`);
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : 'Unable to reach translation service right now. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSwap = () => {
    if (sourceLang === 'auto') return;
    const prevSource = sourceLang;
    setSourceLang(targetLang);
    setTargetLang(prevSource);
    if (translatedText) {
      setSourceText(translatedText);
      setTranslatedText('');
    }
  };

  const handleCopy = async () => {
    if (!translatedText) return;
    await navigator.clipboard.writeText(translatedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleSpeakOutput = () => {
    if (!translatedText || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(translatedText);
    utter.lang = targetLang;
    window.speechSynthesis.speak(utter);
  };

  const handleDownload = () => {
    if (!translatedText) return;
    const content = `Source (${sourceLang}):\n${sourceText}\n\nTranslation (${targetLang}):\n${translatedText}\n`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `translation-${sourceLang}-to-${targetLang}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      {/* Language Selector Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-3 items-end bg-[#FAF8F3] p-4 rounded-xl border border-[#0A1633]/10">
        <label className="block text-xs">
          <span className="font-semibold text-[#0A1633]">Translate From</span>
          <select
            data-testid="translator-from"
            value={sourceLang}
            onChange={(e) => setSourceLang(e.target.value)}
            className="mt-1 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm font-medium text-[#0A1633]"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>{l.label}</option>
            ))}
          </select>
        </label>

        <button
          type="button"
          onClick={handleSwap}
          title="Swap languages"
          className="h-10 px-3 rounded-lg bg-white hover:bg-[#0A1633] hover:text-white border border-[#0A1633]/20 text-[#0A1633] inline-flex items-center justify-center transition-colors cursor-pointer"
        >
          <ArrowLeftRight className="w-4 h-4" />
        </button>

        <label className="block text-xs">
          <span className="font-semibold text-[#0A1633]">Translate To</span>
          <select
            data-testid="translator-to"
            value={targetLang}
            onChange={(e) => setTargetLang(e.target.value)}
            className="mt-1 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm font-medium text-[#0A1633]"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>{l.label}</option>
            ))}
          </select>
        </label>
      </div>

      {/* Dual Text Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="translator-source-input" className="font-bold uppercase tracking-wider text-[#0A1633]">
              Source Text
            </label>
            <div className="flex items-center gap-3 text-[#0A1633]/65 tabular-nums">
              <span>{sourceText.length} / 2500 chars</span>
              <button
                type="button"
                onClick={() => {
                  setSourceText('');
                  setTranslatedText('');
                  setError(null);
                }}
                disabled={!sourceText}
                className="inline-flex items-center gap-1 font-semibold hover:text-rose-700 disabled:opacity-40 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear
              </button>
            </div>
          </div>
          <textarea
            id="translator-source-input"
            rows={7}
            maxLength={2500}
            value={sourceText}
            onChange={(e) => setSourceText(e.target.value)}
            placeholder="Enter text to translate..."
            className="w-full rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3]/60 p-4 text-sm leading-relaxed text-[#0A1633] focus:bg-white focus:border-[#7C3AED] focus:outline-none"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold uppercase tracking-wider text-[#7C3AED]">
              Translated Output
            </span>
            {detectedNote && (
              <span className="text-[11px] font-semibold text-emerald-700">{detectedNote}</span>
            )}
          </div>
          <div
            data-testid="translator-output"
            className="w-full min-h-[186px] rounded-xl border border-[#7C3AED]/30 bg-[#FAF8F3] p-4 text-sm leading-relaxed text-[#0A1633] whitespace-pre-wrap"
          >
            {loading ? (
              <span className="inline-flex items-center gap-2 text-[#7C3AED] font-semibold">
                <Loader2 className="w-4 h-4 animate-spin" />
                Translating via MyMemory API...
              </span>
            ) : translatedText ? (
              translatedText
            ) : (
              <span className="text-[#0A1633]/50">
                Click &ldquo;Translate Now&rdquo; to get a real live translation.
              </span>
            )}
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs sm:text-sm font-semibold text-rose-800">
          {error}
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={!sourceText.trim() || loading}
          onClick={handleTranslate}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-white text-xs sm:text-sm font-semibold cursor-pointer"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin text-[#E5C158]" /> : <Languages className="w-4 h-4 text-[#E5C158]" />}
          <span>{loading ? 'Translating...' : 'Translate Now'}</span>
        </button>

        <button
          type="button"
          disabled={!translatedText}
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#C9A227] hover:bg-[#B8911E] disabled:opacity-45 text-[#0A1633] text-xs sm:text-sm font-bold cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Copied!' : 'Copy Translation'}</span>
        </button>

        <button
          type="button"
          disabled={!translatedText}
          onClick={handleSpeakOutput}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#0A1633]/20 text-xs sm:text-sm font-semibold text-[#0A1633] hover:bg-[#FAF8F3] disabled:opacity-40 cursor-pointer"
        >
          <Volume2 className="w-4 h-4" />
          <span>Listen</span>
        </button>

        <button
          type="button"
          disabled={!translatedText}
          onClick={handleDownload}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#0A1633]/20 text-xs sm:text-sm font-semibold text-[#0A1633] hover:bg-[#FAF8F3] disabled:opacity-40 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Download .TXT</span>
        </button>
      </div>
    </div>
  );
};

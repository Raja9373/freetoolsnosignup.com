import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Loader2,
  Play,
  Square,
  Volume2,
} from 'lucide-react';
import {
  formatAudioBytes,
  generateTtsMp3Real,
  triggerAudioDownload,
} from '../../engines/audioBatch4Engine';

const TTS_LANGS = [
  { code: 'en-US', label: 'English (US)' },
  { code: 'en-GB', label: 'English (UK)' },
  { code: 'hi-IN', label: 'Hindi (India)' },
  { code: 'es-ES', label: 'Spanish' },
  { code: 'fr-FR', label: 'French' },
  { code: 'de-DE', label: 'German' },
  { code: 'ja-JP', label: 'Japanese' },
  { code: 'pt-BR', label: 'Portuguese (Brazil)' },
];

export const TextToSpeechTool: React.FC = () => {
  const [text, setText] = useState(
    'Welcome to FreeToolsNoSignup. Type or paste any text here to play natural speech aloud or download a clean MP3 audio file.',
  );
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState('');
  const [langCode, setLangCode] = useState('en-US');
  const [rate, setRate] = useState(1.0);
  const [pitch, setPitch] = useState(1.0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [generatingMp3, setGeneratingMp3] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [mp3Result, setMp3Result] = useState<{ blob: Blob; filename: string; totalBytes: number } | null>(null);
  const [mp3Url, setMp3Url] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      setVoices(list);
      if (list.length > 0 && !selectedVoiceURI) {
        const eng = list.find((v) => v.lang.startsWith('en')) || list[0];
        setSelectedVoiceURI(eng.voiceURI);
        setLangCode(eng.lang || 'en-US');
      }
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  useEffect(() => {
    return () => {
      if (mp3Url) URL.revokeObjectURL(mp3Url);
    };
  }, [mp3Url]);

  const handleSpeak = () => {
    setError(null);
    if (!text.trim()) {
      setError('Enter some text first.');
      return;
    }
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setError('Live SpeechSynthesis is unavailable in this browser; click Download MP3 to generate audio.');
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text.trim());
    const chosen = voices.find((v) => v.voiceURI === selectedVoiceURI);
    if (chosen) {
      utter.voice = chosen;
      utter.lang = chosen.lang;
    } else {
      utter.lang = langCode;
    }
    utter.rate = rate;
    utter.pitch = pitch;
    utter.onstart = () => setIsSpeaking(true);
    utter.onend = () => setIsSpeaking(false);
    utter.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utter);
  };

  const handleStop = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  const handleGenerateMp3 = async () => {
    if (!text.trim()) {
      setError('Enter some text before generating an MP3.');
      return;
    }
    setError(null);
    setGeneratingMp3(true);
    setProgress(12);
    try {
      const chosen = voices.find((v) => v.voiceURI === selectedVoiceURI);
      const effectiveLang = (chosen?.lang || langCode || 'en').split('-')[0];
      const res = await generateTtsMp3Real(text, effectiveLang, rate, pitch, (pct) => setProgress(pct));
      setMp3Result(res);
      if (mp3Url) URL.revokeObjectURL(mp3Url);
      setMp3Url(URL.createObjectURL(res.blob));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate MP3 audio.');
    } finally {
      setGeneratingMp3(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="tts-text-input" className="text-sm font-bold text-[#0A1633]">
              Text to Speak
            </label>
            <span className="text-xs font-semibold text-slate-500 tabular-nums">
              {text.trim().length} characters
            </span>
          </div>
          <textarea
            id="tts-text-input"
            rows={5}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setMp3Result(null);
            }}
            placeholder="Type or paste your script, article, or narration here..."
            className="mt-2 w-full rounded-xl border border-slate-300 p-4 text-sm leading-relaxed text-slate-900 focus:border-[#7C3AED] focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <label htmlFor="tts-voice-select" className="block text-xs font-bold uppercase tracking-wide text-slate-500">
              Voice / Accent
            </label>
            {voices.length > 0 ? (
              <select
                id="tts-voice-select"
                value={selectedVoiceURI}
                onChange={(e) => {
                  const uri = e.target.value;
                  setSelectedVoiceURI(uri);
                  const found = voices.find((v) => v.voiceURI === uri);
                  if (found) setLangCode(found.lang);
                }}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-[#0A1633]"
              >
                {voices.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
            ) : (
              <select
                id="tts-voice-select"
                value={langCode}
                onChange={(e) => setLangCode(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-[#0A1633]"
              >
                {TTS_LANGS.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-slate-500 tabular-nums">
              Speed ({rate.toFixed(1)}x)
            </label>
            <input
              type="range"
              min={0.6}
              max={1.8}
              step={0.1}
              value={rate}
              onChange={(e) => setRate(parseFloat(e.target.value))}
              className="mt-3 w-full accent-[#7C3AED]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-slate-500 tabular-nums">
              Pitch ({pitch.toFixed(1)})
            </label>
            <input
              type="range"
              min={0.7}
              max={1.4}
              step={0.1}
              value={pitch}
              onChange={(e) => setPitch(parseFloat(e.target.value))}
              className="mt-3 w-full accent-[#0A1633]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div className="flex flex-wrap items-center gap-2.5">
            {!isSpeaking ? (
              <button
                type="button"
                onClick={handleSpeak}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0A1633] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#142652]"
              >
                <Play className="h-4 w-4 text-[#C9A227]" />
                Play Audio
              </button>
            ) : (
              <button
                type="button"
                onClick={handleStop}
                className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-rose-700"
              >
                <Square className="h-4 w-4 fill-current" />
                Stop Speaking
              </button>
            )}
          </div>

          <button
            type="button"
            disabled={generatingMp3}
            onClick={handleGenerateMp3}
            className="inline-flex items-center gap-2 rounded-xl bg-[#C9A227] px-5 py-2.5 text-sm font-bold text-[#0A1633] hover:bg-[#b8921f] disabled:opacity-50"
          >
            {generatingMp3 ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Generating MP3 ({progress}%)...
              </>
            ) : (
              <>
                <Volume2 className="h-4 w-4" />
                Generate MP3 Audio
              </>
            )}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
          {error}
        </div>
      )}

      {mp3Result && mp3Url && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
              <div>
                <h4 className="text-base font-bold text-[#0A1633]">Speech MP3 Ready</h4>
                <p className="text-sm text-slate-700 tabular-nums">
                  {mp3Result.filename} &middot; {formatAudioBytes(mp3Result.totalBytes)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => triggerAudioDownload(mp3Result.blob, mp3Result.filename)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0A1633] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#142652]"
            >
              <Download className="h-4 w-4 text-[#C9A227]" />
              Download MP3
            </button>
          </div>
          <audio src={mp3Url} controls className="w-full" />
        </div>
      )}
    </div>
  );
};

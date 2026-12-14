import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Pause, Play, Square, Trash2, Volume2 } from 'lucide-react';
import { downloadTextFile, formatDuration } from './media26Export';

const SAMPLE_SCRIPT =
  'Welcome to the browser text to speech studio. Every word is spoken locally using your browser SpeechSynthesis engine with customizable voice, speed, and pitch controls.';

export const TextToSpeechTool: React.FC = () => {
  const [text, setText] = useState(SAMPLE_SCRIPT);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceUri, setSelectedVoiceUri] = useState('');
  const [rate, setRate] = useState(1.0);
  const [pitch, setPitch] = useState(1.0);
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    if (!supported) return undefined;

    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      setVoices(list);
      if (list.length > 0) {
        setSelectedVoiceUri((prev) => prev || list[0].voiceURI);
      }
    };

    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
      window.speechSynthesis.cancel();
    };
  }, [supported]);

  useEffect(() => {
    setCopied(false);
  }, [text]);

  const stats = useMemo(() => {
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    // Average speaking rate ~150 words/min scaled by rate slider
    const estSeconds = words > 0 ? Math.max(1, Math.round((words / (150 * rate)) * 60)) : 0;
    return { words, chars: text.length, estSeconds };
  }, [text, rate]);

  const handleSpeak = () => {
    if (!supported) {
      setError('SpeechSynthesis is not supported in this browser.');
      return;
    }
    const cleaned = text.trim();
    if (!cleaned) return;
    setError(null);
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(cleaned);
    utterance.rate = rate;
    utterance.pitch = pitch;
    const chosen = voices.find((v) => v.voiceURI === selectedVoiceUri);
    if (chosen) utterance.voice = chosen;

    utterance.onstart = () => {
      setSpeaking(true);
      setPaused(false);
    };
    utterance.onend = () => {
      setSpeaking(false);
      setPaused(false);
    };
    utterance.onerror = () => {
      setSpeaking(false);
      setPaused(false);
    };

    window.speechSynthesis.speak(utterance);
    setSpeaking(true);
    setPaused(false);
  };

  const handlePauseResume = () => {
    if (!supported) return;
    if (paused) {
      window.speechSynthesis.resume();
      setPaused(false);
    } else if (speaking) {
      window.speechSynthesis.pause();
      setPaused(true);
    }
  };

  const handleStop = () => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
    setPaused(false);
  };

  const handleCopy = async () => {
    if (!text.trim()) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    if (!text.trim()) return;
    downloadTextFile('speech-script.txt', text);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl bg-[#0A1633] text-white p-3.5">
          <p className="text-xs text-white/75 font-semibold">Word Count</p>
          <p data-testid="tts-words" className="mt-1 text-2xl font-extrabold text-[#E5C158] tabular-nums">
            {stats.words}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Est. Duration</p>
          <p data-testid="tts-duration" className="mt-1 text-2xl font-extrabold text-[#7C3AED] tabular-nums">
            {formatDuration(stats.estSeconds)}
          </p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Available Voices</p>
          <p className="mt-1 text-2xl font-extrabold text-[#0A1633] tabular-nums">{voices.length}</p>
        </div>
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <p className="text-xs text-[#0A1633]/65 font-semibold">Playback State</p>
          <p data-testid="tts-state" className="mt-1 text-lg font-extrabold text-[#16A34A]">
            {speaking ? (paused ? 'Paused' : 'Speaking') : 'Ready'}
          </p>
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-semibold text-red-900">
          {error}
        </div>
      )}

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label htmlFor="media26-tts-text" className="text-sm font-bold text-[#0A1633]">
            Text to Read Aloud
          </label>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setText(SAMPLE_SCRIPT)}
              className="text-xs font-bold text-[#7C3AED] hover:underline cursor-pointer"
            >
              Load Sample
            </button>
            <button
              type="button"
              onClick={() => {
                handleStop();
                setText('');
              }}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#0A1633]/65 hover:text-red-600 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          </div>
        </div>
        <textarea
          id="media26-tts-text"
          rows={6}
          aria-label="Speech Script Text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type or paste any text to read aloud using SpeechSynthesis..."
          className="w-full p-4 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] focus:bg-white text-sm text-[#0A1633] leading-relaxed"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <label className="block space-y-1.5 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <span className="text-xs font-bold text-[#0A1633]">System Voice (getVoices)</span>
          <select
            aria-label="Speech Voice"
            value={selectedVoiceUri}
            onChange={(e) => setSelectedVoiceUri(e.target.value)}
            className="w-full h-9 px-2.5 rounded-lg border border-[#0A1633]/15 bg-white text-xs font-semibold text-[#0A1633]"
          >
            {voices.length > 0 ? (
              voices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang})
                </option>
              ))
            ) : (
              <option value="">Browser Default Voice</option>
            )}
          </select>
        </label>

        <label className="block space-y-1.5 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <div className="flex justify-between text-xs font-bold text-[#0A1633]">
            <span>Rate (0.5 – 2.0)</span>
            <span className="font-mono text-[#7C3AED]">{rate.toFixed(2)}x</span>
          </div>
          <input
            type="range"
            aria-label="Speech Rate"
            min={0.5}
            max={2}
            step={0.1}
            value={rate}
            onChange={(e) => setRate(Number(e.target.value))}
            className="w-full accent-[#7C3AED]"
          />
        </label>

        <label className="block space-y-1.5 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-3.5">
          <div className="flex justify-between text-xs font-bold text-[#0A1633]">
            <span>Pitch (0 – 2.0)</span>
            <span className="font-mono text-[#7C3AED]">{pitch.toFixed(1)}</span>
          </div>
          <input
            type="range"
            aria-label="Speech Pitch"
            min={0}
            max={2}
            step={0.1}
            value={pitch}
            onChange={(e) => setPitch(Number(e.target.value))}
            className="w-full accent-[#7C3AED]"
          />
        </label>
      </div>

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={handleSpeak}
          disabled={!text.trim()}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-45 text-white text-xs font-bold cursor-pointer"
        >
          <Volume2 className="w-4 h-4" />
          <span>Speak</span>
        </button>
        <button
          type="button"
          onClick={handlePauseResume}
          disabled={!speaking}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-[#E5C158] text-xs font-bold cursor-pointer"
        >
          {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
          <span>{paused ? 'Resume' : 'Pause'}</span>
        </button>
        <button
          type="button"
          onClick={handleStop}
          disabled={!speaking}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#0A1633]/20 bg-white hover:bg-[#FAF8F3] disabled:opacity-45 text-[#0A1633] text-xs font-bold cursor-pointer"
        >
          <Square className="w-3.5 h-3.5" />
          <span>Stop</span>
        </button>
        <button
          type="button"
          onClick={() => void handleCopy()}
          disabled={!text.trim()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] disabled:opacity-45 text-[#E5C158] text-xs font-bold cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Text Copied' : 'Copy Text'}</span>
        </button>
        <button
          type="button"
          onClick={handleDownload}
          disabled={!text.trim()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#0A1633]/20 bg-white hover:bg-[#FAF8F3] disabled:opacity-45 text-[#0A1633] text-xs font-bold cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Download .txt</span>
        </button>
      </div>
    </div>
  );
};

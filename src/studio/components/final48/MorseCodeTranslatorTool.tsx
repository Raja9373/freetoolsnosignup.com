import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeftRight, Check, Copy, Download, Radio, Square, Volume2 } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './final48Export';

type Direction = 'textToMorse' | 'morseToText';

const TEXT_TO_MORSE: Record<string, string> = {
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.',
  G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..',
  M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.',
  S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-',
  Y: '-.--', Z: '--..',
  '0': '-----', '1': '.----', '2': '..---', '3': '...--', '4': '....-',
  '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.',
  '.': '.-.-.-', ',': '--..--', '?': '..--..', "'": '.----.', '!': '-.-.--',
  '/': '-..-.', '(': '-.--.', ')': '-.--.-', '&': '.-...', ':': '---...',
  ';': '-.-.-.', '=': '-...-', '+': '.-.-.', '-': '-....-', '_': '..--.-',
  '"': '.-..-.', '$': '...-..-', '@': '.--.-.',
};

const MORSE_TO_TEXT: Record<string, string> = Object.fromEntries(
  Object.entries(TEXT_TO_MORSE).map(([char, code]) => [code, char]),
);

function encodeToMorse(text: string): string {
  return text
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) =>
      word
        .toUpperCase()
        .split('')
        .map((ch) => TEXT_TO_MORSE[ch] ?? '')
        .filter(Boolean)
        .join(' '),
    )
    .filter(Boolean)
    .join(' / ');
}

function decodeFromMorse(morse: string): string {
  const normalized = morse
    .trim()
    .replace(/[•·]/g, '.')
    .replace(/[—–−]/g, '-');
  if (!normalized) return '';
  return normalized
    .split(/\s*\/\s*|\s{3,}/)
    .map((word) =>
      word
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((token) => MORSE_TO_TEXT[token] ?? '?')
        .join(''),
    )
    .join(' ');
}

export const MorseCodeTranslatorTool: React.FC = () => {
  const [direction, setDirection] = useState<Direction>('textToMorse');
  const [input, setInput] = useState<string>('SOS');
  const [frequency, setFrequency] = useState<number>(650);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [audioError, setAudioError] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  const audioCtxRef = useRef<AudioContext | null>(null);

  const stopSound = useCallback(() => {
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setIsPlaying(false);
  }, []);

  useEffect(() => {
    return () => {
      stopSound();
    };
  }, [stopSound]);

  const output = useMemo(() => {
    return direction === 'textToMorse' ? encodeToMorse(input) : decodeFromMorse(input);
  }, [direction, input]);

  const morseForAudio = direction === 'textToMorse' ? output : input;

  const playMorseAudio = () => {
    setAudioError('');
    stopSound();

    const cleanMorse = morseForAudio.replace(/[•·]/g, '.').replace(/[—–−]/g, '-').trim();
    if (!cleanMorse || !/[.-]/.test(cleanMorse)) return;

    const AudioCtx =
      typeof window !== 'undefined'
        ? window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
        : undefined;

    if (!AudioCtx) {
      setAudioError('Web Audio API is not supported in this browser.');
      return;
    }

    const ctx = new AudioCtx();
    audioCtxRef.current = ctx;
    setIsPlaying(true);

    // Dot = 100ms, Dash = 300ms, intra-symbol gap = 100ms, letter gap = 300ms, word gap = 700ms
    const dotSec = 0.1;
    const dashSec = 0.3;
    const symbolGap = 0.1;
    const letterGap = 0.3;
    const wordGap = 0.7;

    let t = ctx.currentTime + 0.04;
    let lastOsc: OscillatorNode | null = null;

    const tokens = cleanMorse.split(/(\s+|\s*\/\s*)/);
    for (const token of tokens) {
      if (!token) continue;
      if (token.includes('/')) {
        t += wordGap;
        continue;
      }
      if (/^\s+$/.test(token)) {
        t += letterGap;
        continue;
      }
      for (let i = 0; i < token.length; i += 1) {
        const ch = token[i];
        if (ch !== '.' && ch !== '-') continue;
        const dur = ch === '.' ? dotSec : dashSec;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(frequency, t);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.28, t + 0.008);
        gain.gain.setValueAtTime(0.28, t + dur - 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + dur);
        lastOsc = osc;
        t += dur + symbolGap;
      }
    }

    if (lastOsc) {
      lastOsc.onended = () => {
        if (audioCtxRef.current === ctx) {
          setIsPlaying(false);
          ctx.close().catch(() => {});
          audioCtxRef.current = null;
        }
      };
    } else {
      stopSound();
    }
  };

  const handleSwap = () => {
    stopSound();
    setDirection((prev) => (prev === 'textToMorse' ? 'morseToText' : 'textToMorse'));
    setInput(output || '');
    setCopied(false);
  };

  const handleCopy = async () => {
    if (!output) return;
    if (await copyTextToClipboard(output)) setCopied(true);
  };

  const handleDownload = () => {
    if (!output) return;
    const content = [
      `Mode: ${direction === 'textToMorse' ? 'Text to Morse Code' : 'Morse Code to Text'}`,
      `Input: ${input}`,
      `Output: ${output}`,
    ].join('\n');
    downloadTextFile('morse-code-translation.txt', content);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Radio className="w-5 h-5 text-indigo-600" />
            Morse Code Translator & Web Audio Player
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Translate Text to Morse Code and Morse Code back to Text in real time, with Web Audio tone playback (dot = 100ms, dash = 300ms).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
            <button
              type="button"
              onClick={() => {
                setDirection('textToMorse');
                setCopied(false);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                direction === 'textToMorse'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-700 hover:bg-slate-200/70'
              }`}
            >
              Text &rarr; Morse
            </button>
            <button
              type="button"
              onClick={() => {
                setDirection('morseToText');
                setCopied(false);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                direction === 'morseToText'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-700 hover:bg-slate-200/70'
              }`}
            >
              Morse &rarr; Text
            </button>
          </div>

          <button
            type="button"
            onClick={handleSwap}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            Swap
          </button>

          <div className="inline-flex items-center gap-2 ml-auto">
            <label htmlFor="morse-freq" className="text-xs font-semibold text-slate-600">
              Tone ({frequency} Hz):
            </label>
            <input
              id="morse-freq"
              type="range"
              min={400}
              max={900}
              step={25}
              value={frequency}
              onChange={(e) => setFrequency(Number(e.target.value))}
              className="w-24 accent-indigo-600"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <label htmlFor="morse-in" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              {direction === 'textToMorse' ? 'Plain Text Input' : 'Morse Code Input (. - and / for spaces)'}
            </label>
            <textarea
              id="morse-in"
              rows={5}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 p-3 text-sm text-slate-900 font-mono focus:border-indigo-500 focus:outline-none"
              placeholder={direction === 'textToMorse' ? 'Type SOS or any message...' : 'Type ... --- ...'}
            />
          </div>
          <div>
            <label htmlFor="morse-out" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              {direction === 'textToMorse' ? 'Live Morse Code Output' : 'Live Decoded Text Output'}
            </label>
            <textarea
              id="morse-out"
              rows={5}
              readOnly
              value={output}
              data-testid="morse-output"
              className="w-full rounded-xl border border-indigo-200 bg-indigo-50/40 p-3 text-base text-slate-900 font-mono tracking-wider focus:outline-none"
            />
          </div>
        </div>

        {audioError && <p className="text-xs font-medium text-rose-600">{audioError}</p>}

        <div className="flex flex-wrap gap-2.5">
          {!isPlaying ? (
            <button
              type="button"
              onClick={playMorseAudio}
              disabled={!morseForAudio || !/[.-]/.test(morseForAudio)}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              <Volume2 className="w-4 h-4" />
              Play Morse Audio (100ms / 300ms)
            </button>
          ) : (
            <button
              type="button"
              onClick={stopSound}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700"
            >
              <Square className="w-4 h-4" />
              Stop Audio
            </button>
          )}

          <button
            type="button"
            onClick={handleCopy}
            disabled={!output}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied Output' : 'Copy Output'}
          </button>

          <button
            type="button"
            onClick={handleDownload}
            disabled={!output}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            Download .txt
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2.5">
            International Morse Code Reference (A–Z, 0–9)
          </h3>
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-9 gap-1.5 text-xs font-mono">
            {Object.entries(TEXT_TO_MORSE)
              .slice(0, 36)
              .map(([ch, code]) => (
                <div
                  key={ch}
                  className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-2 py-1"
                >
                  <span className="font-bold text-slate-900">{ch}</span>
                  <span className="text-indigo-700">{code}</span>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};

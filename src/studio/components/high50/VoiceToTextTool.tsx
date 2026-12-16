import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, Check, Copy, Download, Mic, MicOff, Trash2 } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './high50Export';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export const VoiceToTextTool: React.FC = () => {
  const [lang, setLang] = useState<'en-US' | 'en-IN' | 'hi-IN'>('en-US');
  const [transcript, setTranscript] = useState<string>(
    'Click Start Dictation to speak into your microphone, or type/paste notes directly in this editor.',
  );
  const [interim, setInterim] = useState<string>('');
  const [listening, setListening] = useState<boolean>(false);
  const [micError, setMicError] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const hasSpeechSupport = typeof window !== 'undefined' && Boolean(getSpeechCtor());

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors if already ended
      }
      recognitionRef.current = null;
    }
    setInterim('');
    setListening(false);
  };

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Ignore unmount stop error
        }
      }
    };
  }, []);

  const startListening = () => {
    setMicError('');
    setCopied(false);
    const Ctor = getSpeechCtor();
    if (!Ctor) {
      setMicError(
        'Mic not supported in this browser (Web Speech API SpeechRecognition unavailable). Use the paste/edit fallback box below.',
      );
      return;
    }

    try {
      const rec = new Ctor();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = lang;

      rec.onresult = (event) => {
        let finalChunk = '';
        let interimChunk = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const res = event.results[i];
          const text = res[0]?.transcript || '';
          if (res.isFinal) {
            finalChunk += text;
          } else {
            interimChunk += text;
          }
        }
        if (finalChunk.trim()) {
          setTranscript((prev) => {
            const cleanPrev = prev.startsWith('Click Start Dictation to speak') ? '' : prev;
            return cleanPrev ? `${cleanPrev.trimEnd()} ${finalChunk.trim()}` : finalChunk.trim();
          });
        }
        setInterim(interimChunk.trim());
      };

      rec.onerror = (event) => {
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setMicError(
            'Microphone permission denied. Enable mic access in browser settings or use the text editor fallback below.',
          );
        } else if (event.error !== 'aborted') {
          setMicError(`Speech recognition notice: ${event.error}. Use the text fallback anytime.`);
        }
        setListening(false);
      };

      rec.onend = () => {
        setInterim('');
        setListening(false);
        recognitionRef.current = null;
      };

      recognitionRef.current = rec;
      rec.start();
      setListening(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to start speech recognition';
      setMicError(`Mic not supported or failed to start (${msg}). Use the text editor fallback below.`);
      setListening(false);
    }
  };

  const fullText = interim ? `${transcript} ${interim}`.trim() : transcript;

  const stats = useMemo(() => {
    const words = fullText.trim() ? fullText.trim().split(/\s+/).length : 0;
    return { words, chars: fullText.length };
  }, [fullText]);

  const handleCopy = async () => {
    if (!fullText.trim()) return;
    if (await copyTextToClipboard(fullText)) setCopied(true);
  };

  const handleDownload = () => {
    if (!fullText.trim()) return;
    downloadTextFile('voice-transcript.txt', fullText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Mic className="w-5 h-5 text-indigo-600" />
            Voice to Text Dictation (Web Speech API + Text Fallback)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Transcribe live speech in English or Hindi using your browser’s Web Speech API, or edit and format pasted notes in the transcript area.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!listening ? (
            <button
              type="button"
              onClick={startListening}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Mic className="w-4 h-4" />
              Start Mic Dictation
            </button>
          ) : (
            <button
              type="button"
              onClick={stopListening}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700"
            >
              <MicOff className="w-4 h-4" />
              Stop Listening
            </button>
          )}

          <div className="inline-flex items-center gap-2">
            <label htmlFor="vtt-lang" className="text-xs font-semibold text-slate-700">
              Language:
            </label>
            <select
              id="vtt-lang"
              value={lang}
              disabled={listening}
              onChange={(e) => setLang(e.target.value as 'en-US' | 'en-IN' | 'hi-IN')}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none disabled:opacity-60"
            >
              <option value="en-US">English (US)</option>
              <option value="en-IN">English (India)</option>
              <option value="hi-IN">Hindi (हिन्दी - India)</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => {
              setTranscript('');
              setInterim('');
              setCopied(false);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 ml-auto"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear
          </button>
        </div>

        {(!hasSpeechSupport || micError) && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              {micError ||
                'Mic not supported in this browser environment (Web Speech API unavailable). You can still paste, dictate via OS keyboard, or edit text cleanly in the fallback editor below.'}
            </span>
          </div>
        )}

        <div>
          <div className="flex items-center justify-between mb-1">
            <label htmlFor="vtt-out" className="text-xs font-semibold uppercase text-slate-600">
              Live Transcript / Paste Fallback ({stats.words} words &middot; {stats.chars} chars)
            </label>
            {listening && (
              <span className="text-xs font-bold text-rose-600">Listening live...</span>
            )}
          </div>
          <textarea
            id="vtt-out"
            rows={8}
            value={fullText}
            onChange={(e) => {
              setTranscript(e.target.value);
              setInterim('');
              setCopied(false);
            }}
            data-testid="vtt-transcript"
            className="w-full rounded-xl border border-slate-300 p-3.5 text-sm text-slate-900 leading-relaxed focus:border-indigo-500 focus:outline-none"
            placeholder="Your spoken words or pasted transcript will appear here..."
          />
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            disabled={!fullText.trim()}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied Transcript' : 'Copy Transcript'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            disabled={!fullText.trim()}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            Download .txt
          </button>
        </div>
      </div>
    </div>
  );
};

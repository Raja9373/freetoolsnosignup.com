import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Loader2,
  Mic,
  RotateCcw,
  Square,
} from 'lucide-react';
import {
  encodeRecordingToMp3Real,
  formatAudioBytes,
  formatAudioTime,
  triggerAudioDownload,
} from '../../engines/audioBatch4Engine';

export const VoiceRecorderTool: React.FC = () => {
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const [isRecording, setIsRecording] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [levels, setLevels] = useState<number[]>(Array(32).fill(0.12));
  const [encoding, setEncoding] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [mp3Result, setMp3Result] = useState<{ blob: Blob; filename: string; totalBytes: number } | null>(null);
  const [mp3Url, setMp3Url] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      audioCtxRef.current?.close().catch(() => {});
      if (mp3Url) URL.revokeObjectURL(mp3Url);
    };
  }, [mp3Url]);

  const stopMeter = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    audioCtxRef.current?.close().catch(() => {});
    audioCtxRef.current = null;
  };

  const startRecording = async () => {
    setError(null);
    setMp3Result(null);
    if (mp3Url) {
      URL.revokeObjectURL(mp3Url);
      setMp3Url(null);
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Microphone recording is not supported in this browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/ogg;codecs=opus')
          ? 'audio/ogg;codecs=opus'
          : '';

      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stopMeter();
        setIsRecording(false);
        const rawBlob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (rawBlob.size < 100) {
          setError('Recording was empty. Please speak into your microphone and try again.');
          return;
        }
        setEncoding(true);
        setProgress(15);
        try {
          const encoded = await encodeRecordingToMp3Real(rawBlob, 'voice-recording', (pct) => setProgress(pct));
          setMp3Result(encoded);
          setMp3Url(URL.createObjectURL(encoded.blob));
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Failed to convert recording to MP3.');
        } finally {
          setEncoding(false);
        }
      };

      // Live microphone visualizer
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);
      const freqData = new Uint8Array(analyser.frequencyBinCount);

      const tickMeter = () => {
        analyser.getByteFrequencyData(freqData);
        setLevels(Array.from(freqData.slice(0, 32), (v) => Math.max(0.1, v / 255)));
        rafRef.current = requestAnimationFrame(tickMeter);
      };
      tickMeter();

      recorder.start(250);
      setIsRecording(true);
      setElapsedSec(0);
      const startedAt = Date.now();
      timerRef.current = window.setInterval(() => {
        setElapsedSec((Date.now() - startedAt) / 1000);
      }, 100);
    } catch {
      setError('Microphone permission was denied or no microphone was detected.');
      stopMeter();
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-6">
        <div className="mx-auto max-w-lg rounded-2xl bg-[#0A1633] p-6">
          <div className="flex h-20 items-end justify-center gap-1">
            {levels.map((lv, idx) => (
              <div
                key={idx}
                className={`w-2 rounded-full transition-all duration-75 ${
                  isRecording ? 'bg-[#C9A227]' : 'bg-slate-600'
                }`}
                style={{ height: `${Math.round(lv * 100)}%` }}
              />
            ))}
          </div>
          <p className="mt-4 text-2xl font-extrabold tracking-tight text-white tabular-nums">
            {formatAudioTime(elapsedSec)}
          </p>
          <p className="mt-1 text-xs font-medium text-slate-300">
            {isRecording ? 'Recording live microphone audio...' : 'Click Start Recording to capture voice locally'}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          {!isRecording ? (
            <button
              type="button"
              disabled={encoding}
              onClick={startRecording}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0A1633] px-6 py-3 text-sm font-bold text-white hover:bg-[#142652] disabled:opacity-50"
            >
              <Mic className="h-4 w-4 text-[#C9A227]" />
              Start Recording
            </button>
          ) : (
            <button
              type="button"
              onClick={stopRecording}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-6 py-3 text-sm font-bold text-white hover:bg-rose-700"
            >
              <Square className="h-4 w-4 fill-current" />
              Stop & Convert to MP3
            </button>
          )}

          {mp3Result && !isRecording && (
            <button
              type="button"
              onClick={() => {
                setMp3Result(null);
                setElapsedSec(0);
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-[#0A1633] hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" />
              Record Again
            </button>
          )}
        </div>

        {encoding && (
          <div className="mx-auto max-w-md space-y-2">
            <div className="flex items-center justify-center gap-2 text-xs font-semibold text-slate-600 tabular-nums">
              <Loader2 className="h-4 w-4 animate-spin text-[#7C3AED]" />
              Encoding voice recording to MP3 ({progress}%)...
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
              <div className="h-full rounded-full bg-[#7C3AED] transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}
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
                <h4 className="text-base font-bold text-[#0A1633]">Voice Recording MP3 Ready</h4>
                <p className="text-sm text-slate-700 tabular-nums">
                  {mp3Result.filename} &middot; {formatAudioBytes(mp3Result.totalBytes)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => triggerAudioDownload(mp3Result.blob, mp3Result.filename)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#C9A227] px-5 py-2.5 text-sm font-bold text-[#0A1633] hover:bg-[#b8921f]"
            >
              <Download className="h-4 w-4" />
              Download MP3
            </button>
          </div>
          <audio src={mp3Url} controls className="w-full" />
        </div>
      )}
    </div>
  );
};

import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, Mic, Pause, Play, Square, Trash2 } from 'lucide-react';
import {
  downloadBlobFile,
  formatBytes,
  formatDuration,
  pickSupportedAudioMime,
} from './media26Export';

export const VoiceRecorderTool: React.FC = () => {
  const [status, setStatus] = useState<'idle' | 'recording' | 'paused' | 'stopped'>('idle');
  const [elapsedSec, setElapsedSec] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const startedAtRef = useRef<number>(0);
  const accumulatedMsRef = useRef<number>(0);

  const stopMeterLoop = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  const cleanupStreams = () => {
    stopMeterLoop();
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => undefined);
      audioCtxRef.current = null;
    }
    analyserRef.current = null;
  };

  useEffect(() => {
    return () => {
      cleanupStreams();
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const startMeterLoop = () => {
    const analyser = analyserRef.current;
    const canvas = canvasRef.current;
    if (!analyser || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dataArray = new Uint8Array(analyser.fftSize);

    const draw = () => {
      analyser.getByteTimeDomainData(dataArray);
      ctx.fillStyle = '#0A1633';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.lineWidth = 2;
      ctx.strokeStyle = '#E5C158';
      ctx.beginPath();

      const sliceW = canvas.width / dataArray.length;
      let x = 0;
      for (let i = 0; i < dataArray.length; i += 1) {
        const v = dataArray[i] / 128.0;
        const y = (v * canvas.height) / 2;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
        x += sliceW;
      }
      ctx.lineTo(canvas.width, canvas.height / 2);
      ctx.stroke();

      rafRef.current = requestAnimationFrame(draw);
    };

    rafRef.current = requestAnimationFrame(draw);
  };

  const handleStart = async () => {
    setError(null);
    setCopied(false);

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setError('Microphone recording is not supported in this browser or requires HTTPS.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const audioCtx = new AudioCtx();
      audioCtxRef.current = audioCtx;
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 1024;
      source.connect(analyser);
      analyserRef.current = analyser;

      const mimeType = pickSupportedAudioMime();
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      recorderRef.current = recorder;
      chunksRef.current = [];

      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
        setAudioUrl(null);
      }
      setAudioBlob(null);
      accumulatedMsRef.current = 0;
      startedAtRef.current = performance.now();
      setElapsedSec(0);

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
        if (recorder.state === 'recording') {
          const totalMs = accumulatedMsRef.current + (performance.now() - startedAtRef.current);
          setElapsedSec(totalMs / 1000);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mimeType || 'audio/webm' });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        setStatus('stopped');
        cleanupStreams();
      };

      recorder.start(250);
      setStatus('recording');
      startMeterLoop();
    } catch (err) {
      cleanupStreams();
      const msg =
        err instanceof Error && (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError')
          ? 'Microphone permission was denied. Allow microphone access in your browser settings and try again.'
          : err instanceof Error
            ? `Unable to start recording: ${err.message}`
            : 'Unable to access microphone.';
      setError(msg);
      setStatus('idle');
    }
  };

  const handlePause = () => {
    const rec = recorderRef.current;
    if (!rec || rec.state !== 'recording') return;
    accumulatedMsRef.current += performance.now() - startedAtRef.current;
    setElapsedSec(accumulatedMsRef.current / 1000);
    rec.pause();
    stopMeterLoop();
    setStatus('paused');
  };

  const handleResume = () => {
    const rec = recorderRef.current;
    if (!rec || rec.state !== 'paused') return;
    startedAtRef.current = performance.now();
    rec.resume();
    setStatus('recording');
    startMeterLoop();
  };

  const handleStop = () => {
    const rec = recorderRef.current;
    if (!rec || rec.state === 'inactive') return;
    if (rec.state === 'recording') {
      accumulatedMsRef.current += performance.now() - startedAtRef.current;
      setElapsedSec(accumulatedMsRef.current / 1000);
    }
    rec.stop();
  };

  const handleClear = () => {
    cleanupStreams();
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioUrl(null);
    setAudioBlob(null);
    setElapsedSec(0);
    accumulatedMsRef.current = 0;
    setStatus('idle');
    setError(null);
    setCopied(false);
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#0A1633';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    }
  };

  const handleCopyInfo = async () => {
    if (!audioBlob) return;
    const summary = `Voice Recording (${formatDuration(elapsedSec)}) — ${formatBytes(audioBlob.size)} (${audioBlob.type || 'audio/webm'})`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="rounded-2xl bg-[#0A1633] text-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-white/70">
            Status:{' '}
            <strong data-testid="vr-status" className="text-[#E5C158]">
              {status.toUpperCase()}
            </strong>
          </span>
          <span data-testid="vr-elapsed" className="font-mono text-2xl font-extrabold text-[#E5C158] tabular-nums">
            {formatDuration(elapsedSec)}
          </span>
        </div>

        <canvas
          ref={canvasRef}
          width={680}
          height={90}
          data-testid="vr-meter"
          className="w-full h-[90px] rounded-xl border border-white/10 bg-[#0A1633]"
        />
      </div>

      {error && (
        <div
          role="alert"
          data-testid="vr-error"
          className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-semibold text-red-900"
        >
          {error}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-center gap-3">
        {(status === 'idle' || status === 'stopped') && (
          <button
            type="button"
            onClick={() => void handleStart()}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-sm font-bold cursor-pointer"
          >
            <Mic className="w-4 h-4" />
            <span>Start Recording</span>
          </button>
        )}

        {status === 'recording' && (
          <button
            type="button"
            onClick={handlePause}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0A1633] text-[#E5C158] text-sm font-bold cursor-pointer"
          >
            <Pause className="w-4 h-4" />
            <span>Pause</span>
          </button>
        )}

        {status === 'paused' && (
          <button
            type="button"
            onClick={handleResume}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#7C3AED] text-white text-sm font-bold cursor-pointer"
          >
            <Play className="w-4 h-4" />
            <span>Resume</span>
          </button>
        )}

        {(status === 'recording' || status === 'paused') && (
          <button
            type="button"
            onClick={handleStop}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold cursor-pointer"
          >
            <Square className="w-4 h-4" />
            <span>Stop</span>
          </button>
        )}

        {(audioBlob || status !== 'idle') && (
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3] text-xs font-bold text-[#0A1633] hover:text-red-600 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear</span>
          </button>
        )}
      </div>

      {audioUrl && audioBlob && (
        <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-bold text-[#0A1633]">
            <span>Recorded Audio Playback</span>
            <span className="font-mono text-[#7C3AED]">{formatBytes(audioBlob.size)}</span>
          </div>
          <audio controls src={audioUrl} data-testid="vr-playback" className="w-full" />
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => downloadBlobFile('voice-recording.webm', audioBlob)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download .webm</span>
            </button>
            <button
              type="button"
              onClick={() => void handleCopyInfo()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] text-[#E5C158] text-xs font-bold cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copied Info' : 'Copy Recording Info'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState, useEffect, useRef } from 'react';
import { Play, RotateCcw, Copy, Check, Download } from 'lucide-react';

const SAMPLE_TEXTS = [
  "The quick brown fox jumps over the lazy dog. Practice makes perfect when learning how to type faster and more accurately every single day.",
  "Technology continues to evolve rapidly, transforming how we work, communicate, and solve complex challenges in the digital age.",
  "Web development requires attention to detail, clean code structure, robust performance, and absolute dedication to user experience."
];

export const TypingSpeedTestTool: React.FC = () => {
  const [textIndex, setTextIndex] = useState(0);
  const targetText = SAMPLE_TEXTS[textIndex];
  const [input, setInput] = useState('');
  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<any>(null);

  useEffect(() => {
    if (startTime && !isFinished) {
      timerRef.current = setInterval(() => {
        setElapsed((Date.now() - startTime) / 1000);
      }, 100);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [startTime, isFinished]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    if (!startTime) {
      setStartTime(Date.now());
    }
    setInput(val);
    if (val === targetText) {
      setIsFinished(true);
    }
  };

  const handleReset = () => {
    setInput('');
    setStartTime(null);
    setElapsed(0);
    setIsFinished(false);
    setTextIndex((prev) => (prev + 1) % SAMPLE_TEXTS.length);
  };

  const wordsTyped = input.trim() ? input.trim().split(/\s+/).length : 0;
  const minutes = Math.max(0.001, elapsed / 60);
  const wpm = Math.round(wordsTyped / minutes);
  const accuracy = Math.min(
    100,
    Math.max(
      0,
      Math.round(
        (input.split('').filter((c, i) => c === targetText[i]).length / Math.max(1, input.length)) * 100
      )
    )
  );

  const handleCopy = () => {
    navigator.clipboard.writeText(`Typing Test Result: ${wpm} WPM | Accuracy: ${accuracy}% | Time: ${elapsed.toFixed(1)}s`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([
      `TYPING SPEED TEST REPORT\n========================\nWPM: ${wpm}\nAccuracy: ${accuracy}%\nTime Elapsed: ${elapsed.toFixed(1)}s\nWords Typed: ${wordsTyped}\n`
    ], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'typing-speed-report.txt';
    a.click();
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#0A1633]">Typing Speed Test (WPM)</h2>
          <p className="text-xs text-[#0A1633]/70 mt-1">
            Test and improve your typing speed in words per minute (WPM) with real-time accuracy tracking.
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="flex items-center gap-2 px-4 py-2 rounded-xl border border-[#0A1633]/20 font-bold text-xs text-[#0A1633] hover:bg-[#FAF8F3] cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" /> New Text
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10 text-center">
          <span className="text-xs font-semibold uppercase text-[#0A1633]/60">Speed</span>
          <p className="text-2xl sm:text-3xl font-extrabold text-[#0A1633]">{wpm} WPM</p>
        </div>
        <div className="p-4 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10 text-center">
          <span className="text-xs font-semibold uppercase text-[#0A1633]/60">Accuracy</span>
          <p className="text-2xl sm:text-3xl font-extrabold text-emerald-600">{accuracy}%</p>
        </div>
        <div className="p-4 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10 text-center">
          <span className="text-xs font-semibold uppercase text-[#0A1633]/60">Time</span>
          <p className="text-2xl sm:text-3xl font-extrabold text-[#7C3AED]">{elapsed.toFixed(1)}s</p>
        </div>
      </div>

      <div className="p-4 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/15 font-mono text-sm leading-relaxed text-[#0A1633]/80 select-none">
        {targetText.split('').map((char, idx) => {
          let color = 'text-[#0A1633]/50';
          if (idx < input.length) {
            color = input[idx] === char ? 'text-emerald-700 bg-emerald-100 font-bold' : 'text-red-700 bg-red-100 font-bold';
          }
          return (
            <span key={idx} className={color}>
              {char}
            </span>
          );
        })}
      </div>

      <textarea
        rows={4}
        value={input}
        onChange={handleChange}
        disabled={isFinished}
        placeholder="Start typing the text above here..."
        className="w-full p-4 rounded-xl border border-[#0A1633]/20 font-mono text-sm focus:outline-none focus:border-[#C9A227] disabled:bg-[#FAF8F3]"
      />

      {isFinished && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-extrabold text-emerald-800 text-sm">Test Completed Successfully!</p>
            <p className="text-xs text-emerald-700 mt-0.5">Your final score is {wpm} WPM with {accuracy}% accuracy.</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0A1633] text-white font-bold text-xs cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />} {copied ? 'Copied' : 'Copy'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#C9A227] text-[#0A1633] font-bold text-xs cursor-pointer"
            >
              <Download className="w-4 h-4" /> Download Report
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Disc, Download, RotateCw } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile, getCryptoRandomInt } from './fun37Export';

const WHEEL_COLORS = [
  '#0A1633',
  '#1D4ED8',
  '#C9A227',
  '#16A34A',
  '#7C3AED',
  '#DC2626',
  '#0891B2',
  '#EA580C',
  '#4F46E5',
  '#0D9488',
  '#B91C1C',
  '#4338CA',
];

const DEFAULT_OPTIONS = ['Pizza', 'Sushi', 'Tacos', 'Pasta', 'Burgers', 'Salad'].join('\n');

interface SpinHistoryItem {
  spinNum: number;
  winner: string;
  time: string;
}

export const SpinWheelTool: React.FC = () => {
  const [optionsText, setOptionsText] = useState<string>(DEFAULT_OPTIONS);
  const [winner, setWinner] = useState<string | null>(null);
  const [history, setHistory] = useState<SpinHistoryItem[]>([]);
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rotationRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);

  const options = useMemo(
    () =>
      optionsText
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 12),
    [optionsText],
  );

  const drawWheel = useCallback(
    (angleRad: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2 + 8;
      const radius = Math.min(w, h) / 2 - 28;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#FAF8F3';
      ctx.fillRect(0, 0, w, h);

      const list = options.length >= 2 ? options : ['Option 1', 'Option 2'];
      const sliceAngle = (Math.PI * 2) / list.length;

      list.forEach((label, idx) => {
        const start = angleRad + idx * sliceAngle;
        const end = start + sliceAngle;

        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, radius, start, end);
        ctx.closePath();
        ctx.fillStyle = WHEEL_COLORS[idx % WHEEL_COLORS.length];
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Segment label
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(start + sliceAngle / 2);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 13px sans-serif';
        const shortLabel = label.length > 15 ? `${label.slice(0, 14)}…` : label;
        ctx.fillText(shortLabel, radius - 14, 5);
        ctx.restore();
      });

      // Center hub
      ctx.beginPath();
      ctx.arc(cx, cy, 22, 0, Math.PI * 2);
      ctx.fillStyle = '#0A1633';
      ctx.fill();
      ctx.strokeStyle = '#E5C158';
      ctx.lineWidth = 4;
      ctx.stroke();

      // Top pointer arrow (pointing down at -Math.PI/2)
      ctx.beginPath();
      ctx.moveTo(cx, cy - radius + 10);
      ctx.lineTo(cx - 12, cy - radius - 14);
      ctx.lineTo(cx + 12, cy - radius - 14);
      ctx.closePath();
      ctx.fillStyle = '#DC2626';
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.stroke();
    },
    [options],
  );

  useEffect(() => {
    drawWheel(rotationRef.current);
  }, [drawWheel]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const handleSpin = () => {
    if (options.length < 2 || isSpinning) return;
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    // Crypto-random winner chosen upfront
    const winnerIndex = getCryptoRandomInt(options.length);
    const chosenWinner = options[winnerIndex];
    const sliceAngle = (Math.PI * 2) / options.length;
    // Align center of winnerIndex under top pointer (-Math.PI / 2)
    const targetMod = -Math.PI / 2 - (winnerIndex + 0.5) * sliceAngle;
    const currentMod = rotationRef.current % (Math.PI * 2);
    let delta = targetMod - currentMod;
    while (delta < 0) delta += Math.PI * 2;
    const finalAngle = rotationRef.current + Math.PI * 6 + delta;

    const startAngle = rotationRef.current;
    const durationMs = 650;
    const startTime = performance.now();

    setIsSpinning(true);
    setCopied(false);

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / durationMs);
      // Cubic ease-out single short canvas glide
      const eased = 1 - Math.pow(1 - t, 3);
      const current = startAngle + (finalAngle - startAngle) * eased;
      rotationRef.current = current;
      drawWheel(current);

      if (t < 1) {
        rafRef.current = window.requestAnimationFrame(step);
      } else {
        rafRef.current = null;
        setIsSpinning(false);
        setWinner(chosenWinner);
        setHistory((prev) => [
          { spinNum: prev.length + 1, winner: chosenWinner, time: new Date().toLocaleTimeString() },
          ...prev,
        ]);
      }
    };

    rafRef.current = window.requestAnimationFrame(step);
  };

  const buildReport = () =>
    [
      'SPIN WHEEL RESULTS (Crypto Random)',
      `Options (${options.length}): ${options.join(', ')}`,
      `Latest Winner: ${winner ?? 'Not spun yet'}`,
      '',
      'SPIN HISTORY:',
      ...(history.length > 0
        ? history.map((h) => `Spin #${h.spinNum} (${h.time}): ${h.winner}`)
        : ['No spins yet.']),
    ].join('\n');

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(buildReport());
    setCopied(ok);
  };

  const handleDownloadTxt = () => {
    downloadTextFile('spin-wheel-results.txt', buildReport());
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1633] text-[#E5C158]">
              <Disc className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A1633]">Crypto Spin Wheel Picker</h2>
              <p className="text-xs text-slate-500">Enter 2–12 options • Canvas color wheel with unbiased crypto.getRandomValues winner</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0A1633] hover:bg-slate-100"
            >
              {copied ? <Check className="h-4 w-4 text-[#16A34A]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Results'}
            </button>
            <button
              type="button"
              onClick={handleDownloadTxt}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1633] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#132550]"
            >
              <Download className="h-4 w-4 text-[#E5C158]" />
              Download .TXT
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 items-start">
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="sw-options" className="text-xs font-semibold text-slate-700">
                Wheel Options (2–12 lines)
              </label>
              <span className="text-xs font-bold text-[#0A1633]">{options.length} / 12</span>
            </div>
            <textarea
              id="sw-options"
              rows={8}
              value={optionsText}
              onChange={(e) => setOptionsText(e.target.value)}
              placeholder="Enter 2 to 12 options, one per line..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0A1633]"
            />
            {options.length < 2 && (
              <p className="mt-2 text-xs font-semibold text-red-600">
                Enter at least 2 options (up to 12) to spin the wheel.
              </p>
            )}

            <button
              type="button"
              onClick={handleSpin}
              disabled={options.length < 2 || isSpinning}
              data-testid="wheel-spin-btn"
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0A1633] px-5 py-3 text-sm font-extrabold text-white hover:bg-[#132550] disabled:opacity-40"
            >
              <RotateCw className="h-4 w-4 text-[#E5C158]" />
              {isSpinning ? 'Spinning...' : 'Spin Wheel'}
            </button>

            {winner && (
              <div
                data-testid="wheel-winner"
                className="mt-4 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-center"
              >
                <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                  Selected Winner
                </p>
                <p className="mt-1 text-2xl font-extrabold text-[#0A1633]">{winner}</p>
              </div>
            )}
          </div>

          <div className="flex flex-col items-center">
            <canvas
              ref={canvasRef}
              width={400}
              height={400}
              className="w-full max-w-[400px] rounded-2xl border border-slate-200"
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-3 text-sm font-bold text-[#0A1633]">Spin History ({history.length})</h3>
        {history.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-200 bg-[#FAF8F3] p-4 text-center text-xs text-slate-500">
            Click &ldquo;Spin Wheel&rdquo; to pick a crypto-random winner.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="px-3 py-2 font-semibold">Spin #</th>
                  <th className="px-3 py-2 font-semibold">Winner</th>
                  <th className="px-3 py-2 text-right font-semibold">Time</th>
                </tr>
              </thead>
              <tbody>
                {history.map((h) => (
                  <tr key={h.spinNum} className="border-b border-slate-100">
                    <td className="px-3 py-2 font-bold text-[#0A1633]">#{h.spinNum}</td>
                    <td className="px-3 py-2 font-extrabold text-[#16A34A]">{h.winner}</td>
                    <td className="px-3 py-2 text-right font-mono text-slate-500">{h.time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

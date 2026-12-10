import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  Play,
  RotateCcw,
  Square,
  Upload,
  Volume2,
} from 'lucide-react';
import type { StudioTool } from '../toolsCatalog';
import type {
  InteractiveWidgetKind,
  ToolSpec,
  UniversalToolResult,
} from '../engines/engineTypes';

interface UniversalToolRunnerProps {
  tool: StudioTool;
  spec: ToolSpec;
}

// ---------- AUDIO TONE HELPER (ONLY ON USER CLICK) ----------
function playTone(freq: number, durationMs = 220, type: OscillatorType = 'sine') {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationMs / 1000);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + durationMs / 1000);
    setTimeout(() => ctx.close().catch(() => {}), durationMs + 100);
  } catch {
    // Ignore audio context block
  }
}

// ---------- INTERACTIVE WIDGETS (ZERO AUTO-TIMERS ON MOUNT) ----------
const InteractiveWidget: React.FC<{ kind: InteractiveWidgetKind }> = ({ kind }) => {
  // 1. SPIN WHEEL
  if (kind === 'spin-wheel') {
    const [rawItems, setRawItems] = useState('Pizza\nBurgers\nSushi\nTacos\nPasta\nSalad');
    const [winner, setWinner] = useState<string | null>(null);
    const [rotation, setRotation] = useState(0);
    const items = rawItems
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    const colors = ['#0A1633', '#C9A227', '#7C3AED', '#1D4ED8', '#059669', '#D97706'];

    const spin = () => {
      if (!items.length) return;
      const idx = Math.floor(Math.random() * items.length);
      const slice = 360 / items.length;
      const targetAngle = 360 * 4 + (360 - idx * slice - slice / 2);
      setRotation((prev) => prev + targetAngle);
      setWinner(items[idx]);
    };

    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div className="flex flex-col items-center">
            <div className="text-lg font-bold text-[#C9A227] mb-1">▼</div>
            <div
              className="w-56 h-56 rounded-full border-4 border-[#0A1633] shadow-lg flex items-center justify-center relative overflow-hidden transition-transform duration-700 ease-out"
              style={{
                transform: `rotate(${rotation}deg)`,
                background: items.length
                  ? `conic-gradient(${items
                      .map(
                        (_, i) =>
                          `${colors[i % colors.length]} ${(i * 100) / items.length}% ${((i + 1) * 100) / items.length}%`,
                      )
                      .join(', ')})`
                  : '#0A1633',
              }}
            >
              <div className="w-12 h-12 rounded-full bg-white border-4 border-[#0A1633] z-10" />
            </div>
            <button
              type="button"
              onClick={spin}
              className="mt-5 px-6 py-3 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-white font-bold text-sm cursor-pointer"
            >
              Spin the Wheel
            </button>
            {winner && (
              <div className="mt-4 px-5 py-3 rounded-xl bg-[#C9A227]/15 border border-[#C9A227]/40 text-center">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#9A7812]">Selected Result</span>
                <p className="text-xl font-extrabold text-[#0A1633]">{winner}</p>
              </div>
            )}
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#0A1633] mb-1.5">
              Wheel Options (one per line)
            </label>
            <textarea
              rows={7}
              value={rawItems}
              onChange={(e) => setRawItems(e.target.value)}
              className="w-full p-3 rounded-xl border border-[#0A1633]/20 text-sm focus:outline-none focus:border-[#C9A227]"
            />
          </div>
        </div>
      </div>
    );
  }

  // 2. BPM TAP TEMPO
  if (kind === 'bpm-tap') {
    const [taps, setTaps] = useState<number[]>([]);
    const handleTap = () => {
      const now = Date.now();
      playTone(880, 45, 'triangle');
      setTaps((prev) => {
        if (prev.length && now - prev[prev.length - 1] > 3000) return [now];
        return [...prev.slice(-11), now];
      });
    };
    let bpm = 0;
    if (taps.length >= 2) {
      const avgMs = (taps[taps.length - 1] - taps[0]) / (taps.length - 1);
      bpm = Math.round(60000 / Math.max(1, avgMs));
    }
    return (
      <div className="text-center space-y-5 py-4">
        <div className="text-5xl font-extrabold text-[#0A1633] tabular-nums">
          {bpm > 0 ? `${bpm} BPM` : '-- BPM'}
        </div>
        <p className="text-sm text-[#0A1633]/65">
          Tap rhythmically along with the beat ({taps.length} tap{taps.length === 1 ? '' : 's'})
        </p>
        <div className="flex justify-center gap-3">
          <button
            type="button"
            onClick={handleTap}
            className="px-10 py-5 rounded-2xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-extrabold text-lg shadow-md cursor-pointer active:scale-95 transition-transform"
          >
            TAP BEAT
          </button>
          <button
            type="button"
            onClick={() => setTaps([])}
            className="px-5 py-3 rounded-xl border border-[#0A1633]/20 text-sm font-semibold text-[#0A1633] cursor-pointer"
          >
            Reset
          </button>
        </div>
      </div>
    );
  }

  // 3. GUITAR TUNER
  if (kind === 'guitar-tuner') {
    const strings = [
      { note: 'E2', label: '6th (Low E)', freq: 82.41 },
      { note: 'A2', label: '5th (A)', freq: 110.0 },
      { note: 'D3', label: '4th (D)', freq: 146.83 },
      { note: 'G3', label: '3rd (G)', freq: 196.0 },
      { note: 'B3', label: '2nd (B)', freq: 246.94 },
      { note: 'E4', label: '1st (High E)', freq: 329.63 },
    ];
    const [active, setActive] = useState<string>('');
    return (
      <div className="space-y-4">
        <p className="text-sm text-[#0A1633]/70">
          Click any string below to hear its exact standard EADGBE reference tone (A4 = 440 Hz):
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {strings.map((s) => (
            <button
              key={s.note}
              type="button"
              onClick={() => {
                setActive(s.note);
                playTone(s.freq, 1200, 'triangle');
              }}
              className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                active === s.note
                  ? 'bg-[#0A1633] text-white border-[#C9A227]'
                  : 'bg-[#FAF8F3] border-[#0A1633]/15 hover:border-[#0A1633]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xl font-extrabold">{s.note}</span>
                <Volume2 className="w-4 h-4 text-[#C9A227]" />
              </div>
              <div className="text-xs opacity-75 mt-1">{s.label} · {s.freq} Hz</div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // 4. METRONOME (Starts ONLY on Start click)
  if (kind === 'metronome') {
    const [bpm, setBpm] = useState(100);
    const [running, setRunning] = useState(false);
    const [beat, setBeat] = useState(0);
    const timerRef = useRef<number | null>(null);

    useEffect(() => {
      if (!running) {
        if (timerRef.current) window.clearInterval(timerRef.current);
        return;
      }
      let count = 0;
      const tick = () => {
        const b = (count % 4) + 1;
        setBeat(b);
        playTone(b === 1 ? 1100 : 750, 50, 'square');
        count++;
      };
      tick();
      timerRef.current = window.setInterval(tick, Math.round(60000 / Math.max(30, bpm)));
      return () => {
        if (timerRef.current) window.clearInterval(timerRef.current);
      };
    }, [running, bpm]);

    return (
      <div className="text-center space-y-5 py-3">
        <div className="text-5xl font-extrabold text-[#0A1633] tabular-nums">{bpm} BPM</div>
        <div className="flex justify-center gap-3">
          {[1, 2, 3, 4].map((b) => (
            <div
              key={b}
              className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm border ${
                running && beat === b
                  ? 'bg-[#C9A227] text-[#0A1633] border-[#0A1633]'
                  : 'bg-[#FAF8F3] text-[#0A1633]/50 border-[#0A1633]/15'
              }`}
            >
              {b}
            </div>
          ))}
        </div>
        <div className="max-w-sm mx-auto">
          <input
            type="range"
            min={40}
            max={220}
            value={bpm}
            onChange={(e) => setBpm(Number(e.target.value))}
            className="w-full accent-[#0A1633]"
          />
        </div>
        <button
          type="button"
          onClick={() => setRunning((r) => !r)}
          className={`inline-flex items-center gap-2 px-7 py-3 rounded-xl font-bold text-sm cursor-pointer ${
            running ? 'bg-red-600 text-white' : 'bg-[#0A1633] text-white'
          }`}
        >
          {running ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          <span>{running ? 'Stop Metronome' : 'Start Metronome'}</span>
        </button>
      </div>
    );
  }

  // 5. PIANO ONLINE
  if (kind === 'piano') {
    const keys = [
      { note: 'C4', freq: 261.63 },
      { note: 'D4', freq: 293.66 },
      { note: 'E4', freq: 329.63 },
      { note: 'F4', freq: 349.23 },
      { note: 'G4', freq: 392.0 },
      { note: 'A4', freq: 440.0 },
      { note: 'B4', freq: 493.88 },
      { note: 'C5', freq: 523.25 },
      { note: 'D5', freq: 587.33 },
      { note: 'E5', freq: 659.25 },
    ];
    const [lastNote, setLastNote] = useState('Click any key to play');
    return (
      <div className="space-y-4">
        <div className="text-sm font-semibold text-[#0A1633]">Last Played: <span className="text-[#7C3AED]">{lastNote}</span></div>
        <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
          {keys.map((k) => (
            <button
              key={k.note}
              type="button"
              onClick={() => {
                setLastNote(`${k.note} (${k.freq} Hz)`);
                playTone(k.freq, 420, 'triangle');
              }}
              className="h-36 rounded-b-xl border-2 border-[#0A1633]/25 bg-white hover:bg-[#FAF8F3] active:bg-[#C9A227]/30 flex flex-col justify-end items-center pb-3 font-bold text-xs text-[#0A1633] shadow-xs cursor-pointer"
            >
              {k.note}
            </button>
          ))}
        </div>
      </div>
    );
  }

  // 6. TIC TAC TOE
  if (kind === 'tic-tac-toe') {
    const [board, setBoard] = useState<(string | null)[]>(Array(9).fill(null));
    const [turn, setTurn] = useState<'X' | 'O'>('X');
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6],
    ];
    const winner = lines.reduce<string | null>((acc, [a, b, c]) => {
      if (acc) return acc;
      return board[a] && board[a] === board[b] && board[a] === board[c] ? board[a] : null;
    }, null);
    const isDraw = !winner && board.every(Boolean);

    const playCell = (i: number) => {
      if (board[i] || winner) return;
      const next = [...board];
      next[i] = turn;
      setBoard(next);
      setTurn(turn === 'X' ? 'O' : 'X');
    };

    return (
      <div className="flex flex-col items-center space-y-4">
        <div className="text-lg font-extrabold text-[#0A1633]">
          {winner ? `Winner: Player ${winner}!` : isDraw ? 'Draw Game!' : `Player ${turn}'s Turn`}
        </div>
        <div className="grid grid-cols-3 gap-2">
          {board.map((cell, i) => (
            <button
              key={i}
              type="button"
              onClick={() => playCell(i)}
              className="w-20 h-20 rounded-xl border-2 border-[#0A1633]/20 bg-[#FAF8F3] hover:bg-white text-3xl font-extrabold text-[#0A1633] cursor-pointer"
            >
              <span className={cell === 'X' ? 'text-[#1D4ED8]' : 'text-[#C9A227]'}>{cell}</span>
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            setBoard(Array(9).fill(null));
            setTurn('X');
          }}
          className="px-5 py-2 rounded-xl bg-[#0A1633] text-white text-sm font-semibold cursor-pointer"
        >
          New Game
        </button>
      </div>
    );
  }

  // 7. MEMORY GAME
  if (kind === 'memory-game') {
    const emojis = ['🚀', '🌟', '🎯', '🎵', '🔥', '💎', '🚀', '🌟', '🎯', '🎵', '🔥', '💎'];
    const [cards, setCards] = useState<string[]>(() => [...emojis].sort(() => Math.random() - 0.5));
    const [flipped, setFlipped] = useState<number[]>([]);
    const [matched, setMatched] = useState<number[]>([]);
    const [moves, setMoves] = useState(0);

    const handleFlip = (i: number) => {
      if (flipped.includes(i) || matched.includes(i) || flipped.length === 2) return;
      const next = [...flipped, i];
      setFlipped(next);
      if (next.length === 2) {
        setMoves((m) => m + 1);
        if (cards[next[0]] === cards[next[1]]) {
          setMatched((m) => [...m, next[0], next[1]]);
          setFlipped([]);
        } else {
          setTimeout(() => setFlipped([]), 650);
        }
      }
    };

    const reset = () => {
      setCards([...emojis].sort(() => Math.random() - 0.5));
      setFlipped([]);
      setMatched([]);
      setMoves(0);
    };

    return (
      <div className="space-y-4 text-center">
        <div className="flex items-center justify-between text-sm font-semibold text-[#0A1633]">
          <span>Moves: {moves}</span>
          <span>Matched: {matched.length / 2} / 6</span>
          <button type="button" onClick={reset} className="px-3 py-1.5 rounded-lg bg-[#0A1633] text-white text-xs cursor-pointer">
            Restart
          </button>
        </div>
        <div className="grid grid-cols-4 gap-2.5 max-w-md mx-auto">
          {cards.map((sym, i) => {
            const open = flipped.includes(i) || matched.includes(i);
            return (
              <button
                key={i}
                type="button"
                onClick={() => handleFlip(i)}
                className={`h-20 rounded-xl border text-2xl font-bold cursor-pointer transition-colors ${
                  open ? 'bg-white border-[#C9A227]' : 'bg-[#0A1633] text-[#C9A227] border-[#0A1633]'
                }`}
              >
                {open ? sym : '?'}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // 8. ROCK PAPER SCISSORS
  if (kind === 'rock-paper-scissors') {
    const choices = ['Rock 🪨', 'Paper 📄', 'Scissors ✂️'] as const;
    const [score, setScore] = useState({ win: 0, lose: 0, draw: 0 });
    const [last, setLast] = useState('Choose Rock, Paper, or Scissors to play!');

    const play = (idx: number) => {
      const cpu = Math.floor(Math.random() * 3);
      if (idx === cpu) {
        setScore((s) => ({ ...s, draw: s.draw + 1 }));
        setLast(`You: ${choices[idx]} vs CPU: ${choices[cpu]} → DRAW!`);
      } else if ((idx === 0 && cpu === 2) || (idx === 1 && cpu === 0) || (idx === 2 && cpu === 1)) {
        setScore((s) => ({ ...s, win: s.win + 1 }));
        setLast(`You: ${choices[idx]} vs CPU: ${choices[cpu]} → YOU WIN!`);
      } else {
        setScore((s) => ({ ...s, lose: s.lose + 1 }));
        setLast(`You: ${choices[idx]} vs CPU: ${choices[cpu]} → CPU WINS!`);
      }
    };

    return (
      <div className="text-center space-y-5">
        <div className="text-lg font-extrabold text-[#0A1633]">{last}</div>
        <div className="flex flex-wrap justify-center gap-3">
          {choices.map((c, idx) => (
            <button
              key={c}
              type="button"
              onClick={() => play(idx)}
              className="px-6 py-4 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-white font-bold text-base cursor-pointer"
            >
              {c}
            </button>
          ))}
        </div>
        <div className="flex justify-center gap-6 text-sm font-bold text-[#0A1633]/80">
          <span className="text-emerald-700">Wins: {score.win}</span>
          <span className="text-red-600">Losses: {score.lose}</span>
          <span>Draws: {score.draw}</span>
        </div>
      </div>
    );
  }

  // 9. STOPWATCH (Starts ONLY when user clicks Start)
  if (kind === 'stopwatch') {
    const [ms, setMs] = useState(0);
    const [running, setRunning] = useState(false);
    const [laps, setLaps] = useState<string[]>([]);
    const startRef = useRef<number>(0);

    useEffect(() => {
      if (!running) return;
      startRef.current = Date.now() - ms;
      const id = window.setInterval(() => setMs(Date.now() - startRef.current), 50);
      return () => window.clearInterval(id);
    }, [running]);

    const fmtMs = (t: number) => {
      const m = Math.floor(t / 60000);
      const s = Math.floor((t % 60000) / 1000);
      const cs = Math.floor((t % 1000) / 10);
      return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
    };

    return (
      <div className="text-center space-y-5">
        <div className="text-5xl font-extrabold font-mono text-[#0A1633] tabular-nums">{fmtMs(ms)}</div>
        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className={`px-6 py-3 rounded-xl font-bold text-sm text-white cursor-pointer ${running ? 'bg-amber-600' : 'bg-[#0A1633]'}`}
          >
            {running ? 'Pause' : 'Start'}
          </button>
          <button
            type="button"
            onClick={() => setLaps((l) => [`Lap ${l.length + 1}: ${fmtMs(ms)}`, ...l])}
            disabled={!running}
            className="px-5 py-3 rounded-xl border border-[#0A1633]/20 text-sm font-semibold disabled:opacity-40 cursor-pointer"
          >
            Lap
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setMs(0);
              setLaps([]);
            }}
            className="px-5 py-3 rounded-xl border border-[#0A1633]/20 text-sm font-semibold cursor-pointer"
          >
            Reset
          </button>
        </div>
        {laps.length > 0 && (
          <div className="max-w-xs mx-auto text-left text-xs font-mono bg-[#FAF8F3] p-3 rounded-xl border border-[#0A1633]/10 space-y-1">
            {laps.map((l) => (
              <div key={l}>{l}</div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // 10. COUNTDOWN TIMER / POMODORO / ALARM CLOCK (User-triggered ONLY)
  if (kind === 'countdown-timer' || kind === 'pomodoro' || kind === 'alarm-clock') {
    const defaultMin = kind === 'pomodoro' ? 25 : 5;
    const [minutes, setMinutes] = useState(defaultMin);
    const [remaining, setRemaining] = useState(defaultMin * 60);
    const [running, setRunning] = useState(false);

    useEffect(() => {
      if (!running) return;
      const id = window.setInterval(() => {
        setRemaining((prev) => {
          if (prev <= 1) {
            setRunning(false);
            playTone(880, 600, 'sine');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => window.clearInterval(id);
    }, [running]);

    const mm = String(Math.floor(remaining / 60)).padStart(2, '0');
    const ss = String(remaining % 60).padStart(2, '0');

    return (
      <div className="text-center space-y-5">
        <div className="text-5xl font-extrabold font-mono text-[#0A1633] tabular-nums">
          {mm}:{ss}
        </div>
        <div className="flex flex-wrap justify-center items-center gap-3">
          {kind === 'pomodoro' ? (
            <>
              <button type="button" onClick={() => { setRunning(false); setMinutes(25); setRemaining(25 * 60); }} className="px-3.5 py-2 rounded-lg border text-xs font-bold cursor-pointer">Focus 25m</button>
              <button type="button" onClick={() => { setRunning(false); setMinutes(5); setRemaining(5 * 60); }} className="px-3.5 py-2 rounded-lg border text-xs font-bold cursor-pointer">Short Break 5m</button>
              <button type="button" onClick={() => { setRunning(false); setMinutes(15); setRemaining(15 * 60); }} className="px-3.5 py-2 rounded-lg border text-xs font-bold cursor-pointer">Long Break 15m</button>
            </>
          ) : (
            <label className="inline-flex items-center gap-2 text-sm font-semibold">
              <span>Minutes:</span>
              <input
                type="number"
                min={1}
                max={180}
                value={minutes}
                onChange={(e) => {
                  const m = Math.max(1, Number(e.target.value) || 1);
                  setMinutes(m);
                  setRemaining(m * 60);
                  setRunning(false);
                }}
                className="w-20 h-9 px-2 rounded-lg border border-[#0A1633]/20 text-center"
              />
            </label>
          )}
        </div>
        <div className="flex justify-center gap-3">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className={`px-6 py-3 rounded-xl font-bold text-sm text-white cursor-pointer ${running ? 'bg-amber-600' : 'bg-[#0A1633]'}`}
          >
            {running ? 'Pause' : 'Start Timer'}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setRemaining(minutes * 60);
            }}
            className="px-5 py-3 rounded-xl border border-[#0A1633]/20 text-sm font-semibold cursor-pointer"
          >
            Reset
          </button>
        </div>
      </div>
    );
  }

  // 11. WORLD CLOCK (Static snapshot + manual Refresh button, zero auto-interval)
  const [snap, setSnap] = useState(() => new Date());
  const zones = [
    { city: 'New York (EST/EDT)', tz: 'America/New_York' },
    { city: 'London (GMT/BST)', tz: 'Europe/London' },
    { city: 'Paris / Berlin (CET)', tz: 'Europe/Paris' },
    { city: 'Dubai (GST)', tz: 'Asia/Dubai' },
    { city: 'New Delhi (IST)', tz: 'Asia/Kolkata' },
    { city: 'Singapore (SGT)', tz: 'Asia/Singapore' },
    { city: 'Tokyo (JST)', tz: 'Asia/Tokyo' },
    { city: 'Sydney (AEST)', tz: 'Australia/Sydney' },
  ];
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-[#0A1633]/70">Major global time zones (click Refresh to update):</p>
        <button
          type="button"
          onClick={() => setSnap(new Date())}
          className="px-4 py-2 rounded-lg bg-[#0A1633] text-white text-xs font-bold cursor-pointer"
        >
          Refresh Times
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {zones.map((z) => {
          const timeStr = new Intl.DateTimeFormat('en-US', {
            timeZone: z.tz,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          }).format(snap);
          return (
            <div key={z.tz} className="p-4 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/12">
              <div className="text-xs font-semibold text-[#0A1633]/65">{z.city}</div>
              <div className="mt-1 text-xl font-extrabold font-mono text-[#0A1633] tabular-nums">{timeStr}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ---------- MAIN UNIVERSAL TOOL RUNNER ----------
export const UniversalToolRunner: React.FC<UniversalToolRunnerProps> = ({ tool, spec }) => {
  const buildDefaults = () => {
    const obj: Record<string, string> = {};
    for (const f of spec.fields) {
      obj[f.key] = f.defaultValue ?? '';
    }
    return obj;
  };

  const [values, setValues] = useState<Record<string, string>>(buildDefaults);
  const [files, setFiles] = useState<File[]>([]);
  const [result, setResult] = useState<UniversalToolResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Reset cleanly when switching tools; auto-run once for calculators/converters that have default values
  useEffect(() => {
    const defaults = buildDefaults();
    setValues(defaults);
    setFiles([]);
    setError(null);
    setResult(null);
    if (spec.autoRunOnLoad && !spec.widget) {
      Promise.resolve(spec.run(defaults, []))
        .then((res) => setResult(res))
        .catch(() => {});
    }
  }, [tool.slug]);

  const handleRun = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await spec.run(values, files);
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Please check your input values and try again.');
    } finally {
      setBusy(false);
    }
  };

  const handleReset = () => {
    setValues(buildDefaults());
    setFiles([]);
    setResult(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard restriction
    }
  };

  const handleDownload = () => {
    if (!result?.downloadBlob) return;
    const url = URL.createObjectURL(result.downloadBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = result.downloadFilename || `${tool.slug}-output`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const badgeColors: Record<string, string> = {
    green: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    amber: 'bg-amber-50 text-amber-800 border-amber-200',
    red: 'bg-red-50 text-red-800 border-red-200',
    blue: 'bg-blue-50 text-blue-800 border-blue-200',
    purple: 'bg-purple-50 text-purple-800 border-purple-200',
  };

  if (spec.widget) {
    return (
      <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8">
        <InteractiveWidget kind={spec.widget} />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <form onSubmit={handleRun} className="space-y-5">
        {spec.fields.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {spec.fields.map((field) => {
              const fullWidth =
                field.type === 'textarea' || field.type === 'file' || field.type === 'files';

              if (field.type === 'file' || field.type === 'files') {
                return (
                  <div key={field.key} className="sm:col-span-2">
                    <span className="block text-sm font-semibold text-[#0A1633] mb-1.5">
                      {field.label}
                    </span>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept={field.accept}
                      multiple={field.type === 'files'}
                      onChange={(e) => {
                        if (e.target.files?.length) {
                          setFiles(Array.from(e.target.files));
                          setError(null);
                        }
                      }}
                      className="hidden"
                    />
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => fileInputRef.current?.click()}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          fileInputRef.current?.click();
                        }
                      }}
                      className="rounded-xl border-2 border-dashed border-[#0A1633]/25 bg-[#FAF8F3]/70 hover:border-[#C9A227] p-6 text-center cursor-pointer transition-colors"
                    >
                      <Upload className="w-6 h-6 mx-auto text-[#0A1633]/70" />
                      <p className="mt-2 text-sm font-bold text-[#0A1633]">
                        {files.length
                          ? `Selected: ${files.map((f) => f.name).join(', ')}`
                          : 'Click to upload file from your device'}
                      </p>
                      <p className="mt-1 text-xs text-[#0A1633]/60">
                        100% browser-based — your files never leave your device
                      </p>
                    </div>
                  </div>
                );
              }

              return (
                <label
                  key={field.key}
                  className={`block text-sm ${fullWidth ? 'sm:col-span-2' : ''}`}
                >
                  <span className="font-semibold text-[#0A1633]">{field.label}</span>

                  {field.type === 'textarea' ? (
                    <textarea
                      rows={4}
                      value={values[field.key] ?? ''}
                      placeholder={field.placeholder}
                      onChange={(e) =>
                        setValues((prev) => ({ ...prev, [field.key]: e.target.value }))
                      }
                      className="mt-1.5 w-full p-3 rounded-xl border border-[#0A1633]/20 bg-white text-sm text-[#0A1633] focus:outline-none focus:border-[#C9A227]"
                    />
                  ) : field.type === 'select' ? (
                    <select
                      value={values[field.key] ?? ''}
                      onChange={(e) =>
                        setValues((prev) => ({ ...prev, [field.key]: e.target.value }))
                      }
                      className="mt-1.5 w-full h-11 px-3 rounded-xl border border-[#0A1633]/20 bg-white text-sm text-[#0A1633] focus:outline-none focus:border-[#C9A227]"
                    >
                      {(field.options || []).map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  ) : field.type === 'color' ? (
                    <div className="mt-1.5 flex items-center gap-3">
                      <input
                        type="color"
                        value={values[field.key] || '#0A1633'}
                        onChange={(e) =>
                          setValues((prev) => ({ ...prev, [field.key]: e.target.value }))
                        }
                        className="h-11 w-14 rounded-lg border border-[#0A1633]/20 cursor-pointer p-1 bg-white"
                      />
                      <input
                        type="text"
                        value={values[field.key] || '#0A1633'}
                        onChange={(e) =>
                          setValues((prev) => ({ ...prev, [field.key]: e.target.value }))
                        }
                        className="flex-1 h-11 px-3 rounded-xl border border-[#0A1633]/20 bg-white text-sm font-mono uppercase"
                      />
                    </div>
                  ) : (
                    <input
                      type={field.type}
                      value={values[field.key] ?? ''}
                      placeholder={field.placeholder}
                      min={field.min}
                      max={field.max}
                      step={field.step}
                      onChange={(e) =>
                        setValues((prev) => ({ ...prev, [field.key]: e.target.value }))
                      }
                      className="mt-1.5 w-full h-11 px-3.5 rounded-xl border border-[#0A1633]/20 bg-white text-sm text-[#0A1633] focus:outline-none focus:border-[#C9A227]"
                    />
                  )}

                  {field.hint && (
                    <span className="mt-1 block text-xs text-[#0A1633]/55">{field.hint}</span>
                  )}
                </label>
              );
            })}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-white font-display font-bold text-sm shadow-sm transition-colors cursor-pointer disabled:opacity-60"
          >
            <span>{busy ? 'Working...' : spec.actionLabel}</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl border border-[#0A1633]/18 text-sm font-semibold text-[#0A1633]/80 hover:bg-[#FAF8F3] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset</span>
          </button>
        </div>
      </form>

      {error && (
        <div className="flex items-start gap-2.5 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {result && (
        <div className="rounded-2xl bg-[#FAF8F3] border border-[#C9A227]/40 p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#0A1633]">
              {result.headline}
            </h2>
            {result.badge && (
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold border ${
                  badgeColors[result.badgeTone || 'blue']
                }`}
              >
                {result.badge}
              </span>
            )}
          </div>

          {result.metrics && result.metrics.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {result.metrics.map((m) => (
                <div
                  key={m.label}
                  className={`p-3.5 rounded-xl border ${
                    m.highlight
                      ? 'bg-[#0A1633] text-white border-[#0A1633]'
                      : 'bg-white text-[#0A1633] border-[#0A1633]/10'
                  }`}
                >
                  <div
                    className={`text-[11px] font-semibold uppercase tracking-wider ${
                      m.highlight ? 'text-[#E5C158]' : 'text-[#0A1633]/60'
                    }`}
                  >
                    {m.label}
                  </div>
                  <div className="mt-1 text-base sm:text-lg font-extrabold break-words">
                    {m.value}
                  </div>
                </div>
              ))}
            </div>
          )}

          {result.colorSwatches && result.colorSwatches.length > 0 && (
            <div className="flex flex-wrap gap-3">
              {result.colorSwatches.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(hex).catch(() => {});
                    setCopiedHex(hex);
                    setTimeout(() => setCopiedHex(null), 1200);
                  }}
                  className="group flex flex-col items-center rounded-xl overflow-hidden border border-[#0A1633]/15 bg-white shadow-xs cursor-pointer"
                >
                  <div className="w-20 h-14" style={{ backgroundColor: hex }} />
                  <span className="px-2 py-1 text-[11px] font-mono font-bold text-[#0A1633]">
                    {copiedHex === hex ? 'Copied!' : hex}
                  </span>
                </button>
              ))}
            </div>
          )}

          {result.previewDataUrl && result.previewKind === 'image' && (
            <div className="rounded-xl overflow-hidden border border-[#0A1633]/15 bg-white p-2">
              <img
                src={result.previewDataUrl}
                alt={result.headline}
                className="max-h-96 mx-auto rounded-lg object-contain"
              />
            </div>
          )}

          {result.previewDataUrl && result.previewKind === 'audio' && (
            <audio controls src={result.previewDataUrl} className="w-full" />
          )}

          {result.previewDataUrl && result.previewKind === 'video' && (
            <video controls src={result.previewDataUrl} className="w-full max-h-96 rounded-xl bg-black" />
          )}

          {result.outputText && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#0A1633]/60">
                  Output
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(result.outputText!)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#0A1633]/15 text-xs font-bold text-[#0A1633] hover:border-[#C9A227] cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied!' : 'Copy Output'}</span>
                </button>
              </div>
              <pre className="w-full p-4 rounded-xl bg-white border border-[#0A1633]/12 text-xs sm:text-sm text-[#0A1633] whitespace-pre-wrap break-words font-mono max-h-80 overflow-y-auto">
                {result.outputText}
              </pre>
            </div>
          )}

          {result.downloadBlob && (
            <div className="pt-1">
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#C9A227] hover:bg-[#B28D1C] text-[#0A1633] font-display font-extrabold text-sm shadow-sm cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download {result.downloadFilename || 'Result'}</span>
              </button>
            </div>
          )}

          {(result.disclaimer || spec.disclaimer) && (
            <p className="text-xs text-[#0A1633]/60 italic">
              {result.disclaimer || spec.disclaimer}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

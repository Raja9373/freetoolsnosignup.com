import React, { useCallback, useEffect, useState } from 'react';
import { Check, Copy, Download, RefreshCw } from 'lucide-react';
import { cryptoRandomInt, downloadTxtFile } from './textExportHelper';

type GenderFilter = 'any' | 'female' | 'male' | 'neutral';
type NameFormat = 'full' | 'first-only' | 'last-first';

const FEMALE_FIRST = [
  'Aanya', 'Diya', 'Priya', 'Meera', 'Kavya', 'Nisha', 'Riya', 'Sanya', 'Anika', 'Tara',
  'Olivia', 'Emma', 'Sophia', 'Maya', 'Clara', 'Elena', 'Hannah', 'Chloe', 'Nora', 'Zoe',
  'Aria', 'Layla', 'Sienna', 'Freya', 'Grace', 'Naomi', 'Amara', 'Zara', 'Isla', 'Leila',
];

const MALE_FIRST = [
  'Aarav', 'Vihaan', 'Arjun', 'Rohan', 'Kabir', 'Aditya', 'Ishaan', 'Dev', 'Siddharth', 'Nikhil',
  'Liam', 'Noah', 'Oliver', 'Ethan', 'Lucas', 'Mason', 'Daniel', 'Mateo', 'Henry', 'Owen',
  'Julian', 'Caleb', 'Nathan', 'Samuel', 'Leo', 'Adrian', 'Rayan', 'Omar', 'Ezra', 'Miles',
];

const NEUTRAL_FIRST = [
  'Avery', 'Jordan', 'Taylor', 'Morgan', 'Riley', 'Quinn', 'Rowan', 'Sage', 'Alex', 'Casey',
  'Kiran', 'Arya', 'Surya', 'Robin', 'Skyler', 'River', 'Cameron', 'Dakota', 'Jamie', 'Parker',
  'Hayden', 'Emerson', 'Finley', 'Reese', 'Charlie', 'Kendall', 'Phoenix', 'Sasha', 'Kai', 'Rory',
];

const LAST_NAMES = [
  'Sharma', 'Verma', 'Patel', 'Gupta', 'Mehta', 'Nair', 'Reddy', 'Kapoor', 'Malhotra', 'Iyer',
  'Joshi', 'Kulkarni', 'Singh', 'Bose', 'Das', 'Rao', 'Choudhary', 'Bansal', 'Menon', 'Desai',
  'Anderson', 'Bennett', 'Carter', 'Collins', 'Dawson', 'Edwards', 'Foster', 'Grant', 'Hayes', 'Jenkins',
  'Keller', 'Lawson', 'Mitchell', 'Nolan', 'Parker', 'Reynolds', 'Spencer', 'Turner', 'Walker', 'Wright',
];

function buildNameList(gender: GenderFilter, count: number, format: NameFormat): string[] {
  const firstPool =
    gender === 'female'
      ? FEMALE_FIRST
      : gender === 'male'
        ? MALE_FIRST
        : gender === 'neutral'
          ? NEUTRAL_FIRST
          : [...FEMALE_FIRST, ...MALE_FIRST, ...NEUTRAL_FIRST];

  const targetCount = Math.max(1, Math.min(50, Math.round(count)));
  const names: string[] = [];
  const used = new Set<string>();
  let guard = 0;

  while (names.length < targetCount && guard < targetCount * 8) {
    guard += 1;
    const first = firstPool[cryptoRandomInt(firstPool.length)];
    const last = LAST_NAMES[cryptoRandomInt(LAST_NAMES.length)];
    const formatted =
      format === 'first-only'
        ? first
        : format === 'last-first'
          ? `${last}, ${first}`
          : `${first} ${last}`;
    if (!used.has(formatted) || guard > targetCount * 4) {
      used.add(formatted);
      names.push(formatted);
    }
  }
  return names;
}

export const RandomNameGeneratorProTool: React.FC = () => {
  const [gender, setGender] = useState<GenderFilter>('any');
  const [count, setCount] = useState(10);
  const [format, setFormat] = useState<NameFormat>('full');
  const [names, setNames] = useState<string[]>(() => buildNameList('any', 10, 'full'));
  const [copied, setCopied] = useState(false);

  const generate = useCallback(
    (nextGender = gender, nextCount = count, nextFormat = format) => {
      setNames(buildNameList(nextGender, nextCount, nextFormat));
    },
    [gender, count, format],
  );

  useEffect(() => {
    setCopied(false);
  }, [names]);

  const outputText = names.join('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(outputText);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    downloadTxtFile(`random-names-${gender}-${names.length}.txt`, outputText);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
      <div className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <label className="block text-xs">
            <span className="font-bold text-[#0A1633]">Gender Filter</span>
            <select
              aria-label="Gender Filter"
              value={gender}
              onChange={(e) => {
                const next = e.target.value as GenderFilter;
                setGender(next);
                generate(next, count, format);
              }}
              className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
            >
              <option value="any">Any Gender (All)</option>
              <option value="female">Female Names</option>
              <option value="male">Male Names</option>
              <option value="neutral">Gender-Neutral Names</option>
            </select>
          </label>

          <label className="block text-xs">
            <span className="font-bold text-[#0A1633]">Number of Names (1–50)</span>
            <input
              type="number"
              min={1}
              max={50}
              aria-label="Name Count"
              value={count}
              onChange={(e) => {
                const next = Math.max(1, Math.min(50, Number(e.target.value) || 1));
                setCount(next);
                generate(gender, next, format);
              }}
              className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
            />
          </label>

          <label className="block text-xs">
            <span className="font-bold text-[#0A1633]">Name Format</span>
            <select
              aria-label="Name Format"
              value={format}
              onChange={(e) => {
                const next = e.target.value as NameFormat;
                setFormat(next);
                generate(gender, count, next);
              }}
              className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
            >
              <option value="full">First + Last Name</option>
              <option value="first-only">First Name Only</option>
              <option value="last-first">Last, First</option>
            </select>
          </label>
        </div>

        <button
          type="button"
          onClick={() => generate()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Generate Random Names</span>
        </button>
      </div>

      {/* Live Output Grid + Copyable List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="text-sm font-bold text-[#0A1633]">Generated Name List</span>
          <span data-testid="names-count" className="font-bold text-[#7C3AED] tabular-nums">
            {names.length} names generated
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {names.map((name, idx) => (
            <div
              key={`${name}-${idx}`}
              className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] px-3.5 py-2.5 flex items-center justify-between text-sm font-semibold text-[#0A1633]"
            >
              <span>{name}</span>
              <span className="text-[11px] font-bold text-[#0A1633]/45 tabular-nums">#{idx + 1}</span>
            </div>
          ))}
        </div>

        <textarea
          rows={5}
          readOnly
          data-testid="names-output"
          aria-label="Generated Names List Text"
          value={outputText}
          className="w-full p-3.5 rounded-xl border border-[#0A1633]/20 bg-white text-xs font-mono text-[#0A1633]"
        />
      </div>

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-[#E5C158] text-xs font-bold cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'List Copied' : 'Copy List'}</span>
        </button>
        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Download .txt</span>
        </button>
      </div>
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Footprints } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './daily45Export';

type ShoeGender = 'men' | 'women';
type ShoeSystem = 'us' | 'uk' | 'eu' | 'india';

interface ShoeRow {
  us: number;
  uk: number;
  eu: number;
  india: number;
  cm: number;
}

const MEN_CHART: ShoeRow[] = [
  { us: 6, uk: 5, eu: 38.5, india: 5, cm: 24.0 },
  { us: 6.5, uk: 5.5, eu: 39, india: 5.5, cm: 24.5 },
  { us: 7, uk: 6, eu: 40, india: 6, cm: 25.0 },
  { us: 7.5, uk: 6.5, eu: 40.5, india: 6.5, cm: 25.5 },
  { us: 8, uk: 7, eu: 41, india: 7, cm: 26.0 },
  { us: 8.5, uk: 7.5, eu: 42, india: 7.5, cm: 26.5 },
  { us: 9, uk: 8, eu: 42.5, india: 8, cm: 27.0 },
  { us: 9.5, uk: 8.5, eu: 43, india: 8.5, cm: 27.5 },
  { us: 10, uk: 9, eu: 44, india: 9, cm: 28.0 },
  { us: 10.5, uk: 9.5, eu: 44.5, india: 9.5, cm: 28.5 },
  { us: 11, uk: 10, eu: 45, india: 10, cm: 29.0 },
  { us: 11.5, uk: 10.5, eu: 45.5, india: 10.5, cm: 29.5 },
  { us: 12, uk: 11, eu: 46, india: 11, cm: 30.0 },
  { us: 13, uk: 12, eu: 47.5, india: 12, cm: 31.0 },
];

const WOMEN_CHART: ShoeRow[] = [
  { us: 5, uk: 3, eu: 35.5, india: 3, cm: 22.0 },
  { us: 5.5, uk: 3.5, eu: 36, india: 3.5, cm: 22.5 },
  { us: 6, uk: 4, eu: 36.5, india: 4, cm: 23.0 },
  { us: 6.5, uk: 4.5, eu: 37.5, india: 4.5, cm: 23.5 },
  { us: 7, uk: 5, eu: 38, india: 5, cm: 24.0 },
  { us: 7.5, uk: 5.5, eu: 38.5, india: 5.5, cm: 24.5 },
  { us: 8, uk: 6, eu: 39, india: 6, cm: 25.0 },
  { us: 8.5, uk: 6.5, eu: 40, india: 6.5, cm: 25.5 },
  { us: 9, uk: 7, eu: 40.5, india: 7, cm: 26.0 },
  { us: 9.5, uk: 7.5, eu: 41, india: 7.5, cm: 26.5 },
  { us: 10, uk: 8, eu: 42, india: 8, cm: 27.0 },
  { us: 11, uk: 9, eu: 43, india: 9, cm: 28.0 },
];

export const ShoeSizeConverterTool: React.FC = () => {
  const [gender, setGender] = useState<ShoeGender>('men');
  const [fromSystem, setFromSystem] = useState<ShoeSystem>('us');
  const [selectedIndex, setSelectedIndex] = useState<number>(6); // Men US 9 default
  const [copied, setCopied] = useState<boolean>(false);

  const chart = gender === 'men' ? MEN_CHART : WOMEN_CHART;
  const safeIndex = Math.min(selectedIndex, chart.length - 1);
  const active = chart[safeIndex];

  const reportText = useMemo(() => {
    return [
      `Shoe Size Conversion (${gender === 'men' ? 'Men' : 'Women'})`,
      '=================================',
      `Selected Input: ${fromSystem.toUpperCase()} ${active[fromSystem]}`,
      '',
      `US Size: ${active.us}`,
      `UK Size: ${active.uk}`,
      `EU Size: ${active.eu}`,
      `India Size: ${active.india}`,
      `Foot Length: ${active.cm.toFixed(1)} cm (${(active.cm / 2.54).toFixed(2)} in)`,
    ].join('\n');
  }, [gender, fromSystem, active]);

  const handleCopy = async () => {
    if (await copyTextToClipboard(reportText)) setCopied(true);
  };

  const handleDownload = () => {
    downloadTextFile(`shoe-size-${gender}-${fromSystem}-${active[fromSystem]}.txt`, reportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Footprints className="w-5 h-5 text-indigo-600" />
            International Shoe Size Converter (US / UK / EU / India)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Convert Men&apos;s and Women&apos;s footwear sizes instantly across US, UK, EU, India, and foot length in cm.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <span className="block text-xs font-semibold uppercase text-slate-600 mb-1">Gender</span>
            <div className="grid grid-cols-2 gap-2">
              {(['men', 'women'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => {
                    setGender(g);
                    setSelectedIndex(g === 'men' ? 6 : 4);
                    setCopied(false);
                  }}
                  className={`rounded-xl py-2.5 text-sm font-bold border transition-colors ${
                    gender === g
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {g === 'men' ? 'Men' : 'Women'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="shoe-sys" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              From System
            </label>
            <select
              id="shoe-sys"
              value={fromSystem}
              onChange={(e) => {
                setFromSystem(e.target.value as ShoeSystem);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
            >
              <option value="us">US</option>
              <option value="uk">UK</option>
              <option value="eu">EU</option>
              <option value="india">India</option>
            </select>
          </div>

          <div>
            <label htmlFor="shoe-size" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Size ({fromSystem.toUpperCase()})
            </label>
            <select
              id="shoe-size"
              value={safeIndex}
              onChange={(e) => {
                setSelectedIndex(Number(e.target.value));
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
            >
              {chart.map((row, idx) => (
                <option key={idx} value={idx}>
                  {fromSystem.toUpperCase()} {row[fromSystem]} ({row.cm.toFixed(1)} cm)
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { label: 'US', val: String(active.us) },
            { label: 'UK', val: String(active.uk) },
            { label: 'EU', val: String(active.eu) },
            { label: 'India', val: String(active.india) },
            { label: 'Foot Length', val: `${active.cm.toFixed(1)} cm` },
          ].map((card) => (
            <div
              key={card.label}
              className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 text-center"
            >
              <p className="text-xs font-bold uppercase text-indigo-700">{card.label}</p>
              <p className="text-2xl font-extrabold text-indigo-950 mt-0.5">{card.val}</p>
            </div>
          ))}
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 text-slate-600 uppercase">
              <tr>
                <th className="px-4 py-2.5 font-bold">US</th>
                <th className="px-4 py-2.5 font-bold">UK</th>
                <th className="px-4 py-2.5 font-bold">EU</th>
                <th className="px-4 py-2.5 font-bold">India</th>
                <th className="px-4 py-2.5 font-bold">Foot Length (cm)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white font-mono">
              {chart.map((row, idx) => {
                const isSelected = idx === safeIndex;
                return (
                  <tr
                    key={idx}
                    onClick={() => {
                      setSelectedIndex(idx);
                      setCopied(false);
                    }}
                    className={`cursor-pointer ${
                      isSelected ? 'bg-indigo-50 font-bold text-indigo-950' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <td className="px-4 py-2">{row.us}</td>
                    <td className="px-4 py-2">{row.uk}</td>
                    <td className="px-4 py-2">{row.eu}</td>
                    <td className="px-4 py-2">{row.india}</td>
                    <td className="px-4 py-2">{row.cm.toFixed(1)} cm</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied Size Chart' : 'Copy Size Chart'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Download className="w-4 h-4" />
            Download .txt
          </button>
        </div>
      </div>
    </div>
  );
};

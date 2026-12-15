import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Shirt } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './daily45Export';

type ApparelGender = 'men' | 'women';
type ApparelSize = 'S' | 'M' | 'L' | 'XL';

interface ClothingRow {
  size: ApparelSize;
  us: string;
  uk: string;
  eu: string;
  india: string;
  chestIn: string;
  chestCm: string;
  waistIn: string;
}

const MEN_CLOTHING: ClothingRow[] = [
  { size: 'S', us: 'S (34–36)', uk: '36', eu: '46', india: '38', chestIn: '36 – 38"', chestCm: '91 – 96 cm', waistIn: '30 – 32"' },
  { size: 'M', us: 'M (38–40)', uk: '38–40', eu: '48–50', india: '40', chestIn: '38 – 40"', chestCm: '97 – 102 cm', waistIn: '32 – 34"' },
  { size: 'L', us: 'L (42–44)', uk: '42', eu: '52', india: '42', chestIn: '40 – 42"', chestCm: '102 – 107 cm', waistIn: '34 – 36"' },
  { size: 'XL', us: 'XL (46–48)', uk: '44–46', eu: '54–56', india: '44', chestIn: '42 – 44"', chestCm: '107 – 112 cm', waistIn: '36 – 38"' },
];

const WOMEN_CLOTHING: ClothingRow[] = [
  { size: 'S', us: '4 – 6', uk: '8 – 10', eu: '36 – 38', india: 'S (34–36)', chestIn: '33 – 35"', chestCm: '84 – 89 cm', waistIn: '26 – 28"' },
  { size: 'M', us: '8 – 10', uk: '12 – 14', eu: '38 – 40', india: 'M (38)', chestIn: '35 – 37"', chestCm: '89 – 94 cm', waistIn: '28 – 30"' },
  { size: 'L', us: '12 – 14', uk: '16 – 18', eu: '42 – 44', india: 'L (40)', chestIn: '37 – 40"', chestCm: '94 – 102 cm', waistIn: '30 – 33"' },
  { size: 'XL', us: '16 – 18', uk: '20 – 22', eu: '46 – 48', india: 'XL (42)', chestIn: '40 – 43"', chestCm: '102 – 109 cm', waistIn: '33 – 36"' },
];

export const ClothingSizeConverterTool: React.FC = () => {
  const [gender, setGender] = useState<ApparelGender>('men');
  const [size, setSize] = useState<ApparelSize>('M');
  const [copied, setCopied] = useState<boolean>(false);

  const table = gender === 'men' ? MEN_CLOTHING : WOMEN_CLOTHING;
  const active = table.find((r) => r.size === size) || table[1];

  const reportText = useMemo(() => {
    return [
      `Clothing Size Chart (${gender === 'men' ? 'Men' : 'Women'} — Size ${active.size})`,
      '==============================================',
      `Selected Size: ${active.size}`,
      `US Equivalent: ${active.us}`,
      `UK Equivalent: ${active.uk}`,
      `EU Equivalent: ${active.eu}`,
      `India Equivalent: ${active.india}`,
      `${gender === 'men' ? 'Chest' : 'Bust'} Measurement: ${active.chestIn} (${active.chestCm})`,
      `Waist Measurement: ${active.waistIn}`,
    ].join('\n');
  }, [gender, active]);

  const handleCopy = async () => {
    if (await copyTextToClipboard(reportText)) setCopied(true);
  };

  const handleDownload = () => {
    downloadTextFile(`clothing-size-${gender}-${active.size.toLowerCase()}.txt`, reportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Shirt className="w-5 h-5 text-indigo-600" />
            Clothing Size Converter (US / UK / EU / India Chest Chart)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Compare Men&apos;s and Women&apos;s S, M, L, and XL clothing sizes across US, UK, EU, and India with chest/bust and waist measurements.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <span className="block text-xs font-semibold uppercase text-slate-600 mb-1">Gender</span>
            <div className="grid grid-cols-2 gap-2">
              {(['men', 'women'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => {
                    setGender(g);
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
            <span className="block text-xs font-semibold uppercase text-slate-600 mb-1">Select Size</span>
            <div className="grid grid-cols-4 gap-2">
              {(['S', 'M', 'L', 'XL'] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => {
                    setSize(sz);
                    setCopied(false);
                  }}
                  className={`rounded-xl py-2.5 text-sm font-bold border transition-colors ${
                    size === sz
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { label: 'US', val: active.us },
            { label: 'UK', val: active.uk },
            { label: 'EU', val: active.eu },
            { label: 'India', val: active.india },
            { label: gender === 'men' ? 'Chest' : 'Bust', val: active.chestIn },
          ].map((card) => (
            <div
              key={card.label}
              className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 text-center"
            >
              <p className="text-xs font-bold uppercase text-indigo-700">{card.label}</p>
              <p className="text-lg font-extrabold text-indigo-950 mt-0.5">{card.val}</p>
            </div>
          ))}
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 text-slate-600 uppercase">
              <tr>
                <th className="px-3 py-2.5 font-bold">Size</th>
                <th className="px-3 py-2.5 font-bold">US</th>
                <th className="px-3 py-2.5 font-bold">UK</th>
                <th className="px-3 py-2.5 font-bold">EU</th>
                <th className="px-3 py-2.5 font-bold">India</th>
                <th className="px-3 py-2.5 font-bold">{gender === 'men' ? 'Chest (in)' : 'Bust (in)'}</th>
                <th className="px-3 py-2.5 font-bold">{gender === 'men' ? 'Chest (cm)' : 'Bust (cm)'}</th>
                <th className="px-3 py-2.5 font-bold">Waist (in)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {table.map((row) => {
                const isSelected = row.size === size;
                return (
                  <tr
                    key={row.size}
                    onClick={() => {
                      setSize(row.size);
                      setCopied(false);
                    }}
                    className={`cursor-pointer ${
                      isSelected ? 'bg-indigo-50 font-bold text-indigo-950' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <td className="px-3 py-2.5 font-bold">{row.size}</td>
                    <td className="px-3 py-2.5 font-mono">{row.us}</td>
                    <td className="px-3 py-2.5 font-mono">{row.uk}</td>
                    <td className="px-3 py-2.5 font-mono">{row.eu}</td>
                    <td className="px-3 py-2.5 font-mono">{row.india}</td>
                    <td className="px-3 py-2.5 font-mono">{row.chestIn}</td>
                    <td className="px-3 py-2.5 font-mono">{row.chestCm}</td>
                    <td className="px-3 py-2.5 font-mono">{row.waistIn}</td>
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

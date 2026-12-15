import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Grid } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile, fmtNum } from './daily45Export';

type TilePreset = '1x1' | '2x2';

export const TilesCalculatorTool: React.FC = () => {
  const [lengthStr, setLengthStr] = useState<string>('16');
  const [widthStr, setWidthStr] = useState<string>('12');
  const [tileSize, setTileSize] = useState<TilePreset>('2x2');
  const [pricePerTileStr, setPricePerTileStr] = useState<string>('65');
  const [copied, setCopied] = useState<boolean>(false);

  const calc = useMemo(() => {
    const length = parseFloat(lengthStr);
    const width = parseFloat(widthStr);
    const pricePerTile = parseFloat(pricePerTileStr);

    if (!Number.isFinite(length) || length <= 0 || !Number.isFinite(width) || width <= 0) {
      return { error: 'Enter positive floor length and width in feet.' };
    }
    if (!Number.isFinite(pricePerTile) || pricePerTile < 0) {
      return { error: 'Price per tile cannot be negative.' };
    }

    const floorArea = length * width;
    const tileArea = tileSize === '1x1' ? 1 : 4;
    const baseTiles = Math.ceil(floorArea / tileArea);
    const wastageTiles = Math.ceil(baseTiles * 0.1);
    const totalTiles = baseTiles + wastageTiles;
    const boxes = Math.ceil(totalTiles / 10);
    const totalTilesInBoxes = boxes * 10;
    const estimatedCost = totalTiles * pricePerTile;
    const boxPurchaseCost = totalTilesInBoxes * pricePerTile;

    return {
      error: null,
      length,
      width,
      floorArea,
      tileArea,
      baseTiles,
      wastageTiles,
      totalTiles,
      boxes,
      totalTilesInBoxes,
      pricePerTile,
      estimatedCost,
      boxPurchaseCost,
    };
  }, [lengthStr, widthStr, tileSize, pricePerTileStr]);

  const reportText = useMemo(() => {
    if (calc.error) return '';
    return [
      'Floor Tiles Quantity & Cost Report',
      '==================================',
      `Floor Dimensions: ${calc.length} ft × ${calc.width} ft = ${fmtNum(calc.floorArea, 2)} sq ft`,
      `Selected Tile Size: ${tileSize} ft (${calc.tileArea} sq ft per tile)`,
      '',
      `Exact Tiles Needed: ${calc.baseTiles}`,
      `10% Wastage Buffer: +${calc.wastageTiles} tiles`,
      `Total Tiles (incl. 10% wastage): ${calc.totalTiles} tiles`,
      `Boxes Needed (10 tiles/box): ${calc.boxes} boxes (${calc.totalTilesInBoxes} tiles)`,
      `Cost for ${calc.totalTiles} tiles (@ ${fmtNum(calc.pricePerTile, 2)}/tile): ${fmtNum(calc.estimatedCost, 2)}`,
      `Full-Box Purchase Cost (${calc.boxes} boxes): ${fmtNum(calc.boxPurchaseCost, 2)}`,
    ].join('\n');
  }, [calc, tileSize]);

  const handleCopy = async () => {
    if (!reportText) return;
    if (await copyTextToClipboard(reportText)) setCopied(true);
  };

  const handleDownload = () => {
    if (!reportText) return;
    downloadTextFile('floor-tiles-estimate.txt', reportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Grid className="w-5 h-5 text-indigo-600" />
            Floor Tiles Calculator (with 10% Wastage &amp; Boxes)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Calculate floor area, tile count with 10% cutting wastage, boxes needed (10 tiles/box), and total material cost.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="tile-l" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Floor Length (ft)
            </label>
            <input
              id="tile-l"
              type="number"
              step="0.5"
              value={lengthStr}
              onChange={(e) => {
                setLengthStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="tile-w" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Floor Width (ft)
            </label>
            <input
              id="tile-w"
              type="number"
              step="0.5"
              value={widthStr}
              onChange={(e) => {
                setWidthStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <span className="block text-xs font-semibold uppercase text-slate-600 mb-1">Tile Size (ft)</span>
            <div className="grid grid-cols-2 gap-2">
              {(['1x1', '2x2'] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => {
                    setTileSize(sz);
                    setCopied(false);
                  }}
                  className={`rounded-xl py-2.5 text-xs font-bold border transition-colors ${
                    tileSize === sz
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {sz === '1x1' ? '1 × 1 ft' : '2 × 2 ft'}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label htmlFor="tile-price" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Price per Tile
            </label>
            <input
              id="tile-price"
              type="number"
              step="any"
              value={pricePerTileStr}
              onChange={(e) => {
                setPricePerTileStr(e.target.value);
                setCopied(false);
              }}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        {calc.error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {calc.error}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase text-slate-600">Floor Area</p>
                <p className="text-2xl font-extrabold text-slate-900" data-testid="tiles-area">
                  {fmtNum(calc.floorArea, 1)} sq ft
                </p>
                <p className="text-xs text-slate-500">Exact tiles: {calc.baseTiles}</p>
              </div>
              <div className="rounded-2xl border border-indigo-200 bg-indigo-50/80 p-4">
                <p className="text-xs font-bold uppercase text-indigo-700">Tiles (+10% Wastage)</p>
                <p className="text-2xl font-extrabold text-indigo-950" data-testid="tiles-total">
                  {calc.totalTiles} tiles
                </p>
                <p className="text-xs text-indigo-800">Base {calc.baseTiles} + {calc.wastageTiles} buffer</p>
              </div>
              <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4">
                <p className="text-xs font-bold uppercase text-amber-800">Boxes (10/box)</p>
                <p className="text-2xl font-extrabold text-amber-950" data-testid="tiles-boxes">
                  {calc.boxes} boxes
                </p>
                <p className="text-xs text-amber-800">{calc.totalTilesInBoxes} tiles packaged</p>
              </div>
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4">
                <p className="text-xs font-bold uppercase text-emerald-700">Estimated Cost</p>
                <p className="text-2xl font-extrabold text-emerald-950" data-testid="tiles-cost">
                  {fmtNum(calc.estimatedCost, 2)}
                </p>
                <p className="text-xs text-emerald-800">Full boxes: {fmtNum(calc.boxPurchaseCost, 2)}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied Estimate' : 'Copy Estimate'}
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
        )}
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { Coins, Dices, Hash, Shuffle } from 'lucide-react';
import { LoveCalculatorTool } from './LoveCalculatorTool';
import { BirthdayCountdownTool } from './BirthdayCountdownTool';
import { RandomNamePickerTool } from './RandomNamePickerTool';
import { RandomNumberGeneratorTool } from './RandomNumberGeneratorTool';
import { DiceRollerTool } from './DiceRollerTool';
import { CoinFlipTool } from './CoinFlipTool';
import { BabyNameGeneratorTool } from './BabyNameGeneratorTool';
import { PetNameGeneratorTool } from './PetNameGeneratorTool';

export const RandomNameAndNumberHubTool: React.FC = () => {
  const [tab, setTab] = useState<'names' | 'numbers'>('names');
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab('names')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold border cursor-pointer ${
            tab === 'names'
              ? 'bg-[#0A1633] text-white border-[#0A1633]'
              : 'bg-white text-[#0A1633] border-[#0A1633]/15'
          }`}
        >
          <Shuffle className="w-4 h-4 text-[#E5C158]" />
          <span>Random Name Picker</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('numbers')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold border cursor-pointer ${
            tab === 'numbers'
              ? 'bg-[#0A1633] text-white border-[#0A1633]'
              : 'bg-white text-[#0A1633] border-[#0A1633]/15'
          }`}
        >
          <Hash className="w-4 h-4 text-[#E5C158]" />
          <span>Random Number Generator</span>
        </button>
      </div>
      {tab === 'names' ? <RandomNamePickerTool /> : <RandomNumberGeneratorTool />}
    </div>
  );
};

export const CoinAndDiceHubTool: React.FC = () => {
  const [tab, setTab] = useState<'dice' | 'coin'>('dice');
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab('dice')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold border cursor-pointer ${
            tab === 'dice'
              ? 'bg-[#0A1633] text-white border-[#0A1633]'
              : 'bg-white text-[#0A1633] border-[#0A1633]/15'
          }`}
        >
          <Dices className="w-4 h-4 text-[#E5C158]" />
          <span>Dice Roller (1–6)</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('coin')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold border cursor-pointer ${
            tab === 'coin'
              ? 'bg-[#0A1633] text-white border-[#0A1633]'
              : 'bg-white text-[#0A1633] border-[#0A1633]/15'
          }`}
        >
          <Coins className="w-4 h-4 text-[#E5C158]" />
          <span>Coin Flip (Heads/Tails)</span>
        </button>
      </div>
      {tab === 'dice' ? <DiceRollerTool /> : <CoinFlipTool />}
    </div>
  );
};

export {
  LoveCalculatorTool,
  BirthdayCountdownTool,
  RandomNamePickerTool,
  RandomNumberGeneratorTool,
  DiceRollerTool,
  CoinFlipTool,
  BabyNameGeneratorTool,
  PetNameGeneratorTool,
};

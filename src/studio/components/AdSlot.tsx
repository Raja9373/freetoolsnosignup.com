import React from 'react';

interface AdSlotProps {
  variant: 'top-banner' | 'middle-box' | 'bottom-banner';
  label: string;
}

export const AdSlot: React.FC<AdSlotProps> = ({ variant, label }) => {
  if (variant === 'middle-box') {
    return (
      <aside
        aria-label={label}
        data-ad-slot={`ftns-${variant}`}
        className="w-full flex justify-center my-8 sm:my-10 py-2"
      >
        <div className="w-[300px] min-h-[250px] rounded-xl border border-dashed border-[#0A1633]/18 bg-white/80 flex flex-col items-center justify-center p-4 text-center select-none">
          <span className="text-[11px] uppercase tracking-wider font-medium text-[#0A1633]/45">
            {label}
          </span>
          <span className="mt-1 text-xs text-[#0A1633]/35 tabular-nums">300 × 250</span>
        </div>
      </aside>
    );
  }

  return (
    <aside
      aria-label={label}
      data-ad-slot={`ftns-${variant}`}
      className="max-w-6xl mx-auto px-4 sm:px-6 w-full py-4 sm:py-5 flex justify-center"
    >
      <div className="w-full max-w-[728px] min-h-[90px] rounded-xl border border-dashed border-[#0A1633]/18 bg-white/80 flex flex-col items-center justify-center px-4 py-3 text-center select-none">
        <span className="text-[11px] uppercase tracking-wider font-medium text-[#0A1633]/45">
          {label}
        </span>
        <span className="mt-0.5 text-xs text-[#0A1633]/35 tabular-nums">728 × 90</span>
      </div>
    </aside>
  );
};

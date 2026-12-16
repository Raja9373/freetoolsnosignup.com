import React, { useEffect, useRef, useState } from 'react';

export type AdSlotVariant =
  | 'top-banner'
  | 'top-leaderboard'
  | 'result-zone'
  | 'mid-content'
  | 'middle-box'
  | 'bottom-banner';

interface AdSlotProps {
  variant: AdSlotVariant;
  label: string;
  adClient?: string;
  adSlotId?: string;
  className?: string;
}

const ENV_SLOT_IDS: Partial<Record<AdSlotVariant, string | undefined>> = {
  'top-leaderboard': import.meta.env?.VITE_ADSENSE_SLOT_TOP,
  'top-banner': import.meta.env?.VITE_ADSENSE_SLOT_TOP,
  'result-zone': import.meta.env?.VITE_ADSENSE_SLOT_RESULT,
  'mid-content': import.meta.env?.VITE_ADSENSE_SLOT_MID,
  'middle-box': import.meta.env?.VITE_ADSENSE_SLOT_MID,
  'bottom-banner': import.meta.env?.VITE_ADSENSE_SLOT_BOTTOM,
};

export const AdSlot: React.FC<AdSlotProps> = ({
  variant,
  label,
  adClient,
  adSlotId,
  className,
}) => {
  const insRef = useRef<HTMLModElement | null>(null);
  const resolvedClient = adClient || import.meta.env?.VITE_ADSENSE_CLIENT || '';
  const resolvedSlotId = adSlotId || ENV_SLOT_IDS[variant] || '';
  const hasConfiguredAdUnit = Boolean(resolvedClient && resolvedSlotId);

  const [adStatus, setAdStatus] = useState<'pending' | 'filled' | 'unfilled'>(() =>
    hasConfiguredAdUnit ? 'pending' : 'unfilled',
  );

  useEffect(() => {
    if (!hasConfiguredAdUnit || !insRef.current || typeof window === 'undefined') {
      setAdStatus('unfilled');
      return;
    }

    setAdStatus('pending');
    const node = insRef.current;

    const evaluateState = () => {
      const status = node.getAttribute('data-ad-status');
      const hasIframe = Boolean(node.querySelector('iframe'));
      if (status === 'unfilled') {
        setAdStatus('unfilled');
        return true;
      }
      if (status === 'filled' || (hasIframe && node.clientHeight > 0)) {
        setAdStatus('filled');
        return true;
      }
      return false;
    };

    try {
      const w = window as unknown as { adsbygoogle?: unknown[] };
      if (Array.isArray(w.adsbygoogle)) {
        w.adsbygoogle.push({});
      }
    } catch {
      // Ignore AdSense initialization errors when blocked
    }

    const settled = evaluateState();
    const observer = new MutationObserver(() => {
      evaluateState();
    });
    observer.observe(node, { attributes: true, childList: true, subtree: true });

    // Collapse gracefully if no AdSense script/creative populates the unit
    const fallbackTimer = settled
      ? undefined
      : window.setTimeout(() => {
          const status = node.getAttribute('data-ad-status');
          const hasIframe = Boolean(node.querySelector('iframe'));
          if (status !== 'filled' && (!hasIframe || node.clientHeight === 0)) {
            setAdStatus('unfilled');
          }
        }, 3500);

    return () => {
      observer.disconnect();
      if (fallbackTimer !== undefined) {
        window.clearTimeout(fallbackTimer);
      }
    };
  }, [hasConfiguredAdUnit, resolvedClient, resolvedSlotId]);

  if (!hasConfiguredAdUnit || adStatus === 'unfilled') {
    return null;
  }

  const clsSafeBoxClass =
    variant === 'top-leaderboard' || variant === 'top-banner'
      ? 'min-h-[100px] sm:min-h-[90px] w-full flex flex-col items-center justify-center'
      : variant === 'result-zone'
      ? 'min-h-[100px] sm:min-h-[90px] w-full flex flex-col items-center justify-center'
      : variant === 'mid-content' || variant === 'middle-box'
      ? 'min-h-[250px] sm:min-h-[90px] w-full flex flex-col items-center justify-center'
      : 'min-h-[90px] w-full flex flex-col items-center justify-center';

  const outerSpacing =
    variant === 'top-leaderboard'
      ? 'mb-6'
      : variant === 'result-zone'
      ? 'mt-6 pt-2'
      : variant === 'mid-content' || variant === 'middle-box'
      ? 'my-7 sm:my-8'
      : 'max-w-6xl mx-auto px-4 sm:px-6 w-full py-4 sm:py-5';

  return (
    <aside
      aria-label={label}
      data-ad-slot={`ftns-${variant}`}
      data-ad-state={adStatus}
      className={`${outerSpacing} ${className || ''}`.trim()}
    >
      <div className={clsSafeBoxClass}>
        <span className="mb-1.5 text-[10px] font-medium uppercase tracking-widest text-[#0A1633]/45 select-none">
          {label}
        </span>
        <ins
          ref={insRef}
          className="adsbygoogle block w-full"
          data-ad-client={resolvedClient}
          data-ad-slot={resolvedSlotId}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    </aside>
  );
};

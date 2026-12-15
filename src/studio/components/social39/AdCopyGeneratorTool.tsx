import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Megaphone } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './social39Export';

interface AdVariant {
  id: number;
  framework: string;
  headline: string;
  primaryText: string;
  cta: string;
}

export const AdCopyGeneratorTool: React.FC = () => {
  const [product, setProduct] = useState<string>('AeroFit Smart Water Bottle');
  const [audience, setAudience] = useState<string>('Busy remote professionals');
  const [offer, setOffer] = useState<string>('25% off + free shipping today');
  const [copiedId, setCopiedId] = useState<number | 'all' | null>(null);

  const variants = useMemo<AdVariant[]>(() => {
    const p = product.trim() || 'Your Product';
    const a = audience.trim() || 'modern customers';
    const o = offer.trim() || 'an exclusive launch discount';

    return [
      {
        id: 1,
        framework: 'Problem – Agitate – Solve (PAS)',
        headline: `${p} Built for ${a}`,
        primaryText: `Tired of wasting time on clunky workarounds? ${a} are switching to ${p} for effortless everyday performance without the usual hassle. Claim ${o} and experience the upgrade immediately.`,
        cta: 'Claim Your Offer Now',
      },
      {
        id: 2,
        framework: 'Direct Benefit & Proof',
        headline: `Upgrade Faster With ${p}`,
        primaryText: `Designed specifically for ${a}, ${p} delivers reliable results from day one. Simple setup, clean design, and zero guesswork. Get started now and enjoy ${o}.`,
        cta: 'Shop Now & Save',
      },
      {
        id: 3,
        framework: 'Offer-Led Urgency',
        headline: `${o} — ${p}`,
        primaryText: `Attention ${a}: for a limited time, grab ${p} with ${o}. Don't wait until stock runs out — tap below to lock in your deal before the window closes.`,
        cta: 'Unlock Limited Deal',
      },
    ];
  }, [product, audience, offer]);

  const formatVariant = (v: AdVariant) =>
    [
      `[Ad Variant ${v.id} — ${v.framework}]`,
      `Headline (${v.headline.length} chars): ${v.headline}`,
      `Primary Text (${v.primaryText.length} chars): ${v.primaryText}`,
      `CTA (${v.cta.length} chars): ${v.cta}`,
    ].join('\n');

  const exportText = useMemo(
    () => variants.map(formatVariant).join('\n\n------------------------------------\n\n'),
    [variants],
  );

  const handleCopyOne = async (v: AdVariant) => {
    const ok = await copyTextToClipboard(formatVariant(v));
    if (ok) setCopiedId(v.id);
  };

  const handleCopyAll = async () => {
    const ok = await copyTextToClipboard(exportText);
    if (ok) setCopiedId('all');
  };

  const handleDownload = () => {
    downloadTextFile('ad-copy-variants.txt', exportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-indigo-600" />
            Ad Copy Generator (Headline + Primary Text + CTA)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Enter your product, target audience, and offer to generate 3 structured ad copy variants with live character counts.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="ad-product" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Product / Service
            </label>
            <input
              id="ad-product"
              type="text"
              value={product}
              onChange={(e) => {
                setProduct(e.target.value);
                setCopiedId(null);
              }}
              placeholder="e.g. CloudSync Accounting"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="ad-audience" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Target Audience
            </label>
            <input
              id="ad-audience"
              type="text"
              value={audience}
              onChange={(e) => {
                setAudience(e.target.value);
                setCopiedId(null);
              }}
              placeholder="e.g. Freelance designers"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="ad-offer" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Special Offer / Hook
            </label>
            <input
              id="ad-offer"
              type="text"
              value={offer}
              onChange={(e) => {
                setOffer(e.target.value);
                setCopiedId(null);
              }}
              placeholder="e.g. 14-day free trial"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleCopyAll}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
          >
            {copiedId === 'all' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copiedId === 'all' ? 'Copied All 3' : 'Copy All'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
          >
            <Download className="w-4 h-4" />
            Download .txt
          </button>
        </div>

        <div className="space-y-4">
          {variants.map((v) => (
            <div
              key={v.id}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wide text-indigo-700">
                  Ad Variant {v.id} — {v.framework}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyOne(v)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-700"
                >
                  {copiedId === v.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedId === v.id ? 'Copied' : 'Copy Variant'}
                </button>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                <div className="rounded-lg border border-slate-200 bg-white p-3">
                  <div className="flex items-center justify-between text-[11px] font-bold uppercase text-slate-500 mb-1">
                    <span>Headline</span>
                    <span className="font-mono text-indigo-700">{v.headline.length} chars</span>
                  </div>
                  <p className="text-sm font-extrabold text-slate-900">{v.headline}</p>
                </div>

                <div className="rounded-lg border border-slate-200 bg-white p-3">
                  <div className="flex items-center justify-between text-[11px] font-bold uppercase text-slate-500 mb-1">
                    <span>Primary Text</span>
                    <span className="font-mono text-indigo-700">{v.primaryText.length} chars</span>
                  </div>
                  <p className="text-sm text-slate-800 leading-relaxed">{v.primaryText}</p>
                </div>

                <div className="rounded-lg border border-indigo-200 bg-indigo-50/70 p-3 flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold uppercase text-indigo-700 block">Call to Action (CTA)</span>
                    <span className="text-sm font-extrabold text-indigo-950">{v.cta}</span>
                  </div>
                  <span className="text-[11px] font-mono font-semibold text-indigo-700">{v.cta.length} chars</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

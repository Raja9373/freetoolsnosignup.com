import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, MousePointerClick } from 'lucide-react';
import { copyTextToClipboard, downloadTextFile } from './social39Export';

type CtaGoal = 'Buy' | 'Signup' | 'Download';

interface CtaItem {
  id: number;
  lengthType: 'Short' | 'Long';
  text: string;
}

const GOALS: CtaGoal[] = ['Buy', 'Signup', 'Download'];

export const CtaGeneratorTool: React.FC = () => {
  const [goal, setGoal] = useState<CtaGoal>('Buy');
  const [product, setProduct] = useState<string>('SEO Checklist Pro');
  const [copiedId, setCopiedId] = useState<number | 'all' | null>(null);

  const ctas = useMemo<CtaItem[]>(() => {
    const p = product.trim() || 'Our Product';

    const byGoal: Record<CtaGoal, Array<{ lengthType: 'Short' | 'Long'; text: string }>> = {
      Buy: [
        { lengthType: 'Short', text: `Buy ${p} Now` },
        { lengthType: 'Short', text: `Get ${p} Today` },
        { lengthType: 'Short', text: `Order ${p}` },
        { lengthType: 'Short', text: `Shop ${p}` },
        { lengthType: 'Short', text: `Claim ${p}` },
        { lengthType: 'Long', text: `Unlock instant access to ${p} and start seeing results today.` },
        { lengthType: 'Long', text: `Order ${p} now — upgrade your workflow in minutes with zero guesswork.` },
        { lengthType: 'Long', text: `Ready for better outcomes? Add ${p} to your cart and get started right away.` },
        { lengthType: 'Long', text: `Grab your copy of ${p} today before the current offer ends.` },
        { lengthType: 'Long', text: `Invest in ${p} now and save hours every week from day one.` },
      ],
      Signup: [
        { lengthType: 'Short', text: `Join ${p} Free` },
        { lengthType: 'Short', text: `Start Free Trial` },
        { lengthType: 'Short', text: `Sign Up for ${p}` },
        { lengthType: 'Short', text: `Create Free Account` },
        { lengthType: 'Short', text: `Get Early Access` },
        { lengthType: 'Long', text: `Create your free ${p} account in under 60 seconds — no credit card required.` },
        { lengthType: 'Long', text: `Sign up for ${p} today and unlock practical tools built to save you time.` },
        { lengthType: 'Long', text: `Join thousands already using ${p} — reserve your free spot now.` },
        { lengthType: 'Long', text: `Start your free ${p} membership and get immediate access to all templates.` },
        { lengthType: 'Long', text: `Enter your email to activate ${p} and receive weekly insider updates.` },
      ],
      Download: [
        { lengthType: 'Short', text: `Download ${p}` },
        { lengthType: 'Short', text: `Get Free Copy` },
        { lengthType: 'Short', text: `Grab ${p} Now` },
        { lengthType: 'Short', text: `Save Your Copy` },
        { lengthType: 'Short', text: `Instant Download` },
        { lengthType: 'Long', text: `Download ${p} free right now and put the step-by-step framework to work.` },
        { lengthType: 'Long', text: `Get your instant copy of ${p} — ready to use in under a minute.` },
        { lengthType: 'Long', text: `Tap below to download ${p} and keep this practical reference at your fingertips.` },
        { lengthType: 'Long', text: `Claim your free ${p} download today with zero signup friction.` },
        { lengthType: 'Long', text: `Download the complete ${p} pack and start applying it on your next project.` },
      ],
    };

    return byGoal[goal].map((item, idx) => ({
      id: idx + 1,
      lengthType: item.lengthType,
      text: item.text,
    }));
  }, [goal, product]);

  const exportText = useMemo(
    () =>
      [
        `Call-to-Action (CTA) Copy — Goal: ${goal} | Product: ${product.trim() || 'Product'}`,
        '========================================================================',
        ...ctas.map((c) => `${c.id}. [${c.lengthType}] ${c.text}`),
      ].join('\n'),
    [ctas, goal, product],
  );

  const handleCopyOne = async (item: CtaItem) => {
    const ok = await copyTextToClipboard(item.text);
    if (ok) setCopiedId(item.id);
  };

  const handleCopyAll = async () => {
    const ok = await copyTextToClipboard(exportText);
    if (ok) setCopiedId('all');
  };

  const handleDownload = () => {
    downloadTextFile(`cta-${goal.toLowerCase()}.txt`, exportText);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <MousePointerClick className="w-5 h-5 text-indigo-600" />
            Call-to-Action (CTA) Generator
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Select your conversion goal (Buy, Signup, or Download) and product to generate 10 Short button CTAs and Long banner CTAs.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
          <div>
            <span className="block text-xs font-semibold uppercase text-slate-600 mb-1">Conversion Goal</span>
            <div className="grid grid-cols-3 gap-2">
              {GOALS.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => {
                    setGoal(g);
                    setCopiedId(null);
                  }}
                  className={`rounded-xl py-2 px-3 text-xs font-bold border transition-colors ${
                    goal === g
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label htmlFor="cta-product" className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Product / Lead Magnet / Offer
            </label>
            <input
              id="cta-product"
              type="text"
              value={product}
              onChange={(e) => {
                setProduct(e.target.value);
                setCopiedId(null);
              }}
              placeholder="e.g. SEO Checklist Pro, Fitness App"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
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
            {copiedId === 'all' ? 'Copied All 10' : 'Copy All 10'}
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(['Short', 'Long'] as const).map((group) => (
            <div key={group} className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                {group === 'Short' ? 'Short Button CTAs (5)' : 'Long Banner / Section CTAs (5)'}
              </h3>
              {ctas
                .filter((c) => c.lengthType === group)
                .map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 flex items-center justify-between gap-3"
                  >
                    <div className="space-y-0.5">
                      <p className="text-sm font-bold text-slate-900">{item.text}</p>
                      <span className="text-[11px] font-mono text-slate-500">{item.text.length} chars</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyOne(item)}
                      className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800 hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-700"
                    >
                      {copiedId === item.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedId === item.id ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

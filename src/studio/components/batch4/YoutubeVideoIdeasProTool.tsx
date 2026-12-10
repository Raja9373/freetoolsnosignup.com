import React, { useMemo, useState } from 'react';
import { Check, Copy, RefreshCw, Sparkles, Youtube } from 'lucide-react';

type AudienceGroup = 'Kids' | 'Teens' | 'Adults';

interface VideoIdeaCard {
  title: string;
  reason: string;
  viewsEstimate: string;
  thumbnailIdea: string;
}

const NICHE_SPECIFIC_IDEAS: Record<string, VideoIdeaCard[]> = {
  finance: [
    {
      title: 'How ₹500 Monthly SIP Becomes ₹1 Crore — Real Math Explained',
      reason: 'High-intent compounding & SIP searches bring evergreen traffic year-round.',
      viewsEstimate: '120K – 350K est. views',
      thumbnailIdea: 'Bold arrow from "₹500" coin stack to glowing "₹1 CRORE" text + surprised face.',
    },
    {
      title: '7 Hidden Money Traps Keeping Most Adults Broke in Their 20s & 30s',
      reason: 'Curiosity + relatable everyday spending mistakes drives strong click-through rates.',
      viewsEstimate: '90K – 240K est. views',
      thumbnailIdea: 'Wallet leaking coins over red warning banner "STOP DOING THIS".',
    },
    {
      title: 'Salary Just Credited? Use This 10-Minute 50/30/20 Money Routine',
      reason: 'Actionable payday routines earn high saves, shares, and repeat views.',
      viewsEstimate: '70K – 180K est. views',
      thumbnailIdea: 'Clean 3-bucket pie graphic (50% / 30% / 20%) next to smartphone payday alert.',
    },
    {
      title: 'Index Funds vs Mutual Funds vs FDs — Which Wins Over 15 Years?',
      reason: 'Side-by-side comparison videos dominate search when viewers compare investments.',
      viewsEstimate: '85K – 210K est. views',
      thumbnailIdea: 'Three bar charts racing upward with gold trophy on the winning bar.',
    },
    {
      title: 'How I Cut My Monthly Expenses by 30% Without Feeling Deprived',
      reason: 'Personal case-study framing feels authentic and drives high watch retention.',
      viewsEstimate: '60K – 150K est. views',
      thumbnailIdea: 'Before/After receipt comparison: "$1,400" crossed out -> "$980".',
    },
    {
      title: 'Credit Card Rules Banks Hope You Never Learn',
      reason: 'Insider-style consumer finance hooks generate high curiosity and comments.',
      viewsEstimate: '110K – 300K est. views',
      thumbnailIdea: 'Macro shot of a sleek black card + red circle highlight on hidden fee text.',
    },
    {
      title: 'Emergency Fund Blueprint: Exactly How Much Cash You Need Today',
      reason: 'Practical checklist titles solve an urgent anxiety viewers actively search.',
      viewsEstimate: '55K – 140K est. views',
      thumbnailIdea: 'Safe box / umbrella shield with big bold "6 MONTHS?" text.',
    },
    {
      title: 'Tax-Saving Mistakes Costing Salaried Workers Thousands Every Year',
      reason: 'Seasonal & year-round search demand around legal deductions.',
      viewsEstimate: '75K – 220K est. views',
      thumbnailIdea: 'Tax form with big red X over missed deduction box + calculator.',
    },
    {
      title: 'Zero to First $10,000 Invested: Honest Step-by-Step Timeline',
      reason: 'Milestone storytelling keeps viewers watching through every stage.',
      viewsEstimate: '95K – 260K est. views',
      thumbnailIdea: 'Clean timeline stair-step ending at "$10K" green badge.',
    },
    {
      title: 'Renting vs Buying a House in 2026: Real Calculator Breakdown',
      reason: 'Evergreen debate triggers passionate comments, boosting YouTube algorithm reach.',
      viewsEstimate: '130K – 400K est. views',
      thumbnailIdea: 'Split screen: "RENT" key vs "BUY" house key with big question mark.',
    },
  ],
  tech: [
    {
      title: '10 Free Browser & AI Tools That Save 5 Hours Every Week',
      reason: 'Listicles of genuinely free tools get massive bookmarks and shares.',
      viewsEstimate: '100K – 320K est. views',
      thumbnailIdea: 'Glowing laptop screen with 3 crisp app icons + "100% FREE" gold badge.',
    },
    {
      title: 'Change These 7 Phone Settings Immediately for 2x Battery & Privacy',
      reason: 'Immediate utility hooks entice smartphone owners across every demographic.',
      viewsEstimate: '150K – 450K est. views',
      thumbnailIdea: 'Phone battery icon jumping from red 18% to green 100% + gear icon.',
    },
    {
      title: 'Budget Laptop vs Flagship Laptop — Can You Actually Tell the Difference?',
      reason: 'Value-for-money comparisons convert browsers into loyal subscribers.',
      viewsEstimate: '80K – 210K est. views',
      thumbnailIdea: 'Two laptops side by side: "$450" vs "$1,800" with shocked reaction.',
    },
    {
      title: 'How to Build Your First Real App Without Writing Complex Code',
      reason: 'Beginner-friendly step-by-step builds earn ultra-high average view duration.',
      viewsEstimate: '65K – 175K est. views',
      thumbnailIdea: 'Clean app UI floating out of a laptop with "IN 15 MIN" badge.',
    },
    {
      title: 'My Minimalist Desk Setup for Maximum Focus (Every Item Tested)',
      reason: 'Desk tour & gear review videos consistently attract sponsor-ready audiences.',
      viewsEstimate: '90K – 240K est. views',
      thumbnailIdea: 'Warm moody wide shot of tidy desk setup + subtle purple/gold lighting.',
    },
    {
      title: 'Why Everyone Is Switching From Expensive Apps to These Free Alternatives',
      reason: 'Subscription fatigue is trending; viewers love cancelling paid bills.',
      viewsEstimate: '110K – 280K est. views',
      thumbnailIdea: 'Red "$29/mo" price tag torn in half next to green "$0" stamp.',
    },
    {
      title: 'I Tested Cheap Gadgets Under $25 — Only 3 Were Worth It',
      reason: 'Honest curation + "only 3 passed" tension creates massive curiosity.',
      viewsEstimate: '140K – 380K est. views',
      thumbnailIdea: 'Pile of 5 boxed gadgets with green checkmarks on 3 and red X on 2.',
    },
    {
      title: 'Wi-Fi Slow in Your Room? Fix It in 5 Minutes Without Buying Anything',
      reason: 'High search intent for solving annoying daily internet slowdowns.',
      viewsEstimate: '95K – 250K est. views',
      thumbnailIdea: 'Wi-Fi signal bars jumping from 1 bar to full 4 bars over router.',
    },
    {
      title: 'How Hackers Actually Steal Accounts (And 4 Simple Ways to Block Them)',
      reason: 'Practical digital safety storytelling resonates strongly with families & pros.',
      viewsEstimate: '85K – 230K est. views',
      thumbnailIdea: 'Padlock icon glowing bright emerald next to warning alert pop-up.',
    },
    {
      title: '5 Keyboard Shortcuts & Hidden Features Even Power Users Miss',
      reason: 'Short punchy productivity tips convert viewers into repeat binge-watchers.',
      viewsEstimate: '70K – 190K est. views',
      thumbnailIdea: 'Clean close-up of mechanical keyboard with highlighted gold keycap.',
    },
  ],
  fitness: [
    {
      title: '20-Minute Full Body Workout at Home (Zero Equipment Needed)',
      reason: 'Follow-along no-equipment workouts earn massive replay & playlist saves.',
      viewsEstimate: '150K – 500K est. views',
      thumbnailIdea: 'Clean timer "20:00" + athletic pose on yoga mat in bright room.',
    },
    {
      title: 'Why You’re Not Losing Belly Fat (5 Honest Fixes That Actually Work)',
      reason: 'Addresses the #1 most searched fitness frustration with science-backed clarity.',
      viewsEstimate: '120K – 350K est. views',
      thumbnailIdea: 'High-contrast split: confused pose vs confident fit posture + "5 FIXES".',
    },
    {
      title: 'High-Protein Vegetarian Meals Under 10 Minutes (Exact Macros)',
      reason: 'Fast budget-friendly protein recipes get heavily shared on WhatsApp & IG.',
      viewsEstimate: '95K – 270K est. views',
      thumbnailIdea: 'Vibrant protein bowl closeup with bold "42g PROTEIN · 10 MIN" tag.',
    },
    {
      title: 'Fix Rounded Shoulders & Desk Posture in 8 Minutes a Day',
      reason: 'Remote workers and students constantly search quick neck/back relief.',
      viewsEstimate: '110K – 310K est. views',
      thumbnailIdea: 'Side silhouette posture comparison: hunched red spine vs tall green spine.',
    },
    {
      title: '10,000 Steps vs 30 Minutes Running — Which Burns More Fat Safely?',
      reason: 'Direct comparison format wins both search traffic and home-feed clicks.',
      viewsEstimate: '130K – 340K est. views',
      thumbnailIdea: 'Sneaker on treadmill vs outdoor footpath with calorie meter.',
    },
    {
      title: 'Beginner Gym Guide: Exact 3-Day Split With Proper Form Cues',
      reason: 'Removes gym anxiety for beginners searching step-by-step routines.',
      viewsEstimate: '80K – 220K est. views',
      thumbnailIdea: 'Dumbbells + clean checklist overlay "DAY 1 · DAY 2 · DAY 3".',
    },
    {
      title: 'What Happens to Your Body If You Quit Added Sugar for 14 Days',
      reason: 'Time-bound health challenges have proven viral click appeal.',
      viewsEstimate: '180K – 550K est. views',
      thumbnailIdea: 'Half donut/soda crossed out vs glowing energetic portrait + "14 DAYS".',
    },
    {
      title: '3 Warm-Up Stretches Before Every Run to Stop Knee Pain',
      reason: 'Pain-prevention tutorials build deep audience trust and long-term subscribers.',
      viewsEstimate: '75K – 190K est. views',
      thumbnailIdea: 'Runner stretching with green highlight on knee joint + "NO PAIN".',
    },
    {
      title: 'I Tracked My Protein & Sleep for 30 Days — Unexpected Results',
      reason: 'Self-experiment storytelling outperforms generic advice every time.',
      viewsEstimate: '100K – 280K est. views',
      thumbnailIdea: 'Before/After energy & physique split with "DAY 1 vs DAY 30".',
    },
    {
      title: 'Morning vs Evening Workouts: What Science Says for Strength & Fat Loss',
      reason: 'Settles a daily scheduling question every active viewer wonders about.',
      viewsEstimate: '70K – 180K est. views',
      thumbnailIdea: 'Sun icon "6 AM" vs Moon icon "7 PM" over gym kettlebell.',
    },
  ],
};

function buildDynamicIdeas(nicheRaw: string, audience: AudienceGroup): VideoIdeaCard[] {
  const cleanNiche = nicheRaw.trim() || 'Productivity';
  const capNiche = cleanNiche.charAt(0).toUpperCase() + cleanNiche.slice(1);
  const lower = cleanNiche.toLowerCase();

  // Check if niche maps closely to curated clusters
  if (lower.includes('finance') || lower.includes('money') || lower.includes('invest') || lower.includes('crypto')) {
    return NICHE_SPECIFIC_IDEAS.finance.map((item) => ({
      ...item,
      reason: `[${audience}] ${item.reason}`,
    }));
  }
  if (lower.includes('tech') || lower.includes('ai') || lower.includes('coding') || lower.includes('app')) {
    return NICHE_SPECIFIC_IDEAS.tech.map((item) => ({
      ...item,
      reason: `[${audience}] ${item.reason}`,
    }));
  }
  if (lower.includes('fit') || lower.includes('gym') || lower.includes('health') || lower.includes('workout')) {
    return NICHE_SPECIFIC_IDEAS.fitness.map((item) => ({
      ...item,
      reason: `[${audience}] ${item.reason}`,
    }));
  }

  const audTone =
    audience === 'Kids'
      ? { level: 'Fun & Easy', tag: 'For Young Beginners', views: '110K – 320K' }
      : audience === 'Teens'
      ? { level: 'Fast-Paced', tag: 'Challenge & Hacks', views: '95K – 280K' }
      : { level: 'Practical Deep-Dive', tag: 'Real Results', views: '80K – 240K' };

  return [
    {
      title: `7 Beginner Mistakes in ${capNiche} (And How to Fix Them Fast)`,
      reason: `"Mistakes" angles trigger loss-aversion clicks from ${audience.toLowerCase()} learning ${cleanNiche}.`,
      viewsEstimate: `${audTone.views} est. views`,
      thumbnailIdea: `Red "STOP!" badge next to common ${capNiche} error + clean green fix.`,
    },
    {
      title: `${capNiche} 101: Everything You Need to Know in 12 Minutes`,
      reason: `Complete ${audTone.level} crash courses rank in YouTube Search for years.`,
      viewsEstimate: `${audTone.views} est. views`,
      thumbnailIdea: `Bold "${capNiche.toUpperCase()} GUIDE" header with 3 numbered icons.`,
    },
    {
      title: `I Tried ${capNiche} Every Day for 30 Days — Honest Results`,
      reason: `30-day transformation challenges hold high viewer retention through the reveal.`,
      viewsEstimate: '130K – 390K est. views',
      thumbnailIdea: `Split frame: "DAY 1" confused vs "DAY 30" amazed with progress arrow.`,
    },
    {
      title: `Cheap vs Expensive ${capNiche}: Is Pro Gear Worth It for ${audience}?`,
      reason: `Price vs value tests attract viewers right before they make a buying decision.`,
      viewsEstimate: '90K – 250K est. views',
      thumbnailIdea: `Side-by-side "$15" budget item vs "$300" pro version + VS badge.`,
    },
    {
      title: `5 Free ${capNiche} Tools & Resources Nobody Talks About`,
      reason: `Hidden-gem resource lists generate huge saves and shares among ${audience.toLowerCase()}.`,
      viewsEstimate: '75K – 210K est. views',
      thumbnailIdea: `Glowing treasure-chest/folder effect + "100% FREE" sticker.`,
    },
    {
      title: `How to Start ${capNiche} From Zero With Almost No Budget`,
      reason: `Zero-barrier starter roadmaps capture the widest possible beginner audience.`,
      viewsEstimate: '100K – 290K est. views',
      thumbnailIdea: `Upward arrow starting from "$0" step to "PRO" milestone.`,
    },
    {
      title: `${capNiche} Hacks That Actually Work (Tested Live!)`,
      reason: `${audTone.tag} myth-busting builds credibility and sparks active comment debates.`,
      viewsEstimate: '85K – 230K est. views',
      thumbnailIdea: `Reaction face testing a hack with giant "WORKS?!" label.`,
    },
    {
      title: `A Realistic Day in the Life Practicing ${capNiche}`,
      reason: `Relatable routine vlogs strengthen personal connection and subscriber loyalty.`,
      viewsEstimate: '55K – 150K est. views',
      thumbnailIdea: `Warm candid desk/action photo with clean timestamp "6:30 AM".`,
    },
    {
      title: `My Exact Step-by-Step ${capNiche} Setup & Workflow for 2026`,
      reason: `Touring your exact system answers frequent viewer questions in one video.`,
      viewsEstimate: '65K – 170K est. views',
      thumbnailIdea: `Overhead flatlay or clean workspace shot with labeled callout arrows.`,
    },
    {
      title: `Why 90% of People Quit ${capNiche} — And How to Stay Consistent`,
      reason: `Mindset + tactical systems resonate deeply with viewers feeling stuck.`,
      viewsEstimate: '95K – 260K est. views',
      thumbnailIdea: `Bold graphic chart dropping at "WEEK 2" with glowing "TOP 10%" path.`,
    },
  ];
}

export const YoutubeVideoIdeasProTool: React.FC = () => {
  const [niche, setNiche] = useState('finance');
  const [audience, setAudience] = useState<AudienceGroup>('Adults');
  const [seed, setSeed] = useState(0);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const ideas = useMemo(() => {
    const base = buildDynamicIdeas(niche, audience);
    return base.map((_, idx) => base[(idx + seed) % base.length]);
  }, [niche, audience, seed]);

  const handleCopy = async (idx: number, idea: VideoIdeaCard) => {
    const text = `Title: ${idea.title}\nWhy It Works: ${idea.reason}\nViews Potential: ${idea.viewsEstimate}\nThumbnail Idea: ${idea.thumbnailIdea}`;
    await navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1400);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#FAF8F3] p-4 rounded-xl border border-[#0A1633]/10">
        <label className="block text-xs sm:col-span-2">
          <span className="font-semibold text-[#0A1633]">Channel Niche / Topic</span>
          <input
            type="text"
            value={niche}
            onChange={(e) => setNiche(e.target.value)}
            placeholder="e.g. finance, tech, fitness, cooking, gaming, study..."
            className="mt-1 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
          />
        </label>

        <label className="block text-xs">
          <span className="font-semibold text-[#0A1633]">Target Audience</span>
          <select
            value={audience}
            onChange={(e) => setAudience(e.target.value as AudienceGroup)}
            className="mt-1 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
          >
            {(['Kids', 'Teens', 'Adults'] as const).map((aud) => (
              <option key={aud} value={aud}>{aud}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setSeed((s) => s + 1)}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-white font-semibold text-sm cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-[#E5C158]" />
          <span>Generate 10 Video Ideas</span>
        </button>
        <button
          type="button"
          onClick={() => setSeed((s) => s + 3)}
          className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl border border-[#0A1633]/20 text-xs sm:text-sm font-semibold text-[#0A1633] cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Shuffle Order</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3.5">
        {ideas.map((idea, idx) => (
          <div
            key={`${idea.title}-${idx}`}
            className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3]/75 p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
          >
            <div className="space-y-2 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-red-100 text-red-700 text-[11px] font-bold">
                  <Youtube className="w-3.5 h-3.5" />
                  Idea #{idx + 1}
                </span>
                <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                  {idea.viewsEstimate}
                </span>
              </div>

              <h3 className="font-display font-bold text-base text-[#0A1633] leading-snug">
                {idea.title}
              </h3>

              <p className="text-xs sm:text-sm text-[#0A1633]/80">
                <span className="font-bold text-[#0A1633]">Why it works: </span>
                {idea.reason}
              </p>

              <p className="text-xs text-[#7C3AED] font-semibold bg-white border border-[#7C3AED]/20 rounded-lg px-3 py-1.5">
                Thumbnail Idea: {idea.thumbnailIdea}
              </p>
            </div>

            <button
              type="button"
              onClick={() => handleCopy(idx, idea)}
              className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-[#0A1633] hover:text-white border border-[#0A1633]/20 text-xs font-semibold text-[#0A1633] transition-colors cursor-pointer"
            >
              {copiedIdx === idx ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{copiedIdx === idx ? 'Copied!' : 'Copy Idea'}</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

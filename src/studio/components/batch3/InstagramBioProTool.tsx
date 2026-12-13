import React, { useMemo, useState } from 'react';
import { AlertTriangle, Check, Copy, RefreshCw, Sparkles } from 'lucide-react';

type ProfessionType = 'Influencer' | 'Business' | 'Creator' | 'Student' | 'Traveler' | 'Fitness';
type VibeType = 'Funny' | 'Professional' | 'Motivational' | 'Aesthetic';

const BIO_TEMPLATES: Record<ProfessionType, Record<VibeType, string[]>> = {
  Influencer: {
    Motivational: [
      '✨ {name} | Inspiring daily growth\n🌟 Living boldly & sharing what works\n💡 {interests}\n📩 Collabs & PR: DM me',
      '🚀 {name}\nTurning small habits into big moments\n🎯 Passionate about {interests}\n👇 Join the journey below',
      '💫 {name} | Positivity & Lifestyle\n🌱 Grow 1% better every single day\n📌 Loving: {interests}\n✉️ Brand inquiries via DM',
      '🔥 Hey, I’m {name}!\nChasing dreams & sharing honest stories\n⚡ {interests}\n🤝 Let’s connect below',
      '🌈 {name} | Daily Inspiration\n✨ Your daily reminder to keep going\n💛 {interests}\n📩 DM for partnerships',
    ],
    Funny: [
      '😂 {name} | Professional Overthinker\n☕ Powered by caffeine & good Wi-Fi\n🎭 Usually into {interests}\n📩 Sponsor my coffee habit (DM)',
      '🍕 {name} | CEO of Good Vibes\n🙃 I post things so my mom knows I’m alive\n✨ {interests}\n👇 Follow before I get famous',
      '😎 {name}\nDoing my best (results may vary)\n🍿 Fan of {interests}\n📧 Business inquiries: send snacks',
      '🤪 {name} | Part-time Influencer\nFull-time nap enthusiast 😴\n🔥 {interests}\n📩 Collabs open!',
      '🙃 Welcome to {name}’s chaotic corner\nWarning: high levels of {interests}\n💬 Say hi in DMs!',
    ],
    Professional: [
      '✨ {name} | Digital Creator & Influencer\n🤝 Brand Storytelling & Authentic Reviews\n📌 Focus: {interests}\n📩 Collabs: DM or Email',
      '💼 {name} | Lifestyle & Brand Partner\n📈 Helping brands connect with real audiences\n🔹 {interests}\n✉️ Bookings open',
      '🌐 {name} | Content Partner\nTrusted voices, real community impact\n⚡ {interests}\n👇 Media kit & links below',
      '🎙️ {name} | Featured Creator\nCurating quality finds in {interests}\n📩 Inquiries welcome via DM',
      '✅ {name} | Verified Lifestyle Voice\nSharing trusted picks for {interests}\n🔗 Links & collabs below',
    ],
    Aesthetic: [
      '🕊️ {name}\nsoft mornings · golden light · slow living\n🌿 {interests}\n✨ curated daily moments',
      '🌙 {name} | visual diary\nfinding poetry in {interests}\n🤎 aesthetics & calm energy\n🔗 links below',
      '☁️ {name}\nminimalist soul · sunlit frames\n🍵 {interests}\n✉️ dm for collabs',
      '🪷 {name}\ncrafting calm stories in a loud world\n📷 {interests}\n🤍 stay awhile',
      '✨ {name} | warm tones & quiet dreams\n🕯️ {interests}\n↓ explore my space',
    ],
  },
  Business: {
    Professional: [
      '🏢 {name} | Solutions That Scale\n✅ Trusted quality & fast support\n🔹 {interests}\n👇 Book a free consultation',
      '💼 {name} | Official Page\nHelping clients succeed with {interests}\n📈 Results-driven service\n📩 DM us today',
      '🚀 {name}\nBuilding smarter solutions for modern teams\n⚙️ Expertise: {interests}\n🔗 Visit our site below',
      '✅ {name} | Quality First\nServing happy customers worldwide 🌍\n💡 {interests}\n📞 Tap link to order',
      '📊 {name} | Growth & Strategy\nTurning ideas into measurable revenue\n💼 {interests}\n✉️ Message for quotes',
    ],
    Motivational: [
      '🚀 {name} | Built From Scratch\nDream big, execute daily, serve with heart\n💡 {interests}\n👇 Shop & connect',
      '🌟 {name}\nEmpowering your next big milestone\n🔥 Driven by {interests}\n📩 Let’s build together',
      '💪 {name} | Small Business, Big Vision\nEvery order supports a real dream\n✨ {interests}\n👇 Explore below',
      '⚡ {name}\nRaising the bar in {interests}\n🏆 Excellence in every detail\n🔗 Start today',
      '🌱 {name} | Growing Together\nYour success is our mission\n📌 {interests}\n📩 DM for custom orders',
    ],
    Funny: [
      '😎 {name} | Probably Working Right Now\nWe fix problems you didn’t know you had\n☕ {interests}\n📩 DM for actual business',
      '🚀 {name}\nNo boring corporate talk — just great {interests}\n🎉 Happy clients since day one\n👇 Click the link!',
      '💼 {name}\nTaking your {interests} seriously (ourselves, not so much 😄)\n🛒 Shop below',
      '⚡ {name} | Fast Service, Zero Drama\nPowered by deadlines & espresso\n📌 {interests}\n📩 Message us!',
      '🤝 {name}\nCome for {interests}, stay for our customer memes 😂\n👇 Link below',
    ],
    Aesthetic: [
      '🤍 {name} | Modern Studio\nThoughtfully crafted {interests}\n🌿 Designed with intention\n↓ Shop the collection',
      '✨ {name}\nTimeless essentials · elevated everyday\n🕯️ {interests}\n🔗 Visit storefront',
      '🏛️ {name} | Craft & Design\nMinimal form · lasting quality\n🪴 {interests}\n📩 Inquiries via DM',
      '🌸 {name} | Boutique Brand\nCurated {interests} for calm spaces\n👇 Explore below',
      '🕊️ {name}\nSimple things done beautifully\n✨ {interests}\n🛒 New arrivals live',
    ],
  },
  Creator: {
    Motivational: [
      '🎬 {name} | Digital Creator\nCreate more, doubt less, ship every week\n💡 {interests}\n👇 Watch latest drop',
      '🔥 {name} | Storytelling & Tutorials\nHelping creators level up in {interests}\n🚀 New videos weekly',
      '⚡ {name} | Maker & Educator\nBreaking down complex {interests} simply\n📩 Collabs: DM',
      '🌟 {name}\nBuild skills that pay forever\n🎯 Focused on {interests}\n👇 Free resources below',
      '🎯 {name} | Creator Lab\nConsistency beats perfection every time\n📌 {interests}\n🔗 Subscribe below',
    ],
    Funny: [
      '🎥 {name} | Editing at 2 AM\nFilming {interests} so you don’t have to 😅\n🍿 New uploads weekly\n👇 Hit follow!',
      '🤪 {name} | Certified Content Goblin\n90% coffee, 10% {interests}\n🎬 Don’t scroll past!',
      '🎬 {name}\nI press record and hope the audio worked 🎙️\n🔥 {interests}\n📩 Collabs open',
      '😂 {name} | Creator Mode On\nOver-engineering simple {interests} tutorials\n👇 Watch the chaos',
      '☕ {name}\nMaking cool stuff about {interests} between snacks 🍪\n🔗 Links below',
    ],
    Professional: [
      '🎬 {name} | Video & Content Creator\nTutorials, deep dives & gear reviews\n🔹 {interests}\n📩 Sponsorships: DM',
      '🎙️ {name} | Creative Producer\nHigh-impact visuals for {interests}\n💼 Available for brand projects\n👇 Portfolio',
      '📱 {name} | Creator & Strategist\nPractical tips on {interests}\n📈 Weekly guides\n🔗 Link in bio',
      '✨ {name} | Media & Storytelling\nCrafting engaging stories around {interests}\n✉️ Business DM',
      '🖥️ {name} | Tech & Design Creator\nHonest insights on {interests}\n👇 Latest video live',
    ],
    Aesthetic: [
      '🎞️ {name} | frames & feelings\nvisual essays on {interests}\n🌙 slow cuts · warm palettes\n↓ watch latest',
      '📷 {name} | creative studio\nlight, shadow & {interests}\n✨ new film weekly',
      '🌿 {name}\ncrafting quiet visual stories\n🎧 {interests}\n🤍 link below',
      '🕯️ {name} | digital atelier\nexploring {interests} with calm energy\n🔗 portfolio',
      '☁️ {name} | visual notes\nartful moments in {interests}\n📩 dm for work',
    ],
  },
  Student: {
    Motivational: [
      '📚 {name} | Student & Future Builder\nLate nights now, big wins later 🚀\n🎯 Studying {interests}\n✨ Learning daily',
      '🎓 {name} | Class of ’27\nChasing A’s, skills & big goals\n💡 {interests}\n🔥 Stay focused!',
      '🌱 {name} | Lifelong Learner\nProgress > perfection every semester\n📖 {interests}\n👇 Study notes below',
      '⚡ {name} | Hustle & Study\nTurning textbooks into real projects\n💻 {interests}\n🤝 Connect with me',
      '🏆 {name} | Student Life\nBuilding tomorrow starting today\n📌 {interests}\n✨ Let’s grow!',
    ],
    Funny: [
      '😴 {name} | Running on 4 Hours of Sleep\nMajoring in {interests} & procrastination 😂\n☕ Send caffeine',
      '📚 {name} | College Survival Mode\n99 tabs open, 0 motivation 😅\n🎧 {interests}\n👇 Watch me survive',
      '🎓 {name}\nPretending to understand {interests} since freshman year 🙃\n🍕 Food > Homework',
      '😵‍💫 {name} | Exam Season Warrior\nCurrently negotiating with my alarm clock\n📖 {interests}',
      '🤓 {name}\nWill trade study notes for pizza 🍕\n✨ Into {interests}',
    ],
    Professional: [
      '🎓 {name} | Undergraduate Scholar\nFocused on {interests}\n💼 Open to internships & research\n🔗 LinkedIn & CV below',
      '💻 {name} | Student Developer & Researcher\nBuilding real projects in {interests}\n📩 Let’s connect',
      '📘 {name} | Honors Student\nPassionate about {interests} & leadership\n👇 Portfolio below',
      '🔬 {name} | STEM Student\nExploring {interests} | Campus Organizer\n✉️ Inquiries welcome',
      '📊 {name} | Business & {interests}\nAspiring analyst · Team player\n🔗 Resume link below',
    ],
    Aesthetic: [
      '📖 {name} | cozy study diary\niced matcha · library corners · {interests}\n🌿 romanticizing finals',
      '☕ {name} | campus notes\nsunlit desks & late-night {interests}\n🕯️ chasing quiet goals',
      '🎧 {name} | lo-fi & lectures\nstudying {interests} one page at a time\n☁️ studygram',
      '🌸 {name} | university days\njournaling · growth · {interests}\n🤍 gentle progress',
      '🖋️ {name}\nclean notebooks & big dreams\n📚 {interests}\n✨ stay curious',
    ],
  },
  Traveler: {
    Motivational: [
      '✈️ {name} | World Explorer\nCollect moments, not things 🌍\n🏔️ Chasing {interests}\n👇 Travel guides below',
      '🧭 {name} | Adventure Seeker\nLife begins at the edge of your comfort zone\n🌴 {interests}\n📸 Join the trip!',
      '🌍 {name} | Wander & Wonder\nEvery passport stamp tells a story\n⛰️ {interests}\n✨ Keep exploring',
      '🌅 {name} | Nomadic Spirit\nTake the trip. Buy the ticket.\n🚂 Loving {interests}\n👇 Next stop soon',
      '🎒 {name} | Solo & Free\nDiscovering hidden gems in {interests}\n💬 Ask me for tips!',
    ],
    Funny: [
      '✈️ {name} | Chronically Out of Office\nBudget says stay home, heart says {interests} 😂\n🎒 Packing again',
      '🧳 {name} | Airport Snack Inspector\nLost in another timezone 🙃\n🌴 {interests}\n📩 Sponsor my flights',
      '🗺️ {name}\nI need a six-month vacation twice a year 😅\n🏔️ {interests}\n👇 Travel fails',
      '🚀 {name} | Boarding Pass Collector\nGoogle Maps is my best friend\n🍜 {interests}',
      '😎 {name}\nCatch flights, miss mornings 🌅\n📸 {interests}\n👇 Where next?',
    ],
    Professional: [
      '🌍 {name} | Travel Writer & Photographer\nDestination guides, hotels & {interests}\n📸 30+ countries explored\n📩 Press & tourism collabs',
      '✈️ {name} | Destination Creator\nCurated itineraries for {interests}\n🎥 High-res travel storytelling\n✉️ Business inquiries',
      '🗺️ {name} | Adventure Journalist\nDocumenting culture, nature & {interests}\n👇 Read latest guide',
      '🏔️ {name} | Boutique Travel Curator\nLuxury & eco escapes · {interests}\n🔗 Travel planner below',
      '📷 {name} | Visual Explorer\nPartnering with tourism boards worldwide\n🌴 {interests}\n📩 DM',
    ],
    Aesthetic: [
      '🌊 {name} | golden hour chaser\nsalt air · film frames · {interests}\n🕊️ currently roaming',
      '🌅 {name} | postcards from afar\nslow mornings in {interests}\n🎞️ 35mm travel notes',
      '🌴 {name}\nchasing sunsets & ocean tides\n🧭 {interests}\n✨ wander softly',
      '⛰️ {name} | alpine & coastal\nquiet horizons · {interests}\n🤍 find beauty everywhere',
      '🚂 {name} | window seat views\ncoffee stops & {interests}\n↓ travel journal',
    ],
  },
  Fitness: {
    Motivational: [
      '💪 {name} | Fitness Coach\nHelping you get stronger every day\n🏋️ Focus: {interests}\n📩 DM for coaching',
      '🔥 {name} | Train Hard, Stay Humble\nDiscipline builds what motivation starts\n⚡ {interests}\n👇 Free workout plan',
      '🏆 {name} | Strength & Conditioning\nNo shortcuts — just daily reps\n🥗 {interests}\n📲 1-on-1 coaching open',
      '💥 {name} | Transform Your Habits\nStronger body, sharper mind\n🏃 {interests}\n📩 Start this week!',
      '✅ {name} | Certified Trainer\nYour only competition is yesterday’s you\n💪 {interests}\n🔗 Programs below',
    ],
    Funny: [
      '🏋️ {name} | Lifting Heavy So Pizza Doesn’t Count\nCardio? Is that Spanish? 😂\n💪 {interests}\n📩 DM for gains',
      '🥤 {name} | Powered by Protein & Soreness\nCurrently regretting leg day 😅\n🔥 {interests}',
      '💪 {name} | Gym Rat With Wi-Fi\nChecking the mirror between sets 👀\n🍗 {interests}\n👇 Workout clips',
      '😂 {name} | Fitness & Fries\nTraining hard so I can carry all the groceries in one trip\n⚡ {interests}',
      '🏃 {name}\nI workout because I really like food 🍔\n💪 {interests}\n📩 Join my sessions',
    ],
    Professional: [
      '🏋️ {name} | Certified Personal Trainer\nEvidence-based training & nutrition\n📊 Specializing in {interests}\n📩 DM "COACH" to apply',
      '🥗 {name} | Performance & Nutrition Coach\nSustainable fat loss & strength plans\n✅ {interests}\n🔗 Book discovery call',
      '🩺 {name} | Mobility & Strength Specialist\nPain-free movement for busy adults\n💪 {interests}\n👇 Client results',
      '🏆 {name} | Athletic Conditioning\nCustom programs built around your schedule\n⚡ {interests}\n✉️ Coaching inquiries',
      '📈 {name} | Online Fitness Mentor\nReal accountability · measurable progress\n🏋️ {interests}\n🔗 Apply below',
    ],
    Aesthetic: [
      '🌿 {name} | mindful movement\nsunrise runs · pilates · {interests}\n🍵 balanced strength',
      '🤍 {name} | wellness & form\nmoving with grace and consistency\n🧘 {interests}\n✨ daily flow',
      '☀️ {name} | clean energy\nmorning miles · nourishing {interests}\n🕊️ strong & calm',
      '🏋️‍♀️ {name} | studio diary\nminimalist fitness · {interests}\n🌸 progress in silence',
      '💧 {name}\nhydrate · stretch · lift · repeat\n⚡ {interests}\n↓ routine',
    ],
  },
};

function trimAtBoundary(text: string, maxLen: number): string {
  if (maxLen <= 0) return '';
  if (text.length <= maxLen) return text;
  const sliced = text.slice(0, maxLen).trim();
  const lastComma = sliced.lastIndexOf(',');
  if (lastComma >= Math.floor(maxLen * 0.45)) {
    return sliced.slice(0, lastComma).trim();
  }
  const lastSpace = sliced.lastIndexOf(' ');
  if (lastSpace >= Math.floor(maxLen * 0.5)) {
    return sliced.slice(0, lastSpace).trim();
  }
  return sliced;
}

function fitBioUnder150(template: string, rawName: string, rawInterests: string): string {
  const MAX_LEN = 148;
  const cleanName = trimAtBoundary(rawName.trim() || 'Alex', 26);
  const cleanInterests = rawInterests.trim() || 'Daily Growth';

  const full = template
    .replace(/\{name\}/g, cleanName)
    .replace(/\{interests\}/g, cleanInterests);
  if (full.length <= MAX_LEN) return full;

  const baseWithoutInterests = template
    .replace(/\{name\}/g, cleanName)
    .replace(/\{interests\}/g, '');
  const budgetForInterests = Math.max(8, MAX_LEN - baseWithoutInterests.length);
  const compactInterests = trimAtBoundary(cleanInterests, budgetForInterests);
  const candidate = template
    .replace(/\{name\}/g, cleanName)
    .replace(/\{interests\}/g, compactInterests);

  if (candidate.length <= MAX_LEN) return candidate;

  // Drop trailing CTA line if template itself plus name is still tight
  const lines = candidate.split('\n');
  while (lines.length > 2 && lines.join('\n').length > MAX_LEN) {
    lines.pop();
  }
  const joined = lines.join('\n');
  return joined.length <= MAX_LEN ? joined : trimAtBoundary(joined, MAX_LEN);
}

export const InstagramBioProTool: React.FC = () => {
  const [name, setName] = useState('Aarav');
  const [profession, setProfession] = useState<ProfessionType>('Fitness');
  const [vibe, setVibe] = useState<VibeType>('Motivational');
  const [interests, setInterests] = useState('Strength Training, Clean Nutrition, Daily Mindset');
  const [variantSeed, setVariantSeed] = useState(0);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const bios = useMemo(() => {
    const pool = BIO_TEMPLATES[profession][vibe];

    return pool.map((_, idx) => {
      const shiftedIdx = (idx + variantSeed) % pool.length;
      return fitBioUnder150(pool[shiftedIdx], name, interests);
    });
  }, [name, profession, vibe, interests, variantSeed]);

  const handleCopy = async (text: string, idx: number) => {
    await navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1400);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#FAF8F3] p-4 rounded-xl border border-[#0A1633]/10">
        <label className="block text-xs">
          <span className="font-semibold text-[#0A1633]">Your Name / Brand</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Aarav, Maya Studio..."
            className="mt-1 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
          />
        </label>

        <label className="block text-xs">
          <span className="font-semibold text-[#0A1633]">Interests / Niche Focus</span>
          <input
            type="text"
            value={interests}
            onChange={(e) => setInterests(e.target.value)}
            placeholder="e.g. Strength, Coffee, Tech, Travel..."
            className="mt-1 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
          />
        </label>

        <label className="block text-xs">
          <span className="font-semibold text-[#0A1633]">Profession / Category</span>
          <select
            value={profession}
            onChange={(e) => setProfession(e.target.value as ProfessionType)}
            className="mt-1 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
          >
            {(['Influencer', 'Business', 'Creator', 'Student', 'Traveler', 'Fitness'] as const).map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </label>

        <label className="block text-xs">
          <span className="font-semibold text-[#0A1633]">Bio Vibe</span>
          <select
            value={vibe}
            onChange={(e) => setVibe(e.target.value as VibeType)}
            className="mt-1 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
          >
            {(['Motivational', 'Professional', 'Funny', 'Aesthetic'] as const).map((v) => (
              <option key={v} value={v}>{v}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setVariantSeed((s) => s + 1)}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-white font-semibold text-sm cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-[#E5C158]" />
          <span>Generate / Shuffle Bios</span>
        </button>
        <button
          type="button"
          onClick={() => setVariantSeed((s) => s + 2)}
          className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl border border-[#0A1633]/20 text-xs sm:text-sm font-semibold text-[#0A1633] cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Regenerate Order</span>
        </button>
      </div>

      {/* 5 Bio Option Cards */}
      <div className="grid grid-cols-1 gap-3 pt-2">
        {bios.map((bio, idx) => {
          const charLen = bio.length;
          const overLimit = charLen > 150;
          return (
            <div
              key={idx}
              className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3]/75 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#0A1633]/60">
                    Option {idx + 1} · {profession} ({vibe})
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold tabular-nums ${
                      overLimit ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {overLimit && <AlertTriangle className="w-3 h-3" />}
                    {charLen} / 150 chars
                  </span>
                  {overLimit && (
                    <span className="text-[11px] text-red-700 font-semibold">
                      Exceeds Instagram 150-char limit — shorten interests slightly
                    </span>
                  )}
                </div>
                <pre className="whitespace-pre-wrap font-sans text-sm text-[#0A1633] leading-relaxed">
                  {bio}
                </pre>
              </div>

              <button
                type="button"
                onClick={() => handleCopy(bio, idx)}
                className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-[#0A1633] hover:text-white border border-[#0A1633]/20 text-xs font-semibold text-[#0A1633] transition-colors cursor-pointer"
              >
                {copiedIdx === idx ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedIdx === idx ? 'Copied!' : 'Copy Bio'}</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

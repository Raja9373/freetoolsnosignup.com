import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Hash } from 'lucide-react';

type PlatformType = 'Instagram' | 'YouTube' | 'TikTok' | 'LinkedIn' | 'X';

const CATEGORY_HASHTAGS: Record<string, { aliases: string[]; tags: string[] }> = {
  fitness: {
    aliases: ['fitness', 'gym', 'workout', 'exercise', 'bodybuilding', 'yoga', 'cardio', 'weightloss'],
    tags: ['fitness', 'gym', 'workout', 'fitlife', 'fitnessmotivation', 'training', 'gymlife', 'bodybuilding', 'healthylifestyle', 'strength', 'cardio', 'muscle', 'fitfam', 'personaltrainer', 'homeworkout', 'exercise', 'wellness', 'gainz', 'active', 'strengthtraining', 'yoga', 'crossfit', 'weightloss', 'getfit', 'noexcuses', 'legday', 'fitnessgoals', 'fitjourney', 'hiit', 'nutrition'],
  },
  food: {
    aliases: ['food', 'cooking', 'recipe', 'recipes', 'vegan', 'kitchen', 'baking', 'chef', 'dinner', 'breakfast', 'biryani', 'streetfood', 'coffee'],
    tags: ['food', 'foodie', 'instafood', 'cooking', 'homemade', 'recipe', 'delicious', 'yummy', 'foodblogger', 'healthyfood', 'dinner', 'lunch', 'breakfast', 'chef', 'homecooking', 'foodphotography', 'tasty', 'streetfood', 'baking', 'dessert', 'recipes', 'mealprep', 'foodlover', 'eatfresh', 'kitchen', 'comfortfood', 'plantbased', 'vegetarian', 'veganfood', 'foodstagram'],
  },
  travel: {
    aliases: ['travel', 'trip', 'vacation', 'holiday', 'explore', 'tourism', 'beach', 'mountain', 'flight'],
    tags: ['travel', 'travelgram', 'wanderlust', 'explore', 'vacation', 'adventure', 'travelphotography', 'instatravel', 'trip', 'nature', 'travelblogger', 'tourism', 'holiday', 'roadtrip', 'solotravel', 'backpacking', 'beach', 'mountains', 'sunset', 'discover', 'passport', 'bucketlist', 'worldtraveler', 'cityscape', 'getaway', 'traveladdict', 'landscape', 'outdoor', 'journey', 'exploremore'],
  },
  fashion: {
    aliases: ['fashion', 'style', 'outfit', 'ootd', 'clothing', 'dress', 'menswear', 'streetwear'],
    tags: ['fashion', 'style', 'ootd', 'outfit', 'streetwear', 'fashionblogger', 'lookbook', 'mensfashion', 'womensfashion', 'instafashion', 'shopping', 'trendy', 'wardrobe', 'vintage', 'accessories', 'stylediary', 'minimalstyle', 'fashionstyle', 'casualwear', 'luxuryfashion', 'outfitoftheday', 'fashionista', 'design', 'apparel', 'sneakers', 'aesthetic', 'styleinspo', 'chic', 'summerstyle', 'winterwear'],
  },
  tech: {
    aliases: ['tech', 'technology', 'ai', 'coding', 'software', 'programming', 'developer', 'gadget', 'smartphone'],
    tags: ['tech', 'technology', 'ai', 'artificialintelligence', 'coding', 'programming', 'developer', 'software', 'innovation', 'gadgets', 'webdev', 'javascript', 'python', 'cybersecurity', 'cloudcomputing', 'machinelearning', 'technews', 'startup', 'automation', 'productivity', 'smartphone', 'laptop', 'uxdesign', 'futuretech', 'opensource', 'robotics', 'datascience', 'saas', 'techie', 'digital'],
  },
  music: {
    aliases: ['music', 'song', 'singer', 'guitar', 'beats', 'dj', 'hiphop', 'concert', 'audio'],
    tags: ['music', 'newmusic', 'musician', 'singer', 'songwriter', 'producer', 'beats', 'hiphop', 'popmusic', 'rock', 'guitar', 'piano', 'concert', 'livemusic', 'spotify', 'playlist', 'soundtrack', 'indiemusic', 'dj', 'studio', 'recording', 'vocals', 'remix', 'acoustic', 'cover', 'musicvideo', 'electronicmusic', 'rnb', 'rap', 'musiclover'],
  },
  gaming: {
    aliases: ['gaming', 'gamer', 'esports', 'stream', 'twitch', 'ps5', 'xbox', 'pcgaming', 'valorant', 'bgmi'],
    tags: ['gaming', 'gamer', 'esports', 'pcgaming', 'playstation', 'xbox', 'nintendo', 'streamer', 'twitch', 'gameplay', 'fps', 'rpg', 'videogames', 'gamingcommunity', 'setup', 'rgb', 'valorant', 'minecraft', 'fortnite', 'cod', 'battleRoyale', 'gamers', 'indiegame', 'livestream', 'proplayer', 'speedrun', 'clutch', 'gg', 'headshot', 'gaminglife'],
  },
  business: {
    aliases: ['business', 'startup', 'entrepreneur', 'marketing', 'seo', 'sales', 'ecommerce', 'agency'],
    tags: ['business', 'entrepreneur', 'startup', 'marketing', 'digitalmarketing', 'smallbusiness', 'branding', 'ecommerce', 'leadership', 'growth', 'strategy', 'b2b', 'sales', 'productivity', 'seo', 'contentmarketing', 'socialmedia', 'freelancer', 'ceo', 'networking', 'hustle', 'success', 'founder', 'workfromhome', 'consulting', 'passiveincome', 'management', 'brandbuilding', 'onlinebusiness', 'scale'],
  },
  photography: {
    aliases: ['photography', 'photo', 'camera', 'portrait', 'canon', 'sony', 'lightroom', 'streetphoto'],
    tags: ['photography', 'photooftheday', 'photographer', 'portrait', 'landscape', 'camera', 'lightroom', 'photoshoot', 'streetphotography', 'naturephotography', 'shotoniphone', 'dslr', 'mirrorless', 'canon', 'sonyalpha', 'bokeh', 'goldenhour', 'monochrome', 'visuals', 'creative', 'lens', 'composition', 'editing', 'colorgrading', 'sunsetlovers', 'nightphotography', 'wildlife', 'macro', 'filmphotography', 'raw'],
  },
  beauty: {
    aliases: ['beauty', 'makeup', 'skincare', 'hair', 'cosmetics', 'glow', 'nails', 'salon'],
    tags: ['beauty', 'makeup', 'skincare', 'glam', 'makeupartist', 'cosmetics', 'skincareroutine', 'glowingskin', 'lipstick', 'hairstyle', 'haircare', 'beautytips', 'selfcare', 'cleanbeauty', 'naturalbeauty', 'mua', 'eyeshadow', 'serum', 'sunscreen', 'moisturizer', 'nailart', 'tutorial', 'grwm', 'beautyblogger', 'facial', 'antiaging', 'organicbeauty', 'aesthetic', 'hydration', 'glow'],
  },
  education: {
    aliases: ['education', 'study', 'student', 'exam', 'learning', 'college', 'school', 'math', 'science'],
    tags: ['education', 'study', 'studytips', 'learning', 'studentlife', 'college', 'university', 'exams', 'studygram', 'onlinelearning', 'edtech', 'knowledge', 'science', 'mathematics', 'english', 'codingbootcamp', 'teacher', 'students', 'academic', 'productivity', 'notes', 'flashcards', 'motivation', 'scholarship', 'career', 'skills', 'reading', 'books', 'stem', 'focus'],
  },
  finance: {
    aliases: ['finance', 'investing', 'stocks', 'money', 'crypto', 'budget', 'saving', 'tax', 'wealth'],
    tags: ['finance', 'investing', 'personalfinance', 'stocks', 'stockmarket', 'money', 'wealth', 'financialfreedom', 'savingmoney', 'budgeting', 'passiveincome', 'trading', 'crypto', 'mutualfunds', 'realestateinvesting', 'fintech', 'credit', 'retirement', 'dividend', 'compoundinterest', 'taxplanning', 'entrepreneurship', 'sidehustle', 'economy', 'portfolio', 'frugal', 'debtfree', 'financialplanning', 'smartmoney', 'roi'],
  },
  motivation: {
    aliases: ['motivation', 'mindset', 'quotes', 'inspiration', 'goals', 'success', 'selfimprovement'],
    tags: ['motivation', 'mindset', 'inspiration', 'success', 'goals', 'selfimprovement', 'discipline', 'positivity', 'growthmindset', 'quotes', 'dailyinspiration', 'grind', 'focus', 'nevergiveup', 'habits', 'morningroutine', 'confidence', 'consistency', 'mentalhealth', 'hardwork', 'dreambig', 'winning', 'productivity', 'resilience', 'believe', 'leader', 'empowerment', 'balance', 'purpose', 'gratitude'],
  },
  health: {
    aliases: ['health', 'wellness', 'mentalhealth', 'sleep', 'diet', 'meditation', 'nutrition', 'doctor'],
    tags: ['health', 'wellness', 'healthy', 'nutrition', 'mentalhealth', 'mindfulness', 'meditation', 'sleep', 'selfcare', 'immunity', 'hydration', 'organic', 'plantbased', 'vitamins', 'holistic', 'longevity', 'stressrelief', 'detox', 'healing', 'balance', 'fitbody', 'healthyhabits', 'preventivecare', 'posture', 'breathwork', 'cleanliving', 'energy', 'wellbeing', 'healthyliving', 'checkup'],
  },
  art: {
    aliases: ['art', 'drawing', 'painting', 'sketch', 'illustration', 'artist', 'digitalart', 'design'],
    tags: ['art', 'artist', 'drawing', 'painting', 'illustration', 'digitalart', 'sketchbook', 'artwork', 'creative', 'design', 'watercolor', 'acrylic', 'portraitart', 'conceptart', 'fanart', 'procreate', 'gallery', 'abstractart', 'inktober', 'characterdesign', 'fineart', 'handdrawn', 'graphicdesign', 'calligraphy', 'typography', 'artcommunity', 'craft', 'studio', 'contemporaryart', 'colorpalette'],
  },
  realestate: {
    aliases: ['realestate', 'property', 'home', 'interior', 'architecture', 'house', 'apartment', 'decor'],
    tags: ['realestate', 'property', 'homedecor', 'interiordesign', 'architecture', 'dreamhome', 'househunting', 'realtor', 'luxuryhomes', 'apartment', 'mortgage', 'renovation', 'kitcheninspo', 'livingroom', 'minimalisthome', 'modernhouse', 'investmentproperty', 'firsttimehomebuyer', 'landscape', 'diyhome', 'cozyhome', 'realestateagent', 'curbappeal', 'furniture', 'homedesign', 'living', 'broker', 'villa', 'urban', 'staging'],
  },
  pets: {
    aliases: ['pets', 'dog', 'cat', 'puppy', 'kitten', 'animal', 'doglover', 'catlover'],
    tags: ['pets', 'dog', 'cat', 'puppy', 'kitten', 'dogsofinstagram', 'catsofinstagram', 'petlover', 'animals', 'cute', 'doglover', 'catlover', 'adoptdontshop', 'furryfriend', 'puppies', 'kittens', 'petcare', 'doglife', 'catlife', 'petphotography', 'goldenretriever', 'tabby', 'rescuedog', 'vet', 'pettraining', 'bark', 'meow', 'fluffy', 'happy', 'bestfriend'],
  },
  sports: {
    aliases: ['sports', 'cricket', 'football', 'soccer', 'basketball', 'tennis', 'running', 'athlete'],
    tags: ['sports', 'cricket', 'football', 'soccer', 'basketball', 'tennis', 'running', 'athlete', 'champion', 'gameday', 'training', 'teamwork', 'marathon', 'cycling', 'swimming', 'stadium', 'tournament', 'highlights', 'fitness', 'workout', 'score', 'league', 'worldcup', 'ipl', 'goal', 'matchday', 'victory', 'coach', 'sprint', 'trophy'],
  },
  family: {
    aliases: ['family', 'parenting', 'kids', 'baby', 'mom', 'dad', 'home', 'love'],
    tags: ['family', 'parenting', 'kids', 'baby', 'momlife', 'dadlife', 'familytime', 'parenthood', 'toddler', 'newborn', 'children', 'parentingtips', 'kidsactivities', 'familygoals', 'memories', 'weekendvibes', 'homeschool', 'playtime', 'motherhood', 'fatherhood', 'growingup', 'happiness', 'togetherness', 'craftsforkids', 'bedtime', 'love', 'support', 'smiles', 'milestones', 'care'],
  },
  comedy: {
    aliases: ['comedy', 'funny', 'meme', 'reels', 'humor', 'joke', 'viral', 'entertainment'],
    tags: ['comedy', 'funny', 'memes', 'humor', 'relatable', 'viral', 'entertainment', 'jokes', 'reels', 'skit', 'laugh', 'lol', 'standup', 'parody', 'funnymemes', 'dailycomedy', 'explorepage', 'trending', 'reaction', 'fails', 'prank', 'satire', 'sarcasm', 'humorist', 'sketchcomedy', 'goodvibes', 'weekend', 'smile', 'hilarious', 'fun'],
  },
};

const PLATFORM_EXTRAS: Record<PlatformType, string[]> = {
  Instagram: ['instagood', 'explorepage', 'reelsinstagram', 'instadaily', 'photooftheday', 'trendingnow'],
  YouTube: ['youtubeshorts', 'youtube', 'subscribe', 'youtubecreator', 'youtubevideo', 'ytcreator'],
  TikTok: ['fyp', 'foryou', 'tiktokviral', 'tiktoktrend', 'foryoupage', 'trendingtiktok'],
  LinkedIn: ['linkedin', 'careergrowth', 'professional', 'leadership', 'industryinsights', 'networking'],
  X: ['trending', 'thread', 'insights', 'community', 'news', 'discussion'],
};

const STOP_WORDS = new Set(['the', 'and', 'for', 'with', 'from', 'into', 'your', 'best', 'how', 'top', 'tips']);

export const HashtagGeneratorProTool: React.FC = () => {
  const [keyword, setKeyword] = useState('fitness');
  const [platform, setPlatform] = useState<PlatformType>('Instagram');
  const [count, setCount] = useState<10 | 20 | 30>(20);
  const [copiedAll, setCopiedAll] = useState(false);
  const [copiedTag, setCopiedTag] = useState<string | null>(null);

  const result = useMemo(() => {
    const clean = keyword.trim().toLowerCase().replace(/[^a-z0-9\s]/g, '');
    const tokens = clean.split(/\s+/).filter(Boolean);
    const meaningfulTokens = tokens.filter((t) => t.length > 2 && !STOP_WORDS.has(t));
    const baseWord = tokens.join('') || 'trending';

    // Find matching curated category
    let matchedKey = 'business';
    let bestHits = 0;
    Object.entries(CATEGORY_HASHTAGS).forEach(([catKey, entry]) => {
      let hits = 0;
      for (const tok of meaningfulTokens.length ? meaningfulTokens : tokens) {
        if (catKey === tok) hits += 4;
        if (entry.aliases.some((al) => al === tok)) hits += 3;
        else if (entry.aliases.some((al) => al.includes(tok) || tok.includes(al))) hits += 2;
        if (entry.tags.some((tg) => tg === tok || tg.includes(tok))) hits += 1;
      }
      if (hits > bestHits) {
        bestHits = hits;
        matchedKey = catKey;
      }
    });

    const selectedCat = CATEGORY_HASHTAGS[matchedKey];
    const tokenTags = meaningfulTokens.flatMap((t) => [t, `${t}tips`, `${t}lover`]);
    const relatedCustom = [
      baseWord,
      ...tokenTags,
      `${baseWord}tips`,
      `${baseWord}daily`,
      `${baseWord}community`,
      `${baseWord}guide`,
    ].filter((t) => t.length > 2 && t.length <= 28);

    const prioritizedCategoryTags = [...selectedCat.tags].sort((a, b) => {
      const aMatch = meaningfulTokens.some((tok) => a.includes(tok)) ? 1 : 0;
      const bMatch = meaningfulTokens.some((tok) => b.includes(tok)) ? 1 : 0;
      return bMatch - aMatch;
    });

    const pool = Array.from(
      new Set([
        ...relatedCustom,
        ...prioritizedCategoryTags,
        ...PLATFORM_EXTRAS[platform],
      ]),
    );

    const hashtags = pool.slice(0, count).map((t) => `#${t}`);
    return {
      categoryLabel: matchedKey.charAt(0).toUpperCase() + matchedKey.slice(1),
      hashtags,
      relatedCategories: Object.keys(CATEGORY_HASHTAGS).filter((k) => k !== matchedKey).slice(0, 6),
    };
  }, [keyword, platform, count]);

  const joined = result.hashtags.join(' ');

  const handleCopyAll = async () => {
    await navigator.clipboard.writeText(joined);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 1600);
  };

  const handleCopyOne = async (tag: string) => {
    await navigator.clipboard.writeText(tag);
    setCopiedTag(tag);
    setTimeout(() => setCopiedTag(null), 1200);
  };

  const handleDownloadTxt = () => {
    const content = [
      `Hashtag Generator Pro (${platform} — ${result.hashtags.length} hashtags)`,
      `Keyword: ${keyword} | Matched Category: ${result.categoryLabel}`,
      '',
      joined,
      '',
      result.hashtags.join('\n'),
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hashtags-${(keyword || 'tags').toLowerCase().replace(/\s+/g, '-')}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#FAF8F3] p-4 rounded-xl border border-[#0A1633]/10">
        <label className="block text-xs sm:col-span-1">
          <span className="font-semibold text-[#0A1633]">Topic / Keyword</span>
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="e.g. fitness, food, travel, tech..."
            className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
          />
        </label>

        <div>
          <span className="block text-xs font-semibold text-[#0A1633] mb-1.5">Platform</span>
          <div className="flex flex-wrap gap-1.5">
            {(['Instagram', 'YouTube', 'TikTok', 'LinkedIn', 'X'] as const).map((plat) => (
              <button
                key={plat}
                type="button"
                onClick={() => setPlatform(plat)}
                className={`h-9 px-2.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                  platform === plat
                    ? 'bg-[#0A1633] text-white border-[#0A1633]'
                    : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                }`}
              >
                {plat}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="block text-xs font-semibold text-[#0A1633] mb-1.5">Hashtag Count</span>
          <div className="grid grid-cols-3 gap-1.5">
            {([10, 20, 30] as const).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setCount(n)}
                className={`h-10 rounded-lg text-xs font-bold border cursor-pointer ${
                  count === n
                    ? 'bg-[#C9A227] text-[#0A1633] border-[#C9A227]'
                    : 'bg-white text-[#0A1633] border-[#0A1633]/15'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Category Quick Switcher */}
      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        <span className="font-semibold text-[#0A1633]/65 mr-1">Popular Topics:</span>
        {['fitness', 'food', 'travel', 'fashion', 'tech', 'music', 'gaming', 'business', 'finance'].map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setKeyword(k)}
            className={`px-2.5 py-1 rounded-md border capitalize cursor-pointer ${
              keyword.toLowerCase().trim() === k
                ? 'bg-[#0A1633] text-white border-[#0A1633]'
                : 'bg-[#FAF8F3] text-[#0A1633] border-[#0A1633]/12'
            }`}
          >
            {k}
          </button>
        ))}
      </div>

      {/* Hashtag Chips (click any to copy 1 tag) */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0A1633]">
            <Hash className="w-4 h-4 text-[#C9A227]" />
            <span>
              {result.hashtags.length} Curated {platform} Hashtags ({result.categoryLabel}) — Click any tag to copy
            </span>
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {result.hashtags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => handleCopyOne(tag)}
              className="px-3 py-1.5 rounded-lg bg-[#FAF8F3] hover:bg-[#0A1633] hover:text-white border border-[#0A1633]/15 text-xs sm:text-sm font-medium text-[#0A1633] transition-colors cursor-pointer"
            >
              {copiedTag === tag ? `✓ Copied ${tag}` : tag}
            </button>
          ))}
        </div>
      </div>

      {/* Copy Box + Actions */}
      <div className="space-y-3 pt-3 border-t border-[#0A1633]/10">
        <textarea
          readOnly
          rows={3}
          value={joined}
          className="w-full p-3.5 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3] text-xs sm:text-sm font-mono text-[#0A1633]"
        />
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleCopyAll}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A1633] text-white text-xs sm:text-sm font-semibold cursor-pointer"
          >
            {copiedAll ? <Check className="w-4 h-4 text-[#E5C158]" /> : <Copy className="w-4 h-4" />}
            <span>{copiedAll ? 'Copied All Hashtags!' : `Copy All (${result.hashtags.length})`}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadTxt}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#0A1633]/20 text-xs sm:text-sm font-semibold text-[#0A1633] cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download TXT</span>
          </button>
        </div>
      </div>
    </div>
  );
};

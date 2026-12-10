import React, { useMemo, useState } from 'react';
import { Check, Copy, RefreshCw, Sparkles } from 'lucide-react';

type PhotoType = 'Selfie' | 'Food' | 'Travel' | 'Gym' | 'Business';
type MoodType = 'Funny' | 'Motivational' | 'Aesthetic' | 'Professional';

const CAPTION_TEMPLATES: Record<PhotoType, Record<MoodType, string[]>> = {
  Selfie: {
    Funny: [
      'Currently accepting compliments on {kw} 😂\nDouble tap if you smiled too 👇',
      'Reality called, I hung up to enjoy {kw} 😎\nSave this mood for Monday!',
      '90% confidence, 10% figuring out {kw} 🙃\nWhich vibe today? Comment below!',
      'Not saying {kw} looks great, but even my camera approved 📸😜\nFollow for daily chaos!',
      'I put on real clothes for {kw} today — please clap 👏😂',
    ],
    Motivational: [
      'Growing into a stronger version of myself every day ✨\nFocused on: {kw}\nDrop a 🔥 if you’re chasing your goals too!',
      'Confidence isn’t loud — it’s knowing you never quit 💪\nCelebrating {kw} today. Follow along!',
      'Small steps, clear mind, big dreams 🌟\nRight now it’s all about {kw}. What’s your focus this week?',
      'Be the energy you want to attract ✨\nGrateful for {kw} and what’s next 👇',
      'Your only competition is yesterday’s you 🚀\nLocked in on {kw} — let’s go!',
    ],
    Aesthetic: [
      'golden light & quiet confidence ✨\nsoft moments with {kw} 🤎\nsave for moodboard inspo',
      'sun-kissed frames & calm energy 🕊️\nliving slowly through {kw} 🌙',
      'less noise, more presence ✨\n{kw} in warm tones 🎞️',
      'romanticizing simple afternoons ☁️\njust me & {kw} 🤍',
      'warm shadows, soft smile 🪷\ncurating moments around {kw}',
    ],
    Professional: [
      'Focused on clarity, craft, and continuous growth 💼\nToday’s spotlight: {kw}\nConnect below for collaborations.',
      'Showing up prepared and purposeful ✨\nExcited for new milestones in {kw} — let’s connect!',
      'Behind every milestone is consistent daily work 📊\nSharing my latest update on {kw} 👇',
      'Grateful to collaborate with driven minds around {kw} 🤝\nDM or email for inquiries.',
      'Building with intention every single week ✅\nFollow for practical insights on {kw}.',
    ],
  },
  Food: {
    Funny: [
      'In a committed relationship with {kw} 🍕😂\nTag someone who steals fries!',
      'Calories in {kw} don’t count on the weekend — I checked 😅\nSave for your next craving!',
      'My toxic trait is ordering {kw} even when I already cooked 🙃🍽️',
      'You can’t buy happiness, so I bought {kw} instead 😍\nAgree? Drop a 🙌',
      'POV: You said "just one bite" of {kw} 😂🍴',
    ],
    Motivational: [
      'Fuel your body, nourish your joy 🌟\nNothing beats homemade {kw} after a productive day! Try it this week 👇',
      'Good food, good energy, great mood ✨\nToday’s healthy highlight: {kw} 🥗 Save this for meal inspo!',
      'Life is sweeter when you savor simple moments 🍯\nFresh {kw} made with care — share with a foodie friend!',
      'Small daily choices add up — starting right here on the plate 💪\nLoving this {kw}!',
      'Celebrate progress with something delicious 🔥\n{kw} hits different when you earned it!',
    ],
    Aesthetic: [
      'warm plates & slow mornings ☕\nsavoring {kw} in golden light 🥐\nsave for your weekend table',
      'crafted flavors · calm afternoons 🍵\ntoday’s table: {kw} 🕯️',
      'simple ingredients, unforgettable taste ✨\n{kw} on ceramic 🤍',
      'morning ritual: fresh {kw} & zero rush 🌿',
      'frames that smell like comfort 🥖\nfalling in love with {kw}',
    ],
    Professional: [
      'Crafted fresh with quality ingredients and balanced flavor 🍽️\nFeaturing our signature {kw} — reserve or order via link in bio.',
      'Presentation meets honest taste ✨\nSpotlight on {kw} — DM for catering & custom orders.',
      'Every detail on the plate matters 👨‍🍳\nDiscover {kw} this season. Save & visit us!',
      'Clean preparation, consistent flavor, memorable dining ✅\nToday’s feature: {kw}.',
      'Bringing fresh culinary ideas to life with {kw} 📊\nPartner inquiries welcome via DM.',
    ],
  },
  Travel: {
    Funny: [
      'Out of office permanently in my head — especially at {kw} ✈️😂\nTag your travel buddy!',
      'My bank account said stay home, my heart booked {kw} anyway 🧳😅',
      'Proof that I only pack light in theory — {kw} called for 4 outfits 🙃🌍',
      'Airport coffee tastes 10x better before {kw} ☕✈️\nWhere are you flying next?',
      'Adding {kw} to the list of places I never wanted to leave 😍🗺️',
    ],
    Motivational: [
      'Wander often, wonder always ✈️\nFinding perspective at {kw} — follow for more travel guides & tips! 👇',
      'Life begins at the edge of your comfort zone 🌍\nUnforgettable sunrise over {kw}. Save this spot for your bucket list!',
      'Collect moments, not things ✨\nEvery mile toward {kw} was worth it 🚀 Where next?',
      'Leave your routine behind and see how big the world is 🌅\nGrateful for {kw}!',
      'Don’t wait for "someday" — book the ticket to {kw} 🧭 Follow for itineraries!',
    ],
    Aesthetic: [
      'salt air · film frames · {kw} 🌊\nchasing quiet horizons 🕊️',
      'window seat views & golden hour over {kw} 🌅\nsave this postcard 🎞️',
      'slow mornings in {kw} ☕\ngetting lost where the light feels soft ✨',
      'ocean breeze & gentle miles 🌴\nmemories from {kw} 🤍',
      'quiet corners of {kw} ⛰️\nlet the road take its time',
    ],
    Professional: [
      'Exploring culture, hospitality, and hidden gems in {kw} 🌍\nFull itinerary & travel notes at the link in bio.',
      'Destination highlight: {kw} ✈️\nPartnering with tourism boards & boutique stays — DM for media kit.',
      'Practical travel guide to {kw}: best season, routes, and local tips 🗺️\nBookmark for your next trip!',
      'Documenting architecture and design across {kw} 📷\nInquiries open for brand stories.',
      'Seamless travel planning starts with local insights ✅\nRead our {kw} feature below.',
    ],
  },
  Gym: {
    Funny: [
      'Lifting heavy so pizza doesn’t count 😂🍕\nToday’s battle: {kw} 💪',
      '90% workout, 10% checking if {kw} gave me abs yet 👀😅\nTag your gym partner!',
      'Me before {kw}: tired. Me after {kw}: tired, but proud 🏋️‍♂️😂',
      'Leg day + {kw} = negotiating with every staircase tomorrow 🙃🔥',
      'Cardio? Never heard of her — I’m just here for {kw} 💪😜',
    ],
    Motivational: [
      'Discipline builds what motivation starts 🔥\nCrushed {kw} today — drop a 💪 if you trained too!',
      'No shortcuts, just honest reps every single day 🏆\nFocused on {kw}. Follow for daily workout fuel!',
      'Stronger body, calmer mind ⚡\nYour future self will thank you for finishing {kw} today 👇',
      'Show up especially on the days you feel tired 🚀\nAnother session of {kw} in the books!',
      '1% better every rep ✅\nSave this {kw} energy for your next session!',
    ],
    Aesthetic: [
      'sunrise miles & mindful movement ☀️\nshowing up for {kw} 🌿',
      'hydrate · stretch · lift · repeat 💧\nclean focus on {kw} 🤍',
      'quiet strength built before 8 AM 🕊️\ntoday: {kw} ✨',
      'progress in silence, results in form 🏋️‍♀️\nflowing through {kw}',
      'balanced energy · strong habits 🍵\nroutine: {kw}',
    ],
    Professional: [
      'Evidence-based training focused on sustainable strength and mobility 📊\nToday’s programming: {kw}. DM "COACH" for custom plans.',
      'Proper form beats ego weight every time ✅\nBreaking down {kw} for long-term athletic health — save this post!',
      'Structured progression delivers measurable results 💪\nClient focus on {kw}. Inquiries via link in bio.',
      'Consistency, recovery, and smart volume ⚡\nFull {kw} breakdown in today’s notes.',
      'Helping busy professionals stay strong with targeted {kw} sessions 🏋️\nBook a consult via DM.',
    ],
  },
  Business: {
    Funny: [
      'Powered by deadlines, Wi-Fi, and {kw} ☕💼\nTag a founder who gets it!',
      'CEO of turning {kw} ideas into late-night spreadsheets 😂📊\nFollow the journey!',
      'When clients love {kw} on the first draft 😍🙌 — rare magic! Save this win!',
      'Taking {kw} seriously (ourselves, not so much 😄) — link in bio!',
      'Me explaining {kw} to my family for the 5th time 😅🚀',
    ],
    Motivational: [
      'Every big brand started with one small bold step 🚀\nProud to share our latest milestone in {kw}! Follow along 👇',
      'Solve real problems, serve with heart, stay consistent 🌟\nBuilding {kw} one customer at a time!',
      'Dreams don’t work unless you execute daily 💡\nHuge progress on {kw} this week — what are you building?',
      'Small business, big vision 🔥\nThank you for supporting {kw} — share with someone who needs this!',
      'Keep shipping, keep learning, keep growing 📈\nBig things ahead for {kw}!',
    ],
    Aesthetic: [
      'thoughtfully crafted {kw} for modern spaces 🤍\nmade with intention ✨',
      'timeless details · elevated everyday 🕯️\ndiscover {kw} at the link below',
      'simple things done beautifully 🕊️\nnew {kw} collection live now',
      'clean design · lasting quality 🏛️\ninside our {kw} studio 🌿',
      'curated {kw} essentials 🌸\nexplore the latest drop ↓',
    ],
    Professional: [
      'Helping teams achieve measurable results with {kw} 📈\nBook a free discovery call or message us today.',
      'Quality, speed, and reliable support — that’s our standard for {kw} ✅\nVisit our website via the link in bio.',
      'New release alert: smarter workflows for {kw} 🚀\nSave this post and DM our team for a quick demo.',
      'Trusted by growing brands looking to scale {kw} 🤝\nInquiries welcome via DM or email.',
      'Clear strategy turns {kw} into consistent ROI 💼\nFollow for practical industry updates.',
    ],
  },
};

const HASHTAG_SETS: Record<PhotoType, Record<MoodType, string[]>> = {
  Selfie: {
    Funny: ['#SelfieMood #FunnyCaptions #RelatableDaily #GoodVibesOnly #DailyHumor', '#JustMe #WeekendEnergy #PhotoDump #SmileMore #CasualVibes'],
    Motivational: ['#SelfGrowth #DailyMotivation #ConfidenceIsKey #MindsetMatters #KeepGoing', '#LevelUp #PositiveEnergy #GoalGetter #InspireDaily #SelfLove'],
    Aesthetic: ['#GoldenHour #SoftAesthetic #MinimalMood #WarmTones #VisualDiary', '#CalmEnergy #SlowLiving #NeutralVibes #FilmFeels #Sunlit'],
    Professional: ['#PersonalBrand #CreatorLife #CareerGrowth #LeadershipMindset #Networking', '#WorkInProgress #ProfessionalGrowth #LinkedInStyle #FounderLife #Focus'],
  },
  Food: {
    Funny: ['#FoodieHumor #HungryAlways #WeekendCalories #FoodMeme #TreatYourself', '#EatFirst #SnackTime #FoodLover #ForkYeah #KitchenFails'],
    Motivational: ['#HealthyEats #NourishYourBody #CleanEating #MealPrepIdeas #FuelGood', '#BalancedPlate #HomemadeGoodness #FreshIngredients #WellnessFood #GoodEnergy'],
    Aesthetic: ['#FoodPhotography #TableAesthetic #CoffeeMorning #MinimalFood #CafeVibes', '#ArtisanFood #WarmLighting #SlowMornings #VisualFood #CozyTable'],
    Professional: ['#CulinaryCraft #ChefSpecial #RestaurantLife #FoodBusiness #GourmetQuality', '#FreshlyMade #MenuHighlight #CateringLife #FoodBrand #Hospitality'],
  },
  Travel: {
    Funny: ['#TravelHumor #OutOfOffice #AirportLife #WanderlustProblems #PassportReady', '#PackLightFail #VacationMode #TravelAddict #FlightLife #RoamFree'],
    Motivational: ['#WanderOften #TravelInspiration #BucketListAdventures #ExploreTheWorld #AdventureAwaits', '#SeeTheWorld #TravelGoals #CollectMoments #SoloTravel #KeepExploring'],
    Aesthetic: ['#PostcardsFromAfar #GoldenHourTravel #OceanVibes #FilmTravel #WindowSeat', '#SlowTravel #ScenicViews #MinimalTravel #EarthTones #TravelDiary'],
    Professional: ['#TravelJournalist #DestinationGuide #BoutiqueHotels #TravelCreator #TourismPartner', '#TravelTips #ItineraryGuide #HospitalityDesign #CulturalTravel #ExploreMore'],
  },
  Gym: {
    Funny: ['#GymHumor #LegDayStruggles #FitnessMemes #LiftForPizza #GymRatLife', '#WorkoutJokes #CardioNoThanks #SweatAndSmile #FitnessFun #Gains'],
    Motivational: ['#FitnessMotivation #DisciplineDaily #TrainHard #StrengthTraining #NoExcuses', '#WorkoutGoals #FitMindset #ConsistencyWins #DailyReps #PushYourLimits'],
    Aesthetic: ['#MindfulMovement #WellnessRoutine #PilatesVibes #MorningMiles #CleanEnergy', '#StudioDiary #BalancedStrength #ActiveLiving #HealthyHabits #CalmStrength'],
    Professional: ['#PersonalTrainer #StrengthCoach #SportsPerformance #FitnessEducation #EvidenceBased', '#MobilityCoach #NutritionCoach #ClientResults #AthleticTraining #FitPro'],
  },
  Business: {
    Funny: ['#EntrepreneurHumor #SmallBizMemes #StartupLife #CoffeeAndDeadlines #FounderVibes', '#OfficeHumor #WorkLifeLaughs #HustleAndLaugh #BizOwner #RelatableWork'],
    Motivational: ['#SmallBusinessBigDreams #EntrepreneurMindset #BuildInPublic #StartupJourney #KeepShipping', '#BusinessGrowth #CreatorEconomy #Visionary #DailyHustle #GrowTogether'],
    Aesthetic: ['#BoutiqueBrand #MinimalStudio #ModernCraft #DesignLed #SmallBizLove', '#StudioAesthetic #CuratedGoods #BrandIdentity #SlowCraft #ThoughtfulDesign'],
    Professional: ['#B2BGrowth #BusinessStrategy #DigitalSolutions #ClientSuccess #ScaleSmart', '#BrandLaunch #IndustryInsights #Innovation #TrustedQuality #WorkSmarter'],
  },
};

export const InstagramCaptionProTool: React.FC = () => {
  const [photoType, setPhotoType] = useState<PhotoType>('Travel');
  const [mood, setMood] = useState<MoodType>('Motivational');
  const [keyword, setKeyword] = useState('Goa Sunset');
  const [seed, setSeed] = useState(0);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const captions = useMemo(() => {
    const cleanKw = keyword.trim() || photoType;
    const kwTag = '#' + cleanKw.replace(/[^a-zA-Z0-9]/g, '');
    const pool = CAPTION_TEMPLATES[photoType][mood];
    const hashPool = HASHTAG_SETS[photoType][mood];

    return pool.map((_, idx) => {
      const shiftedIdx = (idx + seed) % pool.length;
      const body = pool[shiftedIdx].replace(/\{kw\}/g, cleanKw);
      const baseTags = hashPool[(idx + seed) % hashPool.length];
      const tags = kwTag.length > 2 ? `${baseTags} ${kwTag}` : baseTags;
      return { body, tags };
    });
  }, [photoType, mood, keyword, seed]);

  const handleCopy = async (idx: number, fullText: string) => {
    await navigator.clipboard.writeText(fullText);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1400);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#FAF8F3] p-4 rounded-xl border border-[#0A1633]/10">
        <label className="block text-xs">
          <span className="font-semibold text-[#0A1633]">Photo Type</span>
          <select
            value={photoType}
            onChange={(e) => setPhotoType(e.target.value as PhotoType)}
            className="mt-1 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
          >
            {(['Selfie', 'Food', 'Travel', 'Gym', 'Business'] as const).map((pt) => (
              <option key={pt} value={pt}>{pt}</option>
            ))}
          </select>
        </label>

        <label className="block text-xs">
          <span className="font-semibold text-[#0A1633]">Caption Mood</span>
          <select
            value={mood}
            onChange={(e) => setMood(e.target.value as MoodType)}
            className="mt-1 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
          >
            {(['Motivational', 'Funny', 'Aesthetic', 'Professional'] as const).map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </label>

        <label className="block text-xs">
          <span className="font-semibold text-[#0A1633]">Topic / Keyword</span>
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="e.g. Goa Sunset, Morning Coffee, Leg Day..."
            className="mt-1 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setSeed((s) => s + 1)}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-white font-semibold text-sm cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-[#E5C158]" />
          <span>Generate 5 Captions</span>
        </button>
        <button
          type="button"
          onClick={() => setSeed((s) => s + 2)}
          className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl border border-[#0A1633]/20 text-xs sm:text-sm font-semibold text-[#0A1633] cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Shuffle Captions</span>
        </button>
      </div>

      {/* 5 Caption Options */}
      <div className="grid grid-cols-1 gap-3.5">
        {captions.map((cap, idx) => {
          const combined = `${cap.body}\n\n${cap.tags}`;
          return (
            <div
              key={idx}
              className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3]/75 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-2 flex-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#0A1633]/60">
                  Option {idx + 1} · {photoType} ({mood})
                </div>
                <pre className="whitespace-pre-wrap font-sans text-sm text-[#0A1633] leading-relaxed">
                  {cap.body}
                </pre>
                <div className="text-xs font-medium text-[#7C3AED] break-words">
                  {cap.tags}
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleCopy(idx, combined)}
                className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-[#0A1633] hover:text-white border border-[#0A1633]/20 text-xs font-semibold text-[#0A1633] transition-colors cursor-pointer"
              >
                {copiedIdx === idx ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{copiedIdx === idx ? 'Copied!' : 'Copy Caption + Tags'}</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

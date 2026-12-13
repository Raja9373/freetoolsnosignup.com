// Pure Fun & Life engine for Batch 9 tools
// CSPRNG randomness (crypto.getRandomValues), deterministic Love Compatibility math,
// exact Birthday Countdown, and rich curated Baby Name & Pet Name databases.

export function cryptoRandomInt(min: number, max: number): number {
  const lo = Math.ceil(Math.min(min, max));
  const hi = Math.floor(Math.max(min, max));
  const range = hi - lo + 1;
  if (range <= 1) return lo;

  if (typeof globalThis.crypto !== 'undefined' && typeof globalThis.crypto.getRandomValues === 'function') {
    const maxUint32 = 0xffffffff;
    const limit = maxUint32 - ((maxUint32 + 1) % range);
    const buf = new Uint32Array(1);
    let rand = 0;
    do {
      globalThis.crypto.getRandomValues(buf);
      rand = buf[0];
    } while (rand > limit);
    return lo + (rand % range);
  }
  return lo + Math.floor(Math.random() * range);
}

export function cryptoShuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = cryptoRandomInt(0, i);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// 1. Deterministic Love Compatibility Calculator (consistent for same names, order-independent)
export interface LoveResult {
  score: number;
  tier: string;
  message: string;
  traits: {
    chemistry: number;
    trust: number;
    fun: number;
  };
  sharedLetters: string[];
}

export function calculateLoveCompatibility(rawName1: string, rawName2: string): LoveResult {
  const n1 = rawName1.toLowerCase().replace(/[^a-z]/g, '');
  const n2 = rawName2.toLowerCase().replace(/[^a-z]/g, '');
  if (!n1 || !n2) {
    return {
      score: 0,
      tier: 'Enter Both Names',
      message: 'Type two names above to calculate your compatibility score.',
      traits: { chemistry: 0, trust: 0, fun: 0 },
      sharedLetters: [],
    };
  }

  // Sort pair so "Alex + Sam" and "Sam + Alex" always produce the exact same score
  const [a, b] = [n1, n2].sort();
  const combined = `${a}loves${b}`;

  // Classic letter-frequency pair-reduction algorithm
  const seen: string[] = [];
  const counts: number[] = [];
  for (const ch of combined) {
    const idx = seen.indexOf(ch);
    if (idx === -1) {
      seen.push(ch);
      counts.push(1);
    } else {
      counts[idx] += 1;
    }
  }

  let digits = counts.join('').split('').map(Number);
  let guard = 0;
  while (digits.length > 2 && guard < 40) {
    guard += 1;
    const next: number[] = [];
    let left = 0;
    let right = digits.length - 1;
    while (left < right) {
      const sum = digits[left] + digits[right];
      if (sum >= 10) {
        next.push(Math.floor(sum / 10), sum % 10);
      } else {
        next.push(sum);
      }
      left += 1;
      right -= 1;
    }
    if (left === right) {
      next.push(digits[left]);
    }
    digits = next;
  }

  const reduced = Number(digits.join(''));
  // Combine with deterministic FNV-style letter sum so score is smooth in 38..99 range
  let hash = 2166136261;
  for (let i = 0; i < combined.length; i++) {
    hash ^= combined.charCodeAt(i);
    hash = Math.imul(hash, 16777619) >>> 0;
  }

  const rawMix = (reduced * 7 + (hash % 100) * 3) % 62; // 0..61
  const score = Math.min(99, Math.max(38, 38 + rawMix));

  const setA = new Set(a.split(''));
  const sharedLetters = Array.from(new Set(b.split('').filter((c) => setA.has(c)))).sort();

  const chemistry = Math.min(99, Math.max(40, score + ((hash % 11) - 5)));
  const trust = Math.min(99, Math.max(40, score + (((hash >>> 4) % 11) - 5)));
  const fun = Math.min(99, Math.max(40, score + (((hash >>> 8) % 11) - 5)));

  let tier = 'Sweet Spark';
  let message = 'There is genuine warmth and curiosity here — shared adventures will bring out the best in both of you.';
  if (score >= 90) {
    tier = 'Soulmate Energy';
    message = 'An extraordinary match! Your wavelengths click effortlessly with deep mutual understanding and joy.';
  } else if (score >= 78) {
    tier = 'Strong Connection';
    message = 'Great chemistry and steady balance — you naturally bring out smiles, laughter, and loyalty in each other.';
  } else if (score >= 65) {
    tier = 'Promising Match';
    message = 'A lively pairing with real potential. Open communication and shared goals can turn this spark into gold.';
  } else if (score >= 52) {
    tier = 'Playful Contrast';
    message = 'Opposites attract! Your different perspectives keep conversations interesting and full of surprises.';
  }

  return { score, tier, message, traits: { chemistry, trust, fun }, sharedLetters };
}

// 2. Birthday Countdown Engine
export interface BirthdayCountdownData {
  valid: boolean;
  isBirthdayToday: boolean;
  daysLeft: number;
  hoursLeft: number;
  minutesLeft: number;
  secondsLeft: number;
  nextBirthdayDateLabel: string;
  nextBirthdayWeekday: string;
  turningAge: number;
  daysLived: number;
  zodiacSign: string;
}

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS_LONG = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function getZodiacSign(month: number, day: number): string {
  const m = month;
  if ((m === 3 && day >= 21) || (m === 4 && day <= 19)) return 'Aries';
  if ((m === 4 && day >= 20) || (m === 5 && day <= 20)) return 'Taurus';
  if ((m === 5 && day >= 21) || (m === 6 && day <= 20)) return 'Gemini';
  if ((m === 6 && day >= 21) || (m === 7 && day <= 22)) return 'Cancer';
  if ((m === 7 && day >= 23) || (m === 8 && day <= 22)) return 'Leo';
  if ((m === 8 && day >= 23) || (m === 9 && day <= 22)) return 'Virgo';
  if ((m === 9 && day >= 23) || (m === 10 && day <= 22)) return 'Libra';
  if ((m === 10 && day >= 23) || (m === 11 && day <= 21)) return 'Scorpio';
  if ((m === 11 && day >= 22) || (m === 12 && day <= 21)) return 'Sagittarius';
  if ((m === 12 && day >= 22) || (m === 1 && day <= 19)) return 'Capricorn';
  if ((m === 1 && day >= 20) || (m === 2 && day <= 18)) return 'Aquarius';
  return 'Pisces';
}

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function calculateBirthdayCountdown(dobIso: string, now = new Date()): BirthdayCountdownData {
  const match = dobIso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) {
    return {
      valid: false,
      isBirthdayToday: false,
      daysLeft: 0,
      hoursLeft: 0,
      minutesLeft: 0,
      secondsLeft: 0,
      nextBirthdayDateLabel: '—',
      nextBirthdayWeekday: '—',
      turningAge: 0,
      daysLived: 0,
      zodiacSign: '—',
    };
  }

  const birthYear = Number(match[1]);
  const birthMonth = Number(match[2]); // 1..12
  const birthDay = Number(match[3]); // 1..31
  const birthDate = new Date(birthYear, birthMonth - 1, birthDay);

  if (Number.isNaN(birthDate.getTime()) || birthDate.getTime() > now.getTime()) {
    return {
      valid: false,
      isBirthdayToday: false,
      daysLeft: 0,
      hoursLeft: 0,
      minutesLeft: 0,
      secondsLeft: 0,
      nextBirthdayDateLabel: '—',
      nextBirthdayWeekday: '—',
      turningAge: 0,
      daysLived: 0,
      zodiacSign: '—',
    };
  }

  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const thisYearDay =
    birthMonth === 2 && birthDay === 29 && !isLeapYear(now.getFullYear()) ? 28 : birthDay;
  let nextBday = new Date(now.getFullYear(), birthMonth - 1, thisYearDay, 0, 0, 0, 0);

  const isBirthdayToday =
    now.getMonth() === birthMonth - 1 && now.getDate() === thisYearDay;

  if (nextBday.getTime() <= now.getTime() && !isBirthdayToday) {
    const ny = now.getFullYear() + 1;
    const nyDay = birthMonth === 2 && birthDay === 29 && !isLeapYear(ny) ? 28 : birthDay;
    nextBday = new Date(ny, birthMonth - 1, nyDay, 0, 0, 0, 0);
  }

  const diffMs = isBirthdayToday ? 0 : Math.max(0, nextBday.getTime() - now.getTime());
  const totalSec = Math.floor(diffMs / 1000);
  const daysLeft = Math.floor(totalSec / 86400);
  const hoursLeft = Math.floor((totalSec % 86400) / 3600);
  const minutesLeft = Math.floor((totalSec % 3600) / 60);
  const secondsLeft = totalSec % 60;

  const turningAge = nextBday.getFullYear() - birthYear;
  const daysLived = Math.max(0, Math.floor((todayStart.getTime() - birthDate.getTime()) / 86400000));

  return {
    valid: true,
    isBirthdayToday,
    daysLeft,
    hoursLeft,
    minutesLeft,
    secondsLeft,
    nextBirthdayDateLabel: `${MONTHS_LONG[nextBday.getMonth()]} ${nextBday.getDate()}, ${nextBday.getFullYear()}`,
    nextBirthdayWeekday: WEEKDAYS[nextBday.getDay()],
    turningAge,
    daysLived,
    zodiacSign: getZodiacSign(birthMonth, birthDay),
  };
}

// 3. Curated Baby Names Database (20+ real names with authentic meanings per Gender × Origin)
export type BabyGender = 'Boy' | 'Girl' | 'Unisex';
export type BabyOrigin = 'Indian' | 'Modern Global' | 'Classic English' | 'Arabic' | 'Nature & Mythic';

export interface BabyNameEntry {
  name: string;
  meaning: string;
  origin: BabyOrigin;
  gender: BabyGender;
}

const RAW_BABY_NAMES: Record<BabyOrigin, Record<BabyGender, Array<[string, string]>>> = {
  Indian: {
    Boy: [
      ['Aarav', 'Peaceful, calm, and wise'],
      ['Vihaan', 'Dawn, morning light, new beginning'],
      ['Reyansh', 'First ray of sunlight'],
      ['Advait', 'Unique, one of a kind'],
      ['Kabir', 'Great, noble, and powerful'],
      ['Arjun', 'Bright, shining, and courageous'],
      ['Vivaan', 'Full of life and vitality'],
      ['Atharv', 'Knowledgeable and wise'],
      ['Ishaan', 'Sun, prosperity, and grace'],
      ['Rohan', 'Ascending, healing, and growing'],
      ['Devansh', 'Part of the divine'],
      ['Shaurya', 'Bravery and valor'],
      ['Pranav', 'Sacred sound of creation'],
      ['Yuvraj', 'Young prince and leader'],
      ['Ayaan', 'Gift of fortune and speed'],
      ['Samarth', 'Capable, strong, and accomplished'],
      ['Naksh', 'Moon, star, and delicate feature'],
      ['Kian', 'Grace, ancient kingly spirit'],
      ['Rishabh', 'Morality and musical note'],
      ['Vedant', 'Ultimate wisdom and truth'],
      ['Raghav', 'Noble descendant of Raghu'],
      ['Dhruv', 'Steadfast like the Pole Star'],
    ],
    Girl: [
      ['Aanya', 'Inexhaustible grace and kindness'],
      ['Diya', 'Radiant lamp and warm light'],
      ['Ananya', 'Matchless and extraordinary'],
      ['Myra', 'Beloved, admirable, and sweet'],
      ['Kiara', 'Bright, clear, and radiant'],
      ['Saanvi', 'Knowledge, fortune, and light'],
      ['Meera', 'Devoted, prosperous, and poetic'],
      ['Zoya', 'Alive, vibrant, and full of joy'],
      ['Kavya', 'Poetry in motion'],
      ['Tara', 'Shining star in the night sky'],
      ['Naina', 'Beautiful expressive eyes'],
      ['Pari', 'Graceful angel and fairy'],
      ['Riya', 'Graceful singer and gem'],
      ['Ira', 'Earth, watchful, and eloquent'],
      ['Siya', 'Graceful, gentle, and serene'],
      ['Avni', 'The nurturing Earth'],
      ['Navya', 'Fresh, youthful, and praiseworthy'],
      ['Aaradhya', 'Worthy of admiration and respect'],
      ['Ishita', 'Desired, greatness, and mastery'],
      ['Shanaya', 'First ray of the morning sun'],
      ['Vanya', 'Gracious gift of nature'],
      ['Charvi', 'Radiant and graceful beauty'],
    ],
    Unisex: [
      ['Kiran', 'Beam of warm sunlight'],
      ['Arya', 'Noble, honorable, and kind'],
      ['Noor', 'Divine light and radiance'],
      ['Rahi', 'Traveler and free spirit'],
      ['Surya', 'Golden sun energy'],
      ['Tejas', 'Brilliance, glow, and sharp mind'],
      ['Sonal', 'Golden and luminous'],
      ['Neev', 'Strong foundation'],
      ['Hritik', 'Straight from the heart'],
      ['Samar', 'Companion in evening talks'],
      ['Anmol', 'Priceless and treasured'],
      ['Chaitanya', 'Consciousness and life force'],
      ['Harsh', 'Pure joy and happiness'],
      ['Jiya', 'Sweetheart and soul'],
      ['Kavy', 'Wise and poetic'],
      ['Mahi', 'Great earth and sky'],
      ['Nitya', 'Eternal and constant'],
      ['Pavan', 'Fresh, pure breeze'],
      ['Rumi', 'Beauty, flow, and poetry'],
      ['Shakti', 'Inner strength and vitality'],
      ['Vayu', 'Swift and free wind'],
      ['Yash', 'Fame, success, and glory'],
    ],
  },
  'Modern Global': {
    Boy: [
      ['Liam', 'Resolute protector with strong will'],
      ['Noah', 'Rest, comfort, and peaceful heart'],
      ['Lucas', 'Bringer of bright light'],
      ['Leo', 'Brave and warm-hearted lion'],
      ['Ethan', 'Strong, firm, and enduring'],
      ['Mateo', 'Precious gift of grace'],
      ['Kai', 'Ocean, sea, and triumph'],
      ['Milo', 'Merciful and beloved soldier'],
      ['Ezra', 'Helpful, caring, and steadfast'],
      ['Julian', 'Youthful and radiant spirit'],
      ['Theo', 'Divine gift of wisdom'],
      ['Owen', 'Noble, well-born youth'],
      ['Aiden', 'Little spark of warm fire'],
      ['Caleb', 'Devoted and wholehearted'],
      ['Soren', 'Thoughtful, stern, and wise'],
      ['Luka', 'Light from Lucania'],
      ['Roman', 'Strong citizen of the world'],
      ['Atlas', 'Enduring bearer of the skies'],
      ['Finn', 'Fair, honest, and adventurous'],
      ['Zane', 'Gracious and noble gift'],
      ['Elian', 'Sunlit answer and light'],
      ['Jude', 'Praised and grateful soul'],
    ],
    Girl: [
      ['Aria', 'Melodic solo song and pure air'],
      ['Maya', 'Water, illusion, and spring warmth'],
      ['Luna', 'Luminous silver moon'],
      ['Sofia', 'Deep wisdom and grace'],
      ['Chloe', 'Blooming young green shoot'],
      ['Elena', 'Shining torch of bright light'],
      ['Mila', 'Gracious and dearly loved'],
      ['Nora', 'Honor, light, and clarity'],
      ['Zara', 'Blooming flower and radiance'],
      ['Isla', 'Serene island beauty'],
      ['Freya', 'Noble lady of love and spring'],
      ['Sienna', 'Warm reddish-gold earth tone'],
      ['Amara', 'Grace, mercy, and unfading beauty'],
      ['Cora', 'Filled heart and maiden'],
      ['Lila', 'Night beauty and lilac bloom'],
      ['Stella', 'Bright celestial star'],
      ['Naomi', 'Pleasantness and gentle joy'],
      ['Klara', 'Clear, bright, and famous'],
      ['Vera', 'Truth, faith, and sincerity'],
      ['Elise', 'Joyful pledge and promise'],
      ['Talia', 'Gentle morning dew'],
      ['Nova', 'Brilliant new star'],
    ],
    Unisex: [
      ['Rowan', 'Little red-berried tree of life'],
      ['Avery', 'Wise ruler and counselor'],
      ['Quinn', 'Counsel, intelligence, and wisdom'],
      ['Riley', 'Courageous and valiant'],
      ['Jordan', 'Flowing downward like a river'],
      ['Sage', 'Wise, serene, and aromatic herb'],
      ['River', 'Steadfast flowing water'],
      ['Eden', 'Place of delight and peace'],
      ['Skyler', 'Noble scholar and open sky'],
      ['Morgan', 'Sea-born bright circle'],
      ['Parker', 'Keeper of the green park'],
      ['Ellis', 'Benevolent and kind friend'],
      ['Remi', 'Oarsman moving forward'],
      ['Taylor', 'Creative craftsperson'],
      ['Hayden', 'Sunlit valley meadow'],
      ['Finley', 'Fair-haired courageous hero'],
      ['Blake', 'Bright and shining light'],
      ['Charlie', 'Free-spirited and warm'],
      ['Marlowe', 'Driftwood by the tranquil lake'],
      ['Robin', 'Bright fame and spring songbird'],
      ['Wren', 'Lively small songbird'],
      ['Shiloh', 'Tranquil place of peace'],
    ],
  },
  'Classic English': {
    Boy: [
      ['Oliver', 'Peaceful olive tree'],
      ['Arthur', 'Noble bear-like courage'],
      ['Henry', 'Ruler of the home'],
      ['William', 'Resolute protector'],
      ['James', 'Steadfast supplanter'],
      ['Edward', 'Wealthy guardian'],
      ['George', 'Grounded steward of the earth'],
      ['Thomas', 'Loyal twin and companion'],
      ['Charles', 'Free and honorable man'],
      ['Alexander', 'Defender of humanity'],
      ['Samuel', 'Heard with gratitude'],
      ['Benjamin', 'Beloved son of fortune'],
      ['Daniel', 'Wise and just judgment'],
      ['Joseph', 'Abundance and growth'],
      ['Frederick', 'Peaceful ruler'],
      ['Nathaniel', 'Gracious gift'],
      ['Sebastian', 'Venerable and revered'],
      ['Theodore', 'Cherished gift of grace'],
      ['Harrison', 'Strong son of Henry'],
      ['Elliot', 'Steadfast and devoted'],
      ['Alistair', 'Protector of the people'],
      ['Winston', 'Joyful stone'],
    ],
    Girl: [
      ['Charlotte', 'Free, poised, and graceful'],
      ['Eleanor', 'Bright, shining light'],
      ['Elizabeth', 'Devoted and steadfast promise'],
      ['Clara', 'Clear, luminous, and renowned'],
      ['Alice', 'Noble, honest, and kind'],
      ['Evelyn', 'Wished-for child and life'],
      ['Beatrice', 'Bringer of pure joy'],
      ['Victoria', 'Triumph and victory'],
      ['Margaret', 'Precious pearl'],
      ['Audrey', 'Noble strength'],
      ['Hannah', 'Favor and gentle grace'],
      ['Grace', 'Elegance and kindness'],
      ['Florence', 'Flourishing and prosperous'],
      ['Lillian', 'Pure white lily flower'],
      ['Madeline', 'High tower of strength'],
      ['Caroline', 'Joyful song of freedom'],
      ['Catherine', 'Pure and clear-hearted'],
      ['Eloise', 'Healthy, wide, and radiant'],
      ['Harriet', 'Keeper of the hearth'],
      ['Josephine', 'Abundant growth'],
      ['Penelope', 'Clever weaver of stories'],
      ['Rosalie', 'Garden of blooming roses'],
    ],
    Unisex: [
      ['Aubrey', 'Noble ruler of grace'],
      ['Sidney', 'Wide sunlit meadow'],
      ['Cameron', 'Bold highland spirit'],
      ['Devon', 'Deep valley poet'],
      ['Francis', 'Free and generous soul'],
      ['Jamie', 'Steadfast companion'],
      ['Jules', 'Youthful and bright'],
      ['Kelly', 'Lively and bright-headed'],
      ['Kerry', 'Dark-haired woodland traveler'],
      ['Leslie', 'Garden of holly'],
      ['Lindsay', 'Island of linden trees'],
      ['Meredith', 'Great guardian of the sea'],
      ['Noel', 'Joyful winter celebration'],
      ['Reese', 'Ardor and enthusiasm'],
      ['Shannon', 'Wise ancient river'],
      ['Shelby', 'Sheltered willow estate'],
      ['Stacy', 'Resilient and fruitful'],
      ['Tracy', 'Courageous pathfinder'],
      ['Whitney', 'White sunlit island'],
      ['Darcy', 'Strong fortress'],
      ['ashley', 'Ash tree meadow'].map((s, i) => (i === 0 ? 'Ashley' : s)) as [string, string],
      ['Courtney', 'Gracious domain'],
    ],
  },
  Arabic: {
    Boy: [
      ['Zayd', 'Abundance, growth, and prosperity'],
      ['Omar', 'Flourishing, long-lived, and eloquent'],
      ['Tariq', 'Bright morning star'],
      ['Amir', 'Prince, leader, and commander'],
      ['Sami', 'Elevated, noble, and sublime'],
      ['Kareem', 'Generous, noble, and kind'],
      ['Rayan', 'Lush, refreshed, and gateway to peace'],
      ['Zain', 'Beauty, grace, and excellence'],
      ['Malik', 'Sovereign king and master'],
      ['Idris', 'Studious, wise interpreter'],
      ['Faris', 'Skilled knight and horseman'],
      ['Hamza', 'Strong, steadfast lion'],
      ['Bilal', 'Refreshing morning dew'],
      ['Yusuf', 'Abundant in grace and beauty'],
      ['Nabil', 'Honorable and noble-hearted'],
      ['Rami', 'Accurate archer and visionary'],
      ['Adam', 'Born of the earth'],
      ['Luqman', 'Wise philosopher'],
      ['Salman', 'Safe, peaceful, and whole'],
      ['Laith', 'Courageous lion'],
      ['Imran', 'Prosperity and well-built home'],
      ['Jibran', 'Restorer and reward'],
    ],
    Girl: [
      ['Amina', 'Trustworthy, faithful, and serene'],
      ['Layla', 'Enchanting night beauty'],
      ['Nadia', 'Tender, hopeful, and calling'],
      ['Salma', 'Peaceful, safe, and whole'],
      ['Yasmine', 'Fragrant white jasmine blossom'],
      ['Amira', 'Princess and graceful leader'],
      ['Hana', 'Pure bliss and happiness'],
      ['Lina', 'Tender young palm tree'],
      ['Mariam', 'Beloved, exalted, and graceful'],
      ['Farah', 'Joy, delight, and cheerfulness'],
      ['Dalia', 'Gentle grapevine branch'],
      ['Samira', 'Delightful evening companion'],
      ['Rania', 'Gazing with serenity and majesty'],
      ['Inaya', 'Care, concern, and protection'],
      ['Safa', 'Clarity, purity, and calm'],
      ['Aaliyah', 'Exalted, high, and sublime'],
      ['Malak', 'Gentle angel'],
      ['Jana', 'Abundant harvest of paradise'],
      ['Tala', 'Young blooming palm'],
      ['Zara', 'Blooming radiance'],
      ['Noura', 'Luminous inner light'],
      ['Reem', 'Graceful white gazelle'],
    ],
    Unisex: [
      ['Noor', 'Radiant guiding light'],
      ['Iman', 'Faith, trust, and belief'],
      ['Ihsan', 'Excellence, charity, and beauty'],
      ['Salam', 'Peace and harmony'],
      ['Amal', 'Bright hope and aspiration'],
      ['Rida', 'Contentment and satisfaction'],
      ['Wafa', 'Loyalty and faithfulness'],
      ['Shams', 'Warm shining sun'],
      ['Qamar', 'Luminous full moon'],
      ['Badr', 'Full moon at its peak'],
      ['Joud', 'Boundless generosity'],
      ['Karam', 'Nobility and open-heartedness'],
      ['Majd', 'Glory and honor'],
      ['Rayan', 'Fresh, thriving, and serene'],
      ['Safa', 'Pure clarity'],
      ['Taj', 'Royal crown'],
      ['Wissam', 'Badge of honor'],
      ['Yusr', 'Ease, comfort, and prosperity'],
      ['Zaki', 'Pure, intelligent, and fragrant'],
      ['Naim', 'Tranquil blessing'],
      ['Hadi', 'Calm guide'],
      ['Rahi', 'Gentle wanderer'],
    ],
  },
  'Nature & Mythic': {
    Boy: [
      ['Orion', 'Hunter constellation of stars'],
      ['Zephyr', 'Gentle warm west wind'],
      ['Forrest', 'Dweller of peaceful woods'],
      ['Jasper', 'Treasured speckled gemstone'],
      ['Caspian', 'Vast shimmering sea'],
      ['Cedar', 'Tall, resilient evergreen tree'],
      ['Phoenix', 'Immortal bird of renewal'],
      ['Evander', 'Good, strong hero'],
      ['Leander', 'Lion-hearted traveler'],
      ['Apollo', 'Radiant light and music'],
      ['Sylvan', 'Spirit of the forest'],
      ['Flint', 'Steady spark of stone'],
      ['River', 'Life-giving flowing water'],
      ['Canyon', 'Carved natural wonder'],
      ['Hawk', 'Keen-eyed sky watcher'],
      ['Alder', 'Strong lakeside tree'],
      ['Sol', 'Bright golden sun'],
      ['Bram', 'Wild bramble blossom'],
      ['Griffin', 'Winged mythical guardian'],
      ['Linden', 'Graceful flowering tree'],
      ['Rowan', 'Protective red-berried tree'],
      ['Orson', 'Courageous bear cub'],
    ],
    Girl: [
      ['Aurora', 'Golden dawn light in the sky'],
      ['Iris', 'Vibrant rainbow messenger'],
      ['Willow', 'Graceful, flexible willow tree'],
      ['Hazel', 'Wise woodland hazelnut tree'],
      ['Ivy', 'Evergreen fidelity and strength'],
      ['Flora', 'Goddess of blooming flowers'],
      ['Daphne', 'Sweet laurel tree'],
      ['Meadow', 'Open sunlit field of wildflowers'],
      ['Coral', 'Jewel of the ocean reef'],
      ['Autumn', 'Season of golden harvest'],
      ['Wren', 'Cheerful woodland songbird'],
      ['Celeste', 'Heavenly sky'],
      ['Athena', 'Wisdom, craft, and courage'],
      ['Lyra', 'Starry harp constellation'],
      ['Saffron', 'Precious golden spice flower'],
      ['Juniper', 'Evergreen berry tree'],
      ['Marigold', 'Golden sun-blooming flower'],
      ['Skye', 'Vast open heavens'],
      ['Clover', 'Lucky wild meadow bloom'],
      ['Marina', 'Born of the clear sea'],
      ['Fern', 'Quiet forest frond'],
      ['Ember', 'Warm glowing hearth spark'],
    ],
    Unisex: [
      ['Ocean', 'Boundless blue sea'],
      ['Sky', 'Limitless open atmosphere'],
      ['Ash', 'Resilient woodland tree'],
      ['Rain', 'Refreshing shower of renewal'],
      ['Briar', 'Wild thorny rosebush'],
      ['Sage', 'Fragrant herb of wisdom'],
      ['Lark', 'Joyful morning songbird'],
      ['Lake', 'Still mirror of water'],
      ['Onyx', 'Sleek protective black stone'],
      ['Indigo', 'Deep twilight blue'],
      ['Echo', 'Mythic resonant voice'],
      ['Breeze', 'Light refreshing wind'],
      ['Cypress', 'Tall graceful evergreen'],
      ['Harbor', 'Safe coastal shelter'],
      ['Solstice', 'Turning point of sunlight'],
      ['Sequoia', 'Giant ancient redwood'],
      ['Moss', 'Soft green forest carpet'],
      ['Reed', 'Slender riverside grass'],
      ['Vale', 'Peaceful green valley'],
      ['Storm', 'Bold force of nature'],
      ['Frost', 'Crisp winter sparkle'],
      ['Cedar', 'Warm aromatic timber'],
    ],
  },
};

export function getBabyNames(
  gender: BabyGender,
  origin: BabyOrigin,
  startsWith = '',
  seed = 0,
): BabyNameEntry[] {
  const raw = RAW_BABY_NAMES[origin][gender];
  const letter = startsWith.trim().toLowerCase().slice(0, 1);

  let pool: BabyNameEntry[] = raw.map(([name, meaning]) => ({
    name,
    meaning,
    origin,
    gender,
  }));

  if (letter) {
    const exact = pool.filter((item) => item.name.toLowerCase().startsWith(letter));
    if (exact.length >= 20) {
      pool = exact;
    } else {
      // Supplement with matching starting letter from other origins of the same gender
      const extras: BabyNameEntry[] = [];
      (Object.keys(RAW_BABY_NAMES) as BabyOrigin[]).forEach((orig) => {
        if (orig === origin) return;
        for (const [n, m] of RAW_BABY_NAMES[orig][gender]) {
          if (n.toLowerCase().startsWith(letter) && !exact.some((e) => e.name === n)) {
            extras.push({ name: n, meaning: m, origin: orig, gender });
          }
        }
      });
      pool = [...exact, ...extras];
      // Fill remainder if still < 20 so the user always sees filtered hits first
      if (pool.length === 0) {
        pool = raw.map(([name, meaning]) => ({ name, meaning, origin, gender }));
      }
    }
  }

  const shifted = pool.map((_, idx) => pool[(idx + seed) % pool.length]);
  return shifted.slice(0, 20);
}

// 4. Curated Pet Names Database (20+ names per Pet Type × Vibe)
export type PetType = 'Dog' | 'Cat' | 'Rabbit' | 'Bird';
export type PetVibe = 'Cute' | 'Funny' | 'Royal' | 'Classic';

export interface PetNameEntry {
  name: string;
  tagline: string;
}

const PET_NAME_DB: Record<PetType, Record<PetVibe, Array<[string, string]>>> = {
  Dog: {
    Cute: [
      ['Mochi', 'Soft, sweet, and cuddly'],
      ['Biscuit', 'Warm golden-hearted pup'],
      ['Peanut', 'Tiny bundle of big energy'],
      ['Teddy', 'Fluffy huggable best friend'],
      ['Coco', 'Sweet cocoa-colored charm'],
      ['Daisy', 'Sunny and cheerful companion'],
      ['Pebbles', 'Playful little explorer'],
      ['Waffles', 'Golden morning snuggler'],
      ['Noodle', 'Wiggly and lovable goofball'],
      ['Honey', 'Gentle, loyal sweetheart'],
      ['Muffin', 'Warm kitchen shadow'],
      ['Poppy', 'Bright bounce in every step'],
      ['Pippin', 'Curious little adventurer'],
      ['Milo', 'Affectionate and bright-eyed'],
      ['Sunny', 'Instant mood lifter'],
      ['Cinnamon', 'Spunky and cozy furball'],
      ['Bean', 'Compact and full of zoomies'],
      ['Lulu', 'Lively sweetheart'],
      ['Cookie', 'Always ready for treats'],
      ['Toby', 'Gentle, friendly soul'],
    ],
    Funny: [
      ['Bark Twain', 'Literary genius of the park'],
      ['Sir Wagsalot', 'Tail never stops moving'],
      ['Chewbacca', 'Furry co-pilot with opinions'],
      ['Bork', 'Loud opinions on mail trucks'],
      ['Nugget', 'Snack-motivated champion'],
      ['Pickles', 'Always in a silly situation'],
      ['Tater Tot', 'Small, round, and unstoppable'],
      ['Nacho', 'Cheesy grin on command'],
      ['Droolius', 'Water bowl splash specialist'],
      ['Zoomie', '3 AM hallway sprinter'],
      ['Sausage', 'Snack inspector general'],
      ['Houdini', 'Master of escaping the yard'],
      ['Gouda', 'A genuinely gouda boy/girl'],
      ['Wiggles', 'Full-body tail wagging'],
      ['Pudding', 'Melts straight onto the couch'],
      ['Frito', 'Tiny paws with big personality'],
      ['Snickers', 'Sweet with a nutty streak'],
      ['Churro', 'Crunchy bark, soft heart'],
      ['Meatball', 'Sturdy, round, and proud'],
      ['Boomerang', 'Always returns for belly rubs'],
    ],
    Royal: [
      ['Duke', 'Noble guardian of the home'],
      ['Duchess', 'Poised and graceful'],
      ['Apollo', 'Radiant golden leader'],
      ['Athena', 'Clever and watchful protector'],
      ['Caesar', 'Commanding presence'],
      ['Cleo', 'Regal and confident'],
      ['King', 'Proud ruler of the sofa'],
      ['Queenie', 'Expects VIP belly rubs'],
      ['Thor', 'Strong and loyal thunderbolt'],
      ['Baron', 'Distinguished gentleman'],
      ['Zara', 'Sleek royal elegance'],
      ['Rex', 'Timeless king of pups'],
      ['Freya', 'Graceful Nordic spirit'],
      ['Sterling', 'Polished and dependable'],
      ['Winston', 'Dignified and calm'],
      ['Sovereign', 'Born leader of the pack'],
      ['Titus', 'Courageous and steady'],
      ['Giselle', 'Refined and agile'],
      ['Atlas', 'Strong mountain companion'],
      ['Aurelia', 'Golden-hearted nobility'],
    ],
    Classic: [
      ['Max', 'Loyal all-time favorite'],
      ['Bella', 'Warm and timeless beauty'],
      ['Charlie', 'Friendly to everyone'],
      ['Buddy', 'True lifelong companion'],
      ['Lucy', 'Bright and playful'],
      ['Cooper', 'Dependable adventure pal'],
      ['Rocky', 'Tough outside, soft inside'],
      ['Luna', 'Gentle moonlight shadow'],
      ['Bailey', 'Easygoing family favorite'],
      ['Sadie', 'Sweet and attentive'],
      ['Jack', 'Clever and spirited'],
      ['Molly', 'Kind and comforting'],
      ['Bruno', 'Strong, steady protector'],
      ['Chloe', 'Lively and affectionate'],
      ['Oscar', 'Charming old soul'],
      ['Ruby', 'Precious family gem'],
      ['Teddy', 'Warm classic cuddlebug'],
      ['Maggie', 'Loyal neighborhood star'],
      ['Sam', 'Always right by your side'],
      ['Simba', 'Brave golden heart'],
    ],
  },
  Cat: {
    Cute: [
      ['Mochi', 'Squishy purr machine'],
      ['Peaches', 'Soft pastel daydreamer'],
      ['Mittens', 'Adorable white-pawed jumper'],
      ['Boba', 'Sweet dark-eyed charmer'],
      ['Nori', 'Sleek little kitchen ninja'],
      ['Clover', 'Lucky window-sill napper'],
      ['Cupcake', 'Sweetest purr in town'],
      ['Willow', 'Graceful silent stepper'],
      ['Puff', 'Cloud of cozy fluff'],
      ['Pip', 'Tiny chirping explorer'],
      ['Kiki', 'Playful curious spirit'],
      ['Buttercup', 'Warm sunny lap cat'],
      ['Yuki', 'Soft snow-white beauty'],
      ['Mimi', 'Dainty and affectionate'],
      ['Tofu', 'Gentle creamy loaf'],
      ['Pixie', 'Quick-footed mischief maker'],
      ['Maple', 'Warm autumn coat'],
      ['Bambi', 'Big expressive eyes'],
      ['Lola', 'Sassy cuddle lover'],
      ['Sushi', 'Curled up neat as a roll'],
    ],
    Funny: [
      ['Catniss', 'Champion of laser dots'],
      ['Meowzilla', 'Tiny ruler of the living room'],
      ['Sir Purrsalot', 'Loud engine on every lap'],
      ['Chairmen Meow', 'Strict 5 AM breakfast schedule'],
      ['Toast', 'Expert bread-loaf poser'],
      ['Tuna', 'Teleports when a can opens'],
      ['Noodle', 'Liquid in any cardboard box'],
      ['Socks', 'Steals laundry with pride'],
      ['Gremlin', 'Midnight hallway parkour pro'],
      ['Crouton', 'Crunchy attitude, soft belly'],
      ['Whiskers', 'Knows all household secrets'],
      ['Pesto', 'Spicy playful ambush artist'],
      ['Gnocchi', 'Plump pillow connoisseur'],
      ['Zelda', 'Questing after red dots'],
      ['Chonk', 'Majestic sofa paperweight'],
      ['Sneezy', 'Dramatic tiny sneezes'],
      ['Banjo', 'Quirky musical meows'],
      ['Waffles', 'Always sitting on the keyboard'],
      ['Bloop', 'Boopable pink nose'],
      ['Oatmeal', 'Warm, cozy, and unbothered'],
    ],
    Royal: [
      ['Cleopatra', 'Queen of every sunlit spot'],
      ['Pharaoh', 'Ancient poise and mystery'],
      ['Duchess', 'Velvet-pawed aristocrat'],
      ['Emperor', 'Rules the house effortlessly'],
      ['Saffron', 'Rare and radiant treasure'],
      ['Sphinx', 'Keeper of quiet riddles'],
      ['Valkyrie', 'Fierce and majestic hunter'],
      ['Czar', 'Commands top bookshelf'],
      ['Tiara', 'Sparkling high-born charm'],
      ['Sable', 'Luxurious silky coat'],
      ['Arthur', 'Calm noble gentleman'],
      ['Bastet', 'Mythic feline guardian'],
      ['Celeste', 'Heavenly serene gaze'],
      ['Orion', 'Starry midnight wanderer'],
      ['Baroness', 'Never rushes for anyone'],
      ['Regal', 'Unmistakable royal posture'],
      ['Juno', 'Dignified and watchful'],
      ['Caspian', 'Deep mysterious eyes'],
      ['Ophelia', 'Poetic velvet grace'],
      ['Zephyr', 'Silent breeze across rooms'],
    ],
    Classic: [
      ['Oliver', 'Charming classic tabby'],
      ['Luna', 'Sleek moonlit beauty'],
      ['Leo', 'Mini household lion'],
      ['Bella', 'Graceful and sweet'],
      ['Milo', 'Curious friendly explorer'],
      ['Simba', 'Proud sunlit lounger'],
      ['Cleo', 'Timeless feline elegance'],
      ['Shadow', 'Follows you silently everywhere'],
      ['Smokey', 'Soft misty-gray coat'],
      ['Ginger', 'Warm fiery personality'],
      ['Oreo', 'Crisp tuxedo pattern'],
      ['Tiger', 'Bold striped adventurer'],
      ['Felix', 'Lucky and clever'],
      ['Chloe', 'Sweet independent soul'],
      ['Jasper', 'Quiet dignified friend'],
      ['Lily', 'Gentle and graceful'],
      ['Oscar', 'Expressive old-school charm'],
      ['Nala', 'Playful and affectionate'],
      ['Charlie', 'Easygoing lap companion'],
      ['Kitty', 'Classic and universally loved'],
    ],
  },
  Rabbit: {
    Cute: [
      ['Clover', 'Loves fresh green nibbles'],
      ['Cotton', 'Soft cloud of fluff'],
      ['Thumper', 'Happy energetic hops'],
      ['Cinnabun', 'Sweet swirled coat'],
      ['Mochi', 'Round cozy bunny loaf'],
      ['Marshmallow', 'Pillow-soft snuggler'],
      ['Hazel', 'Warm woodland charm'],
      ['Bramble', 'Curious garden hopper'],
      ['Daisy', 'Bright spring binkies'],
      ['Pip', 'Tiny twitching nose'],
      ['Nibbles', 'Carrot connoisseur'],
      ['Butterscotch', 'Golden velvety ears'],
      ['Pebble', 'Smooth and calm'],
      ['Snowball', 'Fluffy winter charm'],
      ['Truffle', 'Sweet earthy coat'],
      ['Honeybun', 'Affectionate gentle hopper'],
      ['Sprout', 'Small and full of spring'],
      ['Dandelion', 'Sunny meadow lover'],
      ['Flopsy', 'Adorable floppy ears'],
      ['Lulu', 'Lively little jumper'],
    ],
    Funny: [
      ['Sir Hopsalot', 'Olympic living-room jumper'],
      ['Bun Jovi', 'Rockstar of the hay rack'],
      ['Fluffernutter', 'Maximum puffiness achieved'],
      ['Chompers', 'Speed-eats leafy greens'],
      ['Boing', 'Springs straight into the air'],
      ['Dustbunny', 'Hides right under the sofa'],
      ['Smores', 'Toasted marshmallow markings'],
      ['Tater', 'Shaped like a happy potato'],
      ['Binky', 'Celebrates snacks with flips'],
      ['Waffles', 'Always begging for banana'],
      ['Turnip', 'Root vegetable enthusiast'],
      ['Zippy', 'Fastest lap around the rug'],
      ['Puffball', '90% fur, 10% sass'],
      ['Nugget', 'Pocket-sized chaos'],
      ['Crumbs', 'Leaves hay trails everywhere'],
      ['Cheerio', 'Bouncy morning energy'],
      ['Beanbag', 'Flops sideways for naps'],
      ['Sniffles', 'Non-stop nose wiggles'],
      ['Pretzel', 'Twists mid-hop'],
      ['Houdini', 'Slips past every baby gate'],
    ],
    Royal: [
      ['Duchess', 'Graceful velvet ears'],
      ['Prince', 'Dignified garden ruler'],
      ['Velvet', 'Luxuriously silky fur'],
      ['Pearl', 'Luminous white sheen'],
      ['Baron', 'Distinguished whiskers'],
      ['Aurora', 'Gentle morning light'],
      ['Sovereign', 'Commands the best greens'],
      ['Sterling', 'Silver-tipped elegance'],
      ['Lady', 'Poised and refined'],
      ['Arthur', 'Noble gentle spirit'],
      ['Giselle', 'Ballet-like binkies'],
      ['Jasper', 'Gemstone brilliance'],
      ['Clara', 'Classic timeless grace'],
      ['Caspian', 'Calm royal demeanor'],
      ['Ruby', 'Treasured little companion'],
      ['Winston', 'Thoughtful observer'],
      ['Celeste', 'Serene and airy'],
      ['Opal', 'Shimmering soft coat'],
      ['Regal', 'Tall attentive ears'],
      ['Aurelia', 'Golden warmth'],
    ],
    Classic: [
      ['Peter', 'Storybook garden classic'],
      ['Bugs', 'Clever carrot fan'],
      ['Cottontail', 'Iconic fluffy tail'],
      ['Oreo', 'Black-and-white favorite'],
      ['Lola', 'Friendly and energetic'],
      ['Bambi', 'Sweet gentle eyes'],
      ['Pepper', 'Speckled lively friend'],
      ['Coco', 'Rich chocolate fur'],
      ['Bella', 'Beloved classic name'],
      ['Milo', 'Playful and trusting'],
      ['Snowy', 'Pure white classic'],
      ['Ginger', 'Warm copper fur'],
      ['Charlie', 'Friendly to every guest'],
      ['Benny', 'Sweet-natured bunny'],
      ['Molly', 'Calm and cuddly'],
      ['Shadow', 'Soft dark coat'],
      ['Sunny', 'Cheerful morning hopper'],
      ['Jack', 'Spirited jumper'],
      ['Rosie', 'Delicate pink nose'],
      ['Oliver', 'Gentle lifelong friend'],
    ],
  },
  Bird: {
    Cute: [
      ['Kiwi', 'Bright green bundle of joy'],
      ['Mango', 'Tropical sunny feathers'],
      ['Pip', 'Sweet cheerful chirps'],
      ['Sunny', 'Radiant morning singer'],
      ['Peaches', 'Soft pastel plumage'],
      ['Bluebell', 'Delicate sky-blue charm'],
      ['Chirpy', 'Always greeting the sunrise'],
      ['Skye', 'Free airy spirit'],
      ['Lulu', 'Playful perch dancer'],
      ['Lemon', 'Zesty yellow feathers'],
      ['Mochi', 'Round fluffy little puff'],
      ['Tweety', 'Classic sweet whistles'],
      ['Berry', 'Loves fruity treats'],
      ['Coco', 'Warm tropical vibes'],
      ['Nori', 'Clever little bobber'],
      ['Pebble', 'Cute compact companion'],
      ['Doodle', 'Whistles silly tunes'],
      ['Pixie', 'Quick fluttering wings'],
      ['Daisy', 'Bright and welcoming'],
      ['Tiki', 'Island energy every day'],
    ],
    Funny: [
      ['Beakachu', 'Electric personality'],
      ['Sir Squawks', 'Loud morning alarm clock'],
      ['Wingman', 'Always sits on your shoulder'],
      ['Nugget', 'Tiny feathered comedian'],
      ['Polly-ester', 'Retro fashion feathers'],
      ['Featherlock', 'Inspects every shiny object'],
      ['Chatterbox', 'Never runs out of gossip'],
      ['Squeaky', 'Hilarious tiny whistles'],
      ['Bloop', 'Goofy head bobs'],
      ['Nacho', 'Crunchy seed fanatic'],
      ['Kazoo', 'Sounds like a brass band'],
      ['Pesto', 'Spicy green feathers'],
      ['Taco', 'Festive colorful wings'],
      ['Ziggy', 'Zips from perch to perch'],
      ['Pickles', 'Quirky little imitator'],
      ['Flapjack', 'Enthusiastic wing stretches'],
      ['Ringo', 'Taps rhythm on the cage'],
      ['Salsa', 'Loves dancing to music'],
      ['Waffles', 'Breakfast table visitor'],
      ['Giggles', 'Laughs right back at you'],
    ],
    Royal: [
      ['Phoenix', 'Majestic fiery plumage'],
      ['Apollo', 'Master of golden song'],
      ['Cleo', 'Regal crested beauty'],
      ['Saffron', 'Rich golden elegance'],
      ['Emperor', 'Commands the highest perch'],
      ['Aurora', 'Iridescent dawn colors'],
      ['Zephyr', 'Graceful glider'],
      ['Athena', 'Wise observant eyes'],
      ['Caspian', 'Deep ocean-blue wings'],
      ['Duchess', 'Poised feathered noble'],
      ['Orion', 'Starry night elegance'],
      ['Sapphire', 'Jewel-toned brilliance'],
      ['Emerald', 'Vibrant royal green'],
      ['Sol', 'Bright sovereign sun'],
      ['Sterling', 'Sleek silver sheen'],
      ['Juno', 'Watchful and proud'],
      ['Aurelia', 'Gilded songbird'],
      ['Baron', 'Distinguished whistle'],
      ['Celeste', 'Sky-born serenity'],
      ['Titan', 'Bold confident wings'],
    ],
    Classic: [
      ['Rio', 'Vibrant carnival spirit'],
      ['Sky', 'Timeless avian favorite'],
      ['Polly', 'Classic talking companion'],
      ['Charlie', 'Friendly shoulder buddy'],
      ['Buddy', 'Loyal whistling friend'],
      ['Blue', 'Crisp cerulean feathers'],
      ['Ruby', 'Bright red accent'],
      ['Jasper', 'Warm classic name'],
      ['Bella', 'Sweet singing star'],
      ['Max', 'Bold and curious'],
      ['Olive', 'Calm green plumage'],
      ['Pepper', 'Energetic and clever'],
      ['Sammy', 'Chatty household pal'],
      ['Coco', 'Universally loved'],
      ['Robin', 'Classic songbird charm'],
      ['Lola', 'Lively affectionate bird'],
      ['Oscar', 'Smart quick learner'],
      ['Pearl', 'Soft luminous feathers'],
      ['Milo', 'Sweet everyday friend'],
      ['Zazu', 'Faithful witty advisor'],
    ],
  },
};

export function getPetNames(petType: PetType, vibe: PetVibe, seed = 0): PetNameEntry[] {
  const pool = PET_NAME_DB[petType][vibe];
  return pool.map((_, idx) => {
    const [name, tagline] = pool[(idx + seed) % pool.length];
    return { name, tagline };
  });
}

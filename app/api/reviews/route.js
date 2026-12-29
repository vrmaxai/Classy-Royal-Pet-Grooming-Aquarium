import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

/* =====================================================================
   SETTINGS (Cost Optimized, Fast & Hard-Locked Model)
   Permanent Length Rule: 3 to 6 Lines Maximum (Strictly 20 to 50 Words)
   Thinking-Safe Config: thinkingLevel:'minimal' + MAX_OUTPUT_TOKENS:600
   ===================================================================== */
const MODEL = 'gemini-3.5-flash-lite'; // Hard-locked: sabse fast aur sasta model
const MAX_ROUNDS = 3;                   // Rounds 1-2 strict, Round 3 relaxed fallback
const CALL_TIMEOUT_MS = 12000;          // 12 second timeout
const MAX_OUTPUT_TOKENS = 600;          // Safe headroom for Gemini 3.5 thinking + 20-50 word review
const HISTORY_SIZE = 120;               // Server memory: pichhle 120 reviews track honge
const RECENT_WINDOW = 25;               // Lagatar 25 reviews me pattern repeat nahi hoga

/* =====================================================================
   BUSINESS PACK  (Client: Classy Royal Pet Grooming, Kharadi, Pune)
   Verified Address: Shop No. A/8, Cheryl Building, Kolte Patil,
                     Near City Vista, Fountain Road, Downtown Rd,
                     Ashoka Nagar, Kharadi, Pune, Maharashtra 411014
   Verified Phone: +91 90282 68282 | Rating: 5.0★ (467 Reviews) | 7+ Years Exp
   Timings: Mon–Sun 9:00 AM – 9:00 PM | Key Groomer Mentioned: Vikas
   STRICT 2-SERVICE FOCUS ONLY:
   1. Dog Grooming:
      - Routine bath & gentle blow-drying, breed-style full haircut,
        hygiene trim, de-shedding, nail clipping, ear cleaning, teeth brushing,
        paw care, soft fluffy coat & patient stress-free handling
   2. Cat Grooming:
      - Calm, stress-free cat & kitten grooming, gentle bath & dry,
        dry brushing, de-shedding, nail clipping, ear & eye cleaning,
        tidy hygiene trim & reassuring handling for nervous felines
   ===================================================================== */
const OWNER_NAME = process.env.OWNER_NAME || 'Vikas';
const SHOP_WORD = 'dog and cat pet grooming salon';
const PRODUCT_WORD = 'dog grooming or cat grooming';

// Strict 2-Category Focus Groups (MODEL_SERIES):
const MODEL_SERIES = [
  { n: 'dog grooming|dog bath|breed trim|dog haircut|puppy grooming', w: 10, variants: [['Dog Full Grooming & Breed Trim', 5], ['Dog Bath, Blow-Dry & De-shedding', 5], ['Dog Nail Clipping & Hygiene Trim', 4]] },
  { n: 'cat grooming|kitten grooming|cat bath|feline grooming',       w: 10, variants: [['Gentle Cat & Kitten Grooming', 5], ['Cat Hygiene Trim & De-shedding', 5], ['Cat Nail, Ear & Eye Cleaning', 4]] },
];

// Dedicated Local SEO Keywords — Strictly Dog Grooming & Cat Grooming in Kharadi, Pune
const SEO_KEYWORDS = [
  'best pet grooming in Kharadi Pune',
  'Classy Royal Pet Grooming Pune',
  'dog grooming salon near City Vista Kharadi',
  'cat and kitten grooming in Kharadi Pune',
  'pet grooming salon on Fountain Road Downtown Rd Kharadi',
  'best dog grooming in Kharadi Pune',
  'best cat grooming in Kharadi Pune',
  'gentle pet groomer near Kolte Patil Kharadi',
  'top rated pet grooming salon in Pune Maharashtra',
  'dog bath and breed trim in Kharadi Pune',
  'stress free grooming for nervous pets in Pune',
  'dog and cat grooming studio in Kharadi Pune',
  'trusted pet groomer in Kharadi Pune',
  'hygienic pet grooming near Cheryl Building Kharadi',
];

const KEYWORD_PLACEMENTS = [
  'in the first half of the review (never as the very first words)',
  'somewhere naturally in the middle of the review',
  'near the end of the review',
  'wherever it blends most naturally into a sentence',
];

// Topics — Strictly Dog Grooming & Cat Grooming sub-angles only
const TOPICS = {
  dog_bath_haircut: {
    id: 'dog_bath_haircut',
    category: 'dog',
    text: 'dog bath, gentle blow-drying and breed-style haircut: leaves dogs spotless, soft, fluffy and smelling fresh with neat finishing',
    must: /dog|dogs|pup|puppy|bath|drying|haircut|trim|breed|fluffy|coat|groom/i,
    forbid: /\b(cat|cats|kitten|kittens|feline)\b/i,
  },
  dog_nail_ear_hygiene: {
    id: 'dog_nail_ear_hygiene',
    category: 'dog',
    text: 'dog grooming hygiene care: careful nail clipping, ear cleaning, paw care, teeth brushing and neat sanitary trimming without hurting the dog',
    must: /dog|dogs|pup|puppy|nail|nails|ear|ears|paw|hygiene|teeth|trim|groom/i,
    forbid: /\b(cat|cats|kitten|kittens|feline)\b/i,
  },
  dog_deshedding_vikas: {
    id: 'dog_deshedding_vikas',
    category: 'dog',
    text: 'stress-free dog grooming and de-shedding: patient handling by groomer Vikas that keeps nervous or first-time dogs completely relaxed while leaving coats light and tangle-free',
    must: /dog|dogs|pup|puppy|de-shedding|deshedding|coat|fur|vikas|patient|gentle|stress|groom/i,
    forbid: /\b(cat|cats|kitten|kittens|feline)\b/i,
  },
  cat_gentle_grooming: {
    id: 'cat_gentle_grooming',
    category: 'cat',
    text: 'calm and gentle cat and kitten grooming: soft, quiet handling that keeps felines relaxed during bath, drying and neat coat brushing',
    must: /cat|cats|kitten|kittens|feline|bath|dry|brush|calm|gentle|groom/i,
    forbid: /\b(dog|dogs|pup|puppy|puppies|canine)\b/i,
  },
  cat_hygiene_nail_eye: {
    id: 'cat_hygiene_nail_eye',
    category: 'cat',
    text: 'cat grooming hygiene care: delicate nail clipping, ear cleaning, eye cleaning, dry brushing and tidy sanitary trim done with zero stress',
    must: /cat|cats|kitten|kittens|feline|nail|nails|ear|eye|hygiene|trim|groom/i,
    forbid: /\b(dog|dogs|pup|puppy|puppies|canine)\b/i,
  },
  cat_deshedding_vikas: {
    id: 'cat_deshedding_vikas',
    category: 'cat',
    text: 'patient cat de-shedding and fur care: gentle de-shedding and reassuring care by groomer Vikas so even shy cats stay comfortable and come home super soft',
    must: /cat|cats|kitten|kittens|feline|de-shedding|deshedding|fur|coat|vikas|patient|shy|groom/i,
    forbid: /\b(dog|dogs|pup|puppy|puppies|canine)\b/i,
  },
  clean_hygienic_setup: {
    id: 'clean_hygienic_setup',
    category: 'shared',
    text: 'clean, hygienic grooming salon setup near City Vista on Fountain Road, Kharadi with tidy tables, patient staff and comfortable environment for pets',
    must: /clean|hygien|neat|tidy|setup|kharadi|pune|city vista|fountain road|comfortable|groom/i,
  },
  vikas_patient_handling: {
    id: 'vikas_patient_handling',
    category: 'shared',
    text: 'patient, loving handling by groomer Vikas and team: close attention to detail and calm reassurance that makes nervous or first-time pets feel safe',
    must: /vikas|groomer|patient|gentle|stress-free|stress free|nervous|first-time|detail|handle|handling|staff/i,
  },
  location_repeat: {
    id: 'location_repeat',
    category: 'shared',
    text: 'easy-to-reach Kharadi Pune location at Shop No. A/8, Cheryl Building (Kolte Patil) near City Vista on Fountain Road where pet parents happily return',
    must: /kharadi|pune|city vista|fountain road|downtown|kolte patil|cheryl|location|again|regular|recommend/i,
  },
};

// STRICTLY 2 BUTTONS ONLY: "Dog Grooming" and "Cat Grooming"
const CHIPS = {
  'Dog Grooming': {
    id: 'chip_dog_grooming',
    text: 'gentle, thorough dog grooming — routine bath, blow-drying, breed-style haircut, de-shedding, nail clipping, ear cleaning and hygiene trim',
    must: /dog|dogs|pup|puppy|bath|drying|haircut|trim|breed|de-shedding|nail|ear|fluffy|groom/i,
    forbid: /\b(cat|cats|kitten|kittens|feline)\b/i,
    strictRule: 'Focus strictly on Dog Grooming (dog bath, blow-drying, breed-style haircut, de-shedding, nail clipping, ear cleaning, hygiene trim, patient handling). NEVER mention cats, kittens, or any unrelated services.',
    personas: [
      'a dog parent in Kharadi Pune who brought their pup for a bath, blow-dry and breed-style trim, thrilled with how soft, clean and happy the dog came out',
      'a pet parent near City Vista Kharadi whose nervous first-time dog stayed completely calm with groomer Vikas during haircut and nail clipping',
      'a local resident from Fountain Road Kharadi who regularly brings their dog here for de-shedding, ear cleaning and hygiene trims, warm and genuine tone',
      'a straightforward dog owner in Pune who cares most about clean grooming tables, gentle handling and a neat breed cut',
    ],
    buyerLines: [
      'You brought your dog for a bath, blow-drying and breed-style haircut here.',
      'You booked a dog grooming session with nail clipping, ear cleaning and hygiene trimming.',
      'You brought your dog for de-shedding and a refreshing bath at Classy Royal Pet Grooming.',
    ],
    openers: [
      'start with how happy, fluffy and fresh-smelling your dog looked right after the grooming session',
      'start with how patiently groomer Vikas calmed your nervous dog through the bath and blow-dry',
      'start with the neat breed-style haircut and tidy paw hygiene finish on your pup',
      'start with how clean and hygienic the grooming tables felt near City Vista on Fountain Road',
      'start casually in the middle of a thought about how easy dog grooming feels when your pup actually enjoys going',
      'start directly with your honest verdict on their careful nail clipping, ear cleaning and de-shedding',
    ],
    middleFlows: [
      'highlight the neat breed-style haircut, gentle blow-drying and tangle-free soft coat that left your dog looking adorable',
      'mention how gently they handled nail clipping, ear cleaning, paw care and sanitary trimming without making your dog anxious',
      'describe how patient groomer Vikas stayed with a nervous dog inside a clean, well-maintained Kharadi salon setup',
    ],
    seoKeywords: [
      'best dog grooming in Kharadi Pune',
      'dog grooming salon near City Vista Kharadi',
      'dog bath and breed trim in Kharadi Pune',
      'Classy Royal Pet Grooming Pune',
      'best pet grooming in Kharadi Pune',
    ],
  },
  'Cat Grooming': {
    id: 'chip_cat_grooming',
    text: 'calm, stress-free cat and kitten grooming — gentle bath and dry, dry brushing, de-shedding, nail clipping, ear and eye cleaning and tidy hygiene trim',
    must: /cat|cats|kitten|kittens|feline|calm|gentle|bath|brush|de-shedding|nail|ear|eye|groom/i,
    forbid: /\b(dog|dogs|pup|puppy|puppies|canine)\b/i,
    strictRule: 'Focus strictly on Cat Grooming (calm cat & kitten grooming, gentle bath & dry, dry brushing, de-shedding, nail clipping, ear & eye cleaning, hygiene trim, patient handling). NEVER mention dogs, puppies, or any unrelated services.',
    personas: [
      'a cat parent in Kharadi Pune relieved to find calm, patient cat and kitten grooming where their feline stayed completely relaxed',
      'a kitten owner near Fountain Road Kharadi impressed by the gentle dry brushing, nail clipping, ear and eye cleaning',
      'a cat owner in Pune whose shy cat usually hates baths but stayed surprisingly calm in groomer Vikas’s gentle hands',
      'a straightforward cat parent in Kharadi who values a quiet, clean salon and careful feline de-shedding',
    ],
    buyerLines: [
      'You booked a calm, gentle grooming session for your cat here.',
      'You brought your kitten for nail clipping, ear and eye cleaning and soft brushing.',
      'You visited Classy Royal Pet Grooming for cat de-shedding and a stress-free bath.',
    ],
    openers: [
      'start with how calm and stress-free your shy cat stayed through the entire grooming session',
      'start with how hard it usually is to find gentle cat grooming in Pune until finding this Kharadi salon',
      'start with how soft, clean and tangle-free your cat’s coat felt after their de-shedding and dry brushing',
      'start with how gently groomer Vikas handled your kitten’s nail clipping, ear cleaning and eye cleaning',
      'start casually in the middle of a thought about your cat coming home relaxed and spotless',
      'start directly with your plain verdict on the quiet, hygienic feline grooming care near City Vista',
    ],
    middleFlows: [
      'mention how softly and patiently they handled your cat through the bath, gentle drying and neat hygiene trim with zero panic',
      'highlight the delicate nail clipping, ear cleaning, eye cleaning and effective de-shedding that kept your feline comfortable',
      'describe how reassuring groomer Vikas and the tidy Kharadi salon felt for a nervous first-time kitten',
    ],
    seoKeywords: [
      'best cat grooming in Kharadi Pune',
      'cat and kitten grooming in Kharadi Pune',
      'Classy Royal Pet Grooming Pune',
      'stress free grooming for nervous pets in Pune',
      'best pet grooming in Kharadi Pune',
    ],
  },
};

const ALL_MAIN_TOPICS = [
  'dog_bath_haircut',
  'dog_nail_ear_hygiene',
  'dog_deshedding_vikas',
  'cat_gentle_grooming',
  'cat_hygiene_nail_eye',
  'cat_deshedding_vikas',
];

const SUPPORTING_TOPICS = [
  'clean_hygienic_setup',
  'vikas_patient_handling',
  'location_repeat',
];

const PERSONAS = [
  { id: 'kharadi_dog_parent', cls: 'upper', text: 'a dog parent from Kharadi Pune who brought their pup for a bath, breed trim and nail clipping, delighted by how calm and fluffy the dog looked' },
  { id: 'cat_parent', cls: 'upper', text: 'a cat parent near City Vista Kharadi relieved to find gentle, patient cat and kitten grooming in Pune' },
  { id: 'first_time_pet', cls: 'middle', text: 'a pet parent whose nervous first-time pet stayed completely relaxed with groomer Vikas, warm and grateful tone' },
  { id: 'local_pune', cls: 'mass', text: 'a local resident from Fountain Road / Kharadi Pune, speaks plain and natural, short sentences, a little loose grammar is fine' },
  { id: 'blunt', cls: 'mass', text: 'a straightforward no-nonsense pet parent, few words, says only what stood out about cleanliness and gentle grooming' },
];

const WRITING_STYLES = [
  'neat spelling and proper grammar',
  'casual WhatsApp-style typing, relaxed',
  'all small letters, casual typing, no capital letters',
  'simple and direct everyday typing',
];

const HINGLISH_LEVELS = [
  'mostly Hindi words, only a few English words like dog grooming, cat grooming, bath, trim, nail clipping, ear cleaning, de-shedding, hygienic',
  'half Hindi, half English words',
  'Hindi grammar but many common English words mixed in',
];

const OPENERS = [
  'start with how happy, clean and soft your dog or cat looked right after grooming',
  'start with how gently and patiently groomer Vikas handled your nervous pet',
  'start with how clean, hygienic and stress-free the grooming salon setup felt',
  'start with finding reliable dog and cat grooming near City Vista on Fountain Road, Kharadi',
  'start with how carefully nail clipping, ear cleaning and hygiene trims were done',
  'start in the middle of a thought, casually',
  'start with your plain verdict in your own words',
];

const MIDDLE_FLOWS = [
  'mention the neat breed-style haircut, gentle drying, nail clipping and ear care that left your pet looking fresh and happy',
  'highlight how calm and patient groomer Vikas was with a nervous or first-time dog or cat throughout the session',
  'talk about the hygienic grooming tables, gentle de-shedding and easy access near Kolte Patil / City Vista on Fountain Road, Kharadi',
];

const ENDINGS = [
  'end with a small heartfelt thanks to Vikas and the Classy Royal Pet Grooming team',
  'end by saying you would recommend Classy Royal Pet Grooming to pet parents in Kharadi Pune',
  'end by saying your pet will definitely come back for regular grooming',
  'end with a short plain remark about your pet leaving super happy and fresh',
  'just stop naturally after your last point, no wrap-up line',
];

const BUYER_LINES = [
  'You brought your dog for a bath, blow-dry and breed-style haircut here.',
  'You booked gentle grooming for your cat / kitten in Kharadi.',
  'You visited for careful nail clipping, ear cleaning and hygiene trimming.',
  'You booked a de-shedding and bath session for your pet here.',
];

// Diverse openings across concise 20–50 word tone samples (Zero aquarium anywhere)
const EXAMPLES = {
  ENGLISH: [
    'My nervous pup actually walked out wagging his tail after a gentle bath, breed trim and nail clipping at Classy Royal Pet Grooming in Kharadi.',
    'Finding calm cat grooming in Pune is never easy, yet groomer Vikas handled my shy kitten so softly through brushing, ear cleaning and nail trimming near City Vista.',
    'Spotless grooming tables, patient handling and zero rush made our dog grooming session on Fountain Road super comfortable. Our golden came home fluffy, tangle-free and smelling fresh.',
  ],
  HINGLISH: [
    'mera nervous dog pehli baar bina dare grooming karwa ke aaya, Fountain Road Kharadi me groomer Vikas ne bahut pyaar aur patience se bath aur trim kiya.',
    'cat grooming ke liye City Vista ke paas Classy Royal Pet Grooming gayi thi, kitten ko bilkul aaram se handle kiya aur nail, ear aur eye cleaning ekdum safai se ki.',
    'salon ki hygiene aur gentle handling dekh kar dil khush ho gaya, Kharadi Pune me dog aur cat grooming dono ke liye bahut bharosemand jagah hai.',
  ],
};

/* =====================================================================
   ENGINE  (Permanent 3–6 Line / 20–50 Word Rotation + Strict Opening Diversity)
   ===================================================================== */
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const chance = (p) => Math.random() < p;
const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);
const countWords = (t) => t.trim().split(/\s+/).filter(Boolean).length;

function pickWeighted(items) {
  const total = items.reduce((s, i) => s + i.w, 0);
  let r = Math.random() * total;
  for (const i of items) {
    if ((r -= i.w) <= 0) return i;
  }
  return items[0];
}

function pickModel(recentModels) {
  const flat = [];
  for (const sr of MODEL_SERIES) {
    const total = sr.variants.reduce((a, v) => a + v[1], 0);
    for (const [name, vw] of sr.variants) {
      if (recentModels.includes(name)) continue;
      flat.push({ name, series: sr.n, w: sr.w * (vw / total) });
    }
  }
  return pickWeighted(flat.length ? flat : [{ name: MODEL_SERIES[0].variants[0][0], series: MODEL_SERIES[0].n, w: 1 }]);
}

/* ---- Permanent Concise Length System (3 to 6 Lines · Strictly 20 to 50 Words) ---- */
const LENGTHS = [
  {
    w: 26,
    lines: 3,
    bucket: 'compact',
    min: 20,
    max: 27,
    rule: 'STRICTLY THREE crisp lines (2 natural sentences, 20 to 27 words total). Keep it concise and punchy.',
  },
  {
    w: 30,
    lines: 4,
    bucket: 'balanced',
    min: 28,
    max: 35,
    rule: 'FOUR neat lines (2 to 3 sentences, 28 to 35 words total). Balanced, natural and specific.',
  },
  {
    w: 26,
    lines: 5,
    bucket: 'balanced',
    min: 36,
    max: 43,
    rule: 'FIVE natural lines (3 sentences, 36 to 43 words total). Share concrete grooming, cleanliness and handling details concisely.',
  },
  {
    w: 18,
    lines: 6,
    bucket: 'detailed',
    min: 44,
    max: 50,
    rule: 'SIX crisp lines (3 to 4 sentences, 44 to 50 words total — NEVER exceed 50 words).',
  },
];

const SERVER_LENGTHS = [];
const SERVER_OPENERS = [];
const SERVER_KWS = [];

function chooseLength(recent, minLines = 3) {
  const history = recent.length ? recent : SERVER_LENGTHS;
  const lastEntries = history.filter((r) => r && r.lines).slice(-3);
  const lastLines = lastEntries.map((r) => r.lines);
  const lastBucket = lastEntries.length
    ? lastEntries[lastEntries.length - 1].bucket ||
      (lastEntries[lastEntries.length - 1].lines <= 3
        ? 'compact'
        : lastEntries[lastEntries.length - 1].lines <= 5
          ? 'balanced'
          : 'detailed')
    : null;

  let pool = LENGTHS.filter((x) => x.lines >= minLines);

  if (lastBucket) {
    const diffBucket = pool.filter((x) => x.bucket !== lastBucket);
    if (diffBucket.length) pool = diffBucket;
  }

  const freshLines = pool.filter((x) => !lastLines.includes(x.lines));
  if (freshLines.length) pool = freshLines;

  return pickWeighted(pool);
}

function choosePersona(recent) {
  const lastVoices = recent.map((r) => r.voice).filter(Boolean).slice(-12);
  const lastClass = recent.map((r) => r.cls).filter(Boolean).slice(-2);

  let pool = PERSONAS.filter((v) => !lastVoices.includes(v.id));
  if (lastClass.length === 2 && lastClass[0] === lastClass[1]) {
    const diffClass = pool.filter((v) => v.cls !== lastClass[1]);
    if (diffClass.length) pool = diffClass;
  }
  return pick(pool.length ? pool : PERSONAS);
}

function chooseTopic(recent) {
  const last = recent.map((r) => r.topic).filter(Boolean).slice(-12);
  const pool = ALL_MAIN_TOPICS.filter((t) => !last.includes(t));
  return TOPICS[pick(pool.length ? pool : ALL_MAIN_TOPICS)];
}

// Single-keyword selection only ("Dog Grooming" or "Cat Grooming")
function chosenChips(body) {
  const labels = Array.isArray(body.selectedChips) ? body.selectedChips : [];
  const valid = labels
    .filter((l) => typeof l === 'string' && CHIPS[l])
    .slice(0, 1);
  return valid.map((l) => ({ label: l, ...CHIPS[l] }));
}

function chooseFrom(list, key, recent, n = 8, serverFallback = []) {
  const clientUsed = recent.map((r) => r[key]).filter((v) => v !== undefined && v !== null);
  const combined = [...serverFallback, ...clientUsed].slice(-n);
  let pool = list.filter((x) => !combined.includes(x));
  if (!pool.length && list.length > 2) {
    const lastTwo = combined.slice(-2);
    pool = list.filter((x) => !lastTwo.includes(x));
  }
  return pick(pool.length ? pool : list);
}

function chooseKeyword(recent, allowedList = SEO_KEYWORDS) {
  let used = recent.map((r) => r.seo).filter(Boolean).slice(-15);
  if (!used.length) used = SERVER_KWS.slice(-15);
  const pool = allowedList.filter((k) => !used.includes(k));
  return pick(pool.length ? pool : allowedList);
}

const BANNED_OPENINGS = [
  'Great', 'Best', 'Amazing', 'Excellent', 'Highly recommend', 'Bhai', 'Superb', 'Awesome', 'The staff here',
  'Outstanding', 'Fantastic', 'Wonderful', 'Perfect', 'Must visit', 'Trust me',
];

const AI_PHRASES = /seamless|hassle[- ]free|top[- ]notch|look no further|go-to|game[- ]changer|one[- ]stop|unparalleled|exceptional|impeccable|commendable|must[- ]visit|highly recommended|hands down|truly|delighted|kudos|—|–/i;

const DANGLING = new Set([
  'to', 'aur', 'ki', 'ke', 'ka', 'se', 'me', 'mein', 'par', 'pe', 'ko', 'toh',
  'and', 'but', 'the', 'a', 'an', 'of', 'in', 'on', 'for', 'with', 'at', 'that',
  'so', 'if', 'or', 'because', 'jo', 'jab', 'agar', 'lekin', 'ya', 'jaise', 'kyunki',
]);

const HINDI_WORDS = new Set([
  'hai', 'hain', 'nahi', 'nahin', 'bahut', 'bohot', 'bhot', 'mera', 'meri', 'mere', 'mujhe', 'hume',
  'aur', 'ki', 'ke', 'ka', 'ko', 'se', 'par', 'pe', 'tha', 'thi', 'kiya', 'mila', 'mil', 'gaya', 'gayi',
  'liya', 'wala', 'wale', 'jo', 'kaafi', 'accha', 'acha', 'achha', 'sach', 'yahan', 'yaha', 'kar', 'karke', 'raha',
  'rahe', 'rahi', 'laga', 'lagi', 'bilkul', 'ekdum', 'sab', 'kuch', 'koi', 'phir', 'fir', 'bhi', 'toh', 'lekin',
  'isliye', 'abhi', 'dekh', 'dekha', 'diya', 'dikhaya', 'samjhaya', 'sahi', 'pyaar', 'safai', 'aap', 'aapne',
  'paise', 'kam', 'jyada', 'zyada', 'badhiya', 'mast', 'yaar', 'mein', 'yeh', 'ye', 'woh', 'wo', 'ne', 'hu', 'hun', 'tak', 'wahan', 'sabse',
]);

const KW_STOP_WORDS = new Set([
  'classy', 'royal', 'pet', 'grooming', 'kharadi', 'pune', 'maharashtra',
  'fountain', 'road', 'downtown', 'city', 'vista', 'kolte', 'patil', 'cheryl', 'best', 'near', 'in', 'and', 'for',
]);

/* ------------------ Memory & 120-Review Anti-Repetition (Upgraded Opening Guards) ------------------ */
const HISTORY = [];
const HITS = new Map();

const cleanTokens = (text) => text.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean);
const firstWordOf = (text) => cleanTokens(text)[0] || '';
const opening2Of = (text) => cleanTokens(text).slice(0, 2).join(' ');
const openingOf = (text) => cleanTokens(text).slice(0, 3).join(' ');

const wordSet = (t) =>
  new Set(
    t
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !KW_STOP_WORDS.has(w))
  );

function tooSimilar(text, recent) {
  const open3 = openingOf(text);
  const open2 = opening2Of(text);
  const w1 = firstWordOf(text);

  const clientOpen3 = recent.map((r) => r.open).filter(Boolean);
  const clientOpen2 = recent.map((r) => r.open2 || (r.open ? r.open.split(' ').slice(0, 2).join(' ') : '')).filter(Boolean);
  const clientFirst4 = recent.slice(-4).map((r) => r.first || (r.open ? r.open.split(' ')[0] : '')).filter(Boolean);

  if (clientOpen3.includes(open3) || clientOpen2.includes(open2)) return true;
  if (w1 && clientFirst4.includes(w1)) return true;

  const serverLast4First = HISTORY.slice(-4).map((h) => h.first).filter(Boolean);
  if (w1 && serverLast4First.includes(w1)) return true;

  const serverLast25Open2 = HISTORY.slice(-RECENT_WINDOW).map((h) => h.open2).filter(Boolean);
  if (open2 && serverLast25Open2.includes(open2)) return true;

  const ws = wordSet(text);
  for (const h of HISTORY) {
    if (h.open === open3) return true;
    if (ws.size < 7 || h.ws.size < 7) continue;
    let inter = 0;
    for (const w of ws) if (h.ws.has(w)) inter++;
    const union = ws.size + h.ws.size - inter || 1;
    if (inter / union > 0.36) return true;
  }
  return false;
}

function remember(text) {
  HISTORY.push({
    first: firstWordOf(text),
    open2: opening2Of(text),
    open: openingOf(text),
    ws: wordSet(text),
  });
  while (HISTORY.length > HISTORY_SIZE) HISTORY.shift();
}

function getRecentAvoidOpenings(recent, extraAvoid = []) {
  const fromClient = recent.slice(-8).map((r) => r.open2 || r.open).filter(Boolean);
  const fromServer = HISTORY.slice(-8).map((h) => h.open2).filter(Boolean);
  const firstWords = [
    ...recent.slice(-4).map((r) => r.first || (r.open ? r.open.split(' ')[0] : '')),
    ...HISTORY.slice(-4).map((h) => h.first),
  ].filter(Boolean);
  return [...new Set([...extraAvoid, ...fromClient, ...fromServer, ...firstWords])].slice(0, 14);
}

function rateLimited(request) {
  const ip = (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  const now = Date.now();
  const arr = (HITS.get(ip) || []).filter((t) => now - t < 5 * 60 * 1000);
  arr.push(now);
  HITS.set(ip, arr);
  if (HITS.size > 2000) {
    for (const [k, v] of HITS) if (!v.some((t) => now - t < 5 * 60 * 1000)) HITS.delete(k);
  }
  return arr.length > 35;
}

/* ------------------ Auto-Repair & Cleaning Pipeline ------------------ */
function scrubRobotic(text) {
  const startedUpper = /^[A-Z]/.test(text);
  let t = text
    .replace(/\s*[—–]\s*/g, ', ')
    .replace(/\btruly\s+/gi, '')
    .replace(/\bseamless(ly)?\b/gi, (m, ly) => (ly ? 'smoothly' : 'smooth'))
    .replace(/\bhassle[- ]free\b/gi, 'easy')
    .replace(/\btop[- ]notch\b/gi, 'very good')
    .replace(/\bexceptional(ly)?\b/gi, (m, ly) => (ly ? 'very' : 'very good'))
    .replace(/\bimpeccabl(e|y)\b/gi, (m, e) => (e === 'y' ? 'very well' : 'very good'))
    .replace(/\bcommendable\b/gi, 'good')
    .replace(/\bunparalleled\b/gi, 'very good')
    .replace(/\bgo-to\b/gi, 'favourite')
    .replace(/\bgame[- ]changer\b/gi, 'big plus')
    .replace(/\bone[- ]stop\b/gi, 'complete')
    .replace(/\bmust[- ]visit\b/gi, 'worth visiting')
    .replace(/\bhighly recommended\b/gi, 'recommended')
    .replace(/\bhands down,?\s*/gi, '')
    .replace(/\bdelighted\b/gi, 'happy')
    .replace(/\bkudos( to)?\b/gi, (m, to) => (to ? 'thanks to' : 'thanks'));
  t = t.replace(/\s{2,}/g, ' ').replace(/\s+([.,])/g, '$1').trim();
  if (startedUpper && /^[a-z]/.test(t)) t = t[0].toUpperCase() + t.slice(1);
  return t;
}

function cleanReview(text, useFullStop) {
  let t = text
    .replace(/[*#]/g, '')
    .replace(/^["'`\s]+|["'`\s]+$/g, '')
    .replace(/\s*\n+\s*/g, ' ')
    .replace(/[—–]/g, ', ');

  if (useFullStop) {
    t = t
      .replace(/!+/g, '.')
      .replace(/\.{2,}|…/g, '.')
      .replace(/\s+([.,])/g, '$1')
      .replace(/\.(?=[A-Za-z])/g, '. ')
      .replace(/\.\s*\./g, '.')
      .replace(/,\s*\./g, '.');
  } else {
    t = t
      .replace(/!+/g, ',')
      .replace(/\.{2,}|…/g, ' ')
      .replace(/\.\s+/g, ', ')
      .replace(/\.+$/g, '');
  }

  return t
    .replace(/,\s*,/g, ',')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function fixCutOff(text) {
  let parts = text.trim().replace(/[,\-\s]+$/g, '').split(/\s+/);
  while (parts.length > 5) {
    const last = parts[parts.length - 1].toLowerCase().replace(/[^a-z]/g, '');
    if (!DANGLING.has(last)) break;
    parts.pop();
    parts = parts.join(' ').replace(/[,\-\s]+$/g, '').split(/\s+/);
  }
  return parts.join(' ');
}

function trimToLimit(text, maxWords, stillOk) {
  const m = text.match(/^([\s\S]*?)([\s\uFE0F\u200D\p{Extended_Pictographic}]*)$/u);
  const core = m ? m[1].trim() : text;
  const tail = m ? m[2].trim() : '';
  const sentences = core.split(/(?<=[.,])\s+/).filter(Boolean);

  while (countWords(sentences.join(' ')) > maxWords && sentences.length > 2) {
    let removed = false;
    for (let i = sentences.length - 1; i >= 1; i--) {
      const test = sentences.filter((_, j) => j !== i).join(' ');
      if (!stillOk(test)) continue;
      sentences.splice(i, 1);
      removed = true;
      break;
    }
    if (!removed) break;
  }
  const out = sentences.join(' ');
  return tail ? `${out} ${tail}` : out;
}

function finalizeReview(text, useFullStop) {
  const m = text.match(/^([\s\S]*?)([\s\p{Extended_Pictographic}\uFE0F\u200D]*)$/u);
  let core = (m ? m[1] : text).replace(/[,;:\-\s]+$/g, '').trim();
  const tail = (m ? m[2] : '').replace(/\s+/g, '');

  if (useFullStop) {
    if (!/\.$/.test(core)) core += '.';
  } else {
    core = core.replace(/\.+$/g, '').trim();
  }
  return tail ? `${core} ${tail}` : core;
}

function looksCutOff(text) {
  const last = text.split(/\s+/).pop().toLowerCase().replace(/[^a-z]/g, '');
  return DANGLING.has(last) || /[,\-]$/.test(text.trim());
}

function hindiCount(text) {
  return text.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter((w) => HINDI_WORDS.has(w)).length;
}

function languageOk(text, language, words) {
  const h = hindiCount(text);
  if (language === 'HINGLISH') return h >= Math.max(2, Math.floor(words * 0.18));
  return h <= 2;
}

function startsBanned(text) {
  const t = text.trim().toLowerCase();
  return BANNED_OPENINGS.some((b) => t.startsWith(b.toLowerCase()));
}

/* ------------------ Compressed Prompt Builder (Strictly Dog Grooming & Cat Grooming) ------------------ */
function buildPrompt(body, recent, extraAvoidOpenings = []) {
  const language = body.language === 'HINGLISH' ? 'HINGLISH' : 'ENGLISH';
  const businessName = 'Classy Royal Pet Grooming';
  const category = 'DOG GROOMING & CAT GROOMING SALON IN KHARADI, PUNE';
  const description =
    '5.0-star rated dog grooming and cat grooming salon at Shop No. A/8, Cheryl Building, Kolte Patil, near City Vista, Fountain Road, Downtown Rd, Kharadi, Pune (Mon–Sun 9 AM – 9 PM), known for gentle stress-free dog baths, blow-drying, breed-style haircuts, hygiene trims, de-shedding, nail clipping, ear and eye cleaning, calm cat and kitten grooming, clean hygienic setup and patient handling by groomer Vikas.';
  const city = String(body.city || 'Kharadi, Pune, Maharashtra').slice(0, 120);

  const recentModels = recent.map((r) => r.model).filter(Boolean).slice(-6);
  const chips = chosenChips(body);
  const activeChip = chips[0] || null;
  const isStrictChip = Boolean(activeChip && activeChip.strictRule);

  const length = chooseLength(recent, 3);
  const isDetailed = length.bucket === 'detailed';

  const picked = !isStrictChip && chance(0.55) ? pickModel(recentModels) : null;
  const model = picked ? picked.name : null;

  const persona = isStrictChip
    ? { id: `chip_${activeChip.id}`, cls: 'middle', text: pick(activeChip.personas) }
    : choosePersona(recent);

  const primaryTopic = activeChip
    ? { id: activeChip.id, text: activeChip.text, must: activeChip.must, forbid: activeChip.forbid || null }
    : chooseTopic(recent);
  const extraChips = [];

  let bonusTopic = null;
  if (length.lines >= 5 && (isDetailed || chance(0.55))) {
    const recentTopics = recent.map((r) => r.topic).filter(Boolean).slice(-12);
    const freshPool = SUPPORTING_TOPICS.filter((t) => t !== primaryTopic.id && !recentTopics.includes(t));
    const candidateKey = pick(freshPool.length ? freshPool : SUPPORTING_TOPICS);
    if (candidateKey && TOPICS[candidateKey]) bonusTopic = TOPICS[candidateKey];
  }

  const opener = isStrictChip
    ? chooseFrom(activeChip.openers, 'opener', recent, 4, SERVER_OPENERS)
    : chooseFrom(OPENERS, 'opener', recent, 7, SERVER_OPENERS);
  const middleFlow = isStrictChip
    ? pick(activeChip.middleFlows)
    : chooseFrom(MIDDLE_FLOWS, 'mid', recent, 5);
  const ending = chooseFrom(ENDINGS, 'ending', recent, 5);

  const hasSpellingSlip = chance(0.10);
  const style = hasSpellingSlip
    ? 'casual WhatsApp typing with 1 or 2 natural human spelling slips (like real pet parents typing fast on phone)'
    : pick(WRITING_STYLES);
  const useFullStop = chance(0.80);
  const hinglishLevel = pick(HINGLISH_LEVELS);
  const buyerLine = isStrictChip
    ? pick(activeChip.buyerLines) + ' '
    : chance(0.5)
      ? pick(BUYER_LINES) + ' '
      : '';

  const mentionName = chance(0.45);
  const mentionGroomer = chance(0.38);
  const useEmoji = chance(0.08);

  const seo = chooseKeyword(recent, isStrictChip ? activeChip.seoKeywords : SEO_KEYWORDS);
  const kwPlacement = pick(KEYWORD_PLACEMENTS);
  const avoidOpenings = getRecentAvoidOpenings(recent, extraAvoidOpenings);

  const languageBlock =
    language === 'HINGLISH'
      ? `LANGUAGE: HINGLISH = Hindi sentences typed in Roman/English letters like a Pune / Maharashtra pet parent on WhatsApp. Level: ${hinglishLevel}. Hindi grammar (hai, tha, kiya, mila, nahi, bahut, aur, ke liye). Pet grooming/SEO words can stay in English. Never write a full English sentence. No Devanagari.`
      : `LANGUAGE: Simple natural Indian English. Do not use Hindi words.`;

  const examples = shuffle(EXAMPLES[language]).map((e) => `- ${e}`).join('\n');

  const punctuationRule = useFullStop
    ? `- FULL STOPS: End every sentence with a full stop (.) and end the review with a full stop (.). No exclamation marks or dashes.`
    : `- NO FULL STOPS: Do NOT use a full stop (.) anywhere. Use commas, "aur"/"and", or natural flow.`;

  const prompt = `${languageBlock}

You are ${persona.text}. ${buyerLine}You visited this ${SHOP_WORD} for ${isStrictChip ? activeChip.text : PRODUCT_WORD} and are writing a Google Maps review.
Business: ${businessName} (${city}) | ${category}
About: ${description}

Tone samples (feel only — NEVER copy their opening words or sentence structure):
${examples}

THIS REVIEW:
- TARGET LENGTH (CRITICAL — DO NOT EXCEED 50 WORDS): ${length.rule} Stay strictly between ${length.min} and ${length.max} words (overall hard limit: 20 to 50 words max).
- Main topic: ${primaryTopic.text}.
${isStrictChip ? `- STRICT SERVICE BOUNDARY: ${activeChip.strictRule}` : ''}
${bonusTopic ? `- Also weave in a brief natural mention of ${bonusTopic.text}.` : '- Keep it focused strictly on the main topic.'}
- Style: ${style}.
- Opening angle: ${opener}.
${length.lines >= 4 ? `- Middle flow: ${middleFlow}.` : ''}
- Ending: ${ending}.
- SEO KEYWORD (MANDATORY): Naturally include the phrase "${seo}" ${kwPlacement}.
${mentionName ? `- Mention "Classy Royal Pet Grooming" or "Classy Royal" once naturally.` : '- Do not repeat the full salon name.'}
${model ? `- You may mention ${model}.` : ''}
${mentionGroomer ? `- Mention "${OWNER_NAME}" once naturally.` : '- Do not name any person.'}
${useEmoji ? '- One emoji at the very end is allowed.' : '- No emojis.'}

RULES:
- ONE single paragraph. No line breaks, bullets, or title.
${punctuationRule}
- Never start with: ${BANNED_OPENINGS.join(', ')}.
${avoidOpenings.length ? `- FRESH OPENING MANDATORY: Do NOT start your review with any of these recently used opening words/phrases: ${avoidOpenings.join(', ')}.` : ''}
- Sound like a real human pet parent praising from the heart, not an ad. No hashtags, slogans, keyword stuffing, or heavy marketing words.
- STRICT 2-SERVICE ACCURACY: Classy Royal Pet Grooming ONLY provides Dog Grooming and Cat Grooming (bath, blow-drying, breed-style haircut, hygiene trim, de-shedding, dry brushing, nail clipping, ear & eye cleaning, paw care, teeth brushing, patient handling by Vikas, clean salon setup). NEVER mention any other service, vet surgery, vaccines, boarding, daycare, retail shop items, or anything outside dog and cat grooming.
- No fake facts: no other pet salon names, no exact rupee prices, no fake discount percentages.
- Complete thought only. Output ONLY the review text.`;

  return { prompt, length, persona, topic: primaryTopic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop };
}

async function callGemini(apiKey, payload, signal) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal,
    }
  );
  const data = await res.json();
  return { res, data };
}

/* ------------------ Single-Shot Attempt + Auto-Repair (Hard 20–50 Word Cap) ------------------ */
async function attempt(apiKey, body, recent, signal, strict = true, extraAvoidOpenings = []) {
  const built = buildPrompt(body, recent, extraAvoidOpenings);
  const { prompt, length, persona, topic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop } = built;

  const payload = {
    contents: [{ role: 'user', parts: [{ text: 'Write the review for Classy Royal Pet Grooming now.' }] }],
    systemInstruction: { parts: [{ text: prompt }] },
    generationConfig: {
      maxOutputTokens: MAX_OUTPUT_TOKENS,
      thinkingConfig: {
        thinkingLevel: 'minimal',
      },
    },
  };

  try {
    const { res, data } = await callGemini(apiKey, payload, signal);
    if (!res.ok) return { ok: false, error: data?.error?.message || 'Gemini API request failed.' };

    const candidate = data.candidates?.[0];
    const parts = candidate?.content?.parts || [];
    const raw = parts.filter((p) => !p.thought).map((p) => p.text || '').join('');
    const usage = data.usageMetadata;

    if (!raw.trim()) return { ok: false, error: 'Empty response from Gemini.' };
    if (candidate?.finishReason === 'MAX_TOKENS') return { ok: false, error: 'Response was cut off.' };

    let review = scrubRobotic(raw);
    review = fixCutOff(cleanReview(review, useFullStop));
    if (looksCutOff(review)) return { ok: false, error: 'Review ended mid-sentence.' };

    const stillOk = (t) => topic.must.test(t) && extraChips.every((c) => c.must.test(t));

    let words = countWords(review);
    const hardCap = Math.min(50, length.max + 2);
    if (words > hardCap) {
      review = trimToLimit(review, Math.min(50, length.max), stillOk);
      words = countWords(review);
    }

    review = finalizeReview(review, useFullStop);
    words = countWords(review);

    const maxAllowed = strict ? Math.min(50, length.max + 2) : 54;
    const minAllowed = strict ? Math.max(20, length.min - 2) : 16;

    if (words > maxAllowed) return { ok: false, error: 'Review too long (max 50 words).', rejectedOpen: opening2Of(review) };
    if (words < minAllowed) return { ok: false, error: 'Review too short (min 20 words).', rejectedOpen: opening2Of(review) };
    if (/[\u0900-\u097F]/.test(review)) return { ok: false, error: 'Devanagari used.' };
    if (AI_PHRASES.test(review)) return { ok: false, error: 'Robotic phrase used.' };
    if (startsBanned(review)) return { ok: false, error: 'Banned opening used.', rejectedOpen: opening2Of(review) };
    if (!languageOk(review, language, words)) return { ok: false, error: 'Wrong language style.' };
    if (!topic.must.test(review)) return { ok: false, error: 'Review missed the selected grooming category.' };
    if (topic.forbid && topic.forbid.test(review)) return { ok: false, error: 'Review mixed Dog and Cat categories.' };
    if (/\b(surgery|vaccine|vaccination|boarding|daycare|day care|pet food|accessories)\b/i.test(review)) {
      return { ok: false, error: 'Mentioned a service outside Dog & Cat Grooming.' };
    }
    if (extraChips.some((c) => !c.must.test(review))) return { ok: false, error: 'Review missed a selected keyword.' };

    if (strict && tooSimilar(review, recent)) {
      return { ok: false, error: 'Opening or wording too similar to an earlier review.', rejectedOpen: opening2Of(review) };
    }

    return {
      ok: true,
      review,
      usage,
      meta: {
        lines: length.lines,
        bucket: length.bucket,
        voice: persona.id,
        cls: persona.cls,
        topic: topic.id,
        opener,
        mid: middleFlow,
        ending,
        seo,
        model: model || null,
        first: firstWordOf(review),
        open2: opening2Of(review),
        open: openingOf(review),
      },
    };
  } catch (e) {
    return {
      ok: false,
      error: e?.name === 'AbortError' ? 'Request timed out.' : e?.message || 'Request failed.',
    };
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'API Key not configured.' }, { status: 500 });
    }
    if (rateLimited(request)) {
      return NextResponse.json({ error: 'Too many requests. Please wait a minute.' }, { status: 429 });
    }

    const recent = (Array.isArray(body.recentLengths) ? body.recentLengths : [])
      .filter((r) => r && typeof r === 'object')
      .slice(-RECENT_WINDOW);

    let lastError = 'Failed to generate review draft.';
    const extraAvoidOpenings = [];

    for (let round = 0; round < MAX_ROUNDS; round++) {
      const strict = round < 2;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), CALL_TIMEOUT_MS);

      const result = await attempt(apiKey, body, recent, controller.signal, strict, extraAvoidOpenings);
      clearTimeout(timer);

      if (result.ok) {
        remember(result.review);
        SERVER_KWS.push(result.meta.seo);
        while (SERVER_KWS.length > SEO_KEYWORDS.length) SERVER_KWS.shift();
        SERVER_OPENERS.push(result.meta.opener);
        while (SERVER_OPENERS.length > RECENT_WINDOW) SERVER_OPENERS.shift();
        SERVER_LENGTHS.push({ lines: result.meta.lines, bucket: result.meta.bucket });
        while (SERVER_LENGTHS.length > RECENT_WINDOW) SERVER_LENGTHS.shift();

        if (result.usage) {
          console.log(
            `[API Cost] ${MODEL} | In: ${result.usage.promptTokenCount} | Out: ${result.usage.candidatesTokenCount} | Total: ${result.usage.totalTokenCount}`
          );
        }
        return NextResponse.json({ review: result.review, meta: result.meta });
      }
      if (result.rejectedOpen) extraAvoidOpenings.push(result.rejectedOpen);
      lastError = result.error;
    }

    throw new Error(lastError);
  } catch (error) {
    console.error('API Review Generation Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate review draft.' },
      { status: 500 }
    );
  }
}

import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

/* =====================================================================
   SETTINGS (Cost Optimized, Fast & Hard-Locked Model)
   ===================================================================== */
const MODEL = 'gemini-3.5-flash-lite'; // Hard-locked: sabse fast aur sasta model
const MAX_ROUNDS = 2;                   // 1 single call; fail hone par sirf 1 retry round
const CALL_TIMEOUT_MS = 12000;          // 12 second timeout
const MAX_OUTPUT_TOKENS = 560;          // 1 to 8 lines ke liye proper token cap
const HISTORY_SIZE = 120;               // Server memory: pichhle 120 reviews track honge
const RECENT_WINDOW = 25;               // Lagatar 25-50 reviews me pattern repeat nahi hoga

/* =====================================================================
   BUSINESS PACK  (Client: Classy Royal Pet Grooming — Kharadi, Pune)
   Verified Address: Shop No. A/8, Cheryl Building, Kolte Patil,
                     Near City Vista, Fountain Road, Downtown Rd,
                     Ashoka Nagar, Kharadi, Pune, Maharashtra 411014
   Verified Phone: +91 90282 68282 | Rating: 5.0★ (467 Reviews) | 7+ Years Exp
   Timings: Mon–Sun 9:00 AM – 9:00 PM | Key Groomer Mentioned: Vikas
   100% Verified Core Categories (Strictly 2 Services Only):
   1. Cat Grooming:
      - Calm & gentle cat and kitten grooming
      - Bath & blow-drying, dry brushing, de-shedding, hygiene trim
      - Careful nail clipping, ear cleaning & eye cleaning
   2. Dog Grooming:
      - Routine baths, gentle blow-drying, full body & breed-style haircuts
      - Hygiene trims, de-shedding, combing & brushing
      - Nail clipping, ear cleaning, teeth brushing / dental spray & paw massage
   ===================================================================== */
const OWNER_NAME = process.env.OWNER_NAME || 'Vikas';
const SHOP_WORD = 'pet grooming salon';
const PRODUCT_WORD = 'cat grooming or dog grooming (bath, drying, haircut, breed trim, hygiene trim, de-shedding, nail clipping, ear & eye cleaning, brushing and gentle care)';

// Verified Service & Category Groups — Strictly Cat Grooming & Dog Grooming
const MODEL_SERIES = [
  {
    n: 'cat|kitten|cat grooming|eye cleaning|cat bath|cat hygiene|cat deshedding',
    w: 10,
    variants: [
      ['Gentle Cat & Kitten Grooming', 5],
      ['Cat Bath, Brushing & De-shedding', 5],
      ['Cat Nail Clipping, Ear & Eye Cleaning', 4],
    ],
  },
  {
    n: 'dog|puppy|dog grooming|bath|drying|haircut|breed trim|hygiene trim|paw massage|teeth',
    w: 10,
    variants: [
      ['Dog Full Grooming & Breed-Style Haircut', 5],
      ['Dog Bath, Blow-Dry & Hygiene Trim', 5],
      ['Dog Nail Clipping, Ear Care & De-shedding', 4],
    ],
  },
];

// Dedicated Local SEO Keywords — Strictly Cat Grooming & Dog Grooming in Kharadi, Pune
const SEO_KEYWORDS = [
  'best pet grooming in Kharadi Pune',
  'Classy Royal Pet Grooming Kharadi Pune',
  'dog grooming salon near City Vista Kharadi',
  'cat and kitten grooming in Kharadi Pune',
  'cat grooming salon on Fountain Road Kharadi',
  'dog bath and breed trim in Kharadi Pune',
  'gentle pet groomer near Kolte Patil Kharadi',
  'nail clipping and ear care for dogs in Kharadi',
  'calm cat grooming near Downtown Rd Kharadi',
  'top rated pet grooming salon in Pune Maharashtra',
  'dog haircut and hygiene trim in Kharadi Pune',
  'stress free cat and dog grooming in Pune',
  'trusted dog and cat grooming salon in Kharadi',
  'best cat and dog groomer in Kharadi Pune',
  'clean pet grooming salon in Ashoka Nagar Kharadi',
  'dog and cat de-shedding in Kharadi Pune',
];

const KEYWORD_PLACEMENTS = [
  'in the first half of the review (never as the very first words)',
  'somewhere naturally in the middle of the review',
  'near the end of the review',
  'wherever it blends most naturally into a sentence',
];

// Topics — Strictly Cat Grooming, Dog Grooming & Salon Quality
const TOPICS = {
  cat_grooming: {
    id: 'cat_grooming',
    text: 'calm and gentle cat and kitten grooming: patient handling that keeps cats relaxed through bathing, gentle drying, brushing and neat trimming',
    must: /cat|cats|kitten|kittens|calm|gentle|groom|grooming|clean/i,
  },
  cat_hygiene_deshedding: {
    id: 'cat_hygiene_deshedding',
    text: 'careful cat hygiene care and de-shedding: dry brushing, de-shedding, nail clipping, ear cleaning and gentle eye cleaning without stressing the cat',
    must: /cat|cats|kitten|kittens|nail|ear|eye|brush|brushing|de-shedding|deshedding|hygiene|coat|fur/i,
  },
  dog_grooming: {
    id: 'dog_grooming',
    text: 'routine dog baths, gentle blow-drying, breed-style haircuts and hygiene trims: leaves dogs super clean, soft, fluffy and smelling fresh',
    must: /dog|dogs|pup|puppy|bath|drying|haircut|trim|breed|groom|grooming|clean|fluffy|soft|fresh/i,
  },
  dog_nail_ear_care: {
    id: 'dog_nail_ear_care',
    text: 'careful dog nail clipping, ear cleaning, teeth brushing, paw massage, de-shedding and sanitary hygiene trims done patiently',
    must: /dog|dogs|pup|puppy|nail|nails|clipping|ear|ears|teeth|dental|paw|massage|de-shedding|deshedding|hygiene|care|gentle/i,
  },
  vikas_patient_handling: {
    id: 'vikas_patient_handling',
    text: 'patient, stress-free handling by groomer Vikas: close attention to detail and reassuring care especially for nervous or first-time dogs and cats',
    must: /vikas|groomer|patient|gentle|stress-free|stress free|nervous|first-time|first time|detail|handle|handling|staff/i,
  },
  clean_hygienic_setup: {
    id: 'clean_hygienic_setup',
    text: 'clean, hygienic grooming salon atmosphere: well-maintained grooming tables, tidy setup and comfortable space for dogs, cats and pet parents',
    must: /clean|hygien|neat|tidy|setup|atmosphere|comfortable|safe|maintained|salon/i,
  },
  location: {
    id: 'location',
    text: 'the convenient Kharadi Pune location: easy to reach at Shop No. A/8, Cheryl Building (Kolte Patil) near City Vista on Fountain Road / Downtown Rd, Kharadi, Pune',
    must: /kharadi|pune|city vista|fountain road|downtown|kolte patil|cheryl|maharashtra|location|salon/i,
  },
  repeat: {
    id: 'repeat',
    text: 'trusted regular cat and dog grooming salon in Kharadi Pune: our pet walks in happily every time and we gladly recommend them to other pet parents',
    must: /again|regular|always|often|repeat|recommend|trust|trusted|pet parents|happy/i,
  },
};

// Strictly 2 Frontend Buttons (CHIPS): 1. Cat Grooming · 2. Dog Grooming
// Each button automatically rotates through ALL sub-categories, personas, openers & flows with zero pattern repetition
const CHIPS = {
  'Cat Grooming': {
    id: 'chip_cat_grooming',
    seriesIndex: 0,
    text: 'calm, gentle cat and kitten grooming including bath, drying, brushing, de-shedding, nail clipping, ear cleaning, eye cleaning and hygiene trims',
    must: /cat|cats|kitten|kittens|calm|gentle|groom|grooming|bath|brush|nail|ear|eye|de-shedding|deshedding/i,
    forbid: /\b(dog|dogs|pup|puppy|puppies|doggy)\b/i,
    strictRule: 'Focus strictly on Cat and Kitten Grooming (calm handling, bath, gentle drying, brushing, de-shedding, nail clipping, ear & eye cleaning, hygiene trim). Do NOT mention dogs or puppies.',
    // Auto-rotating Cat Grooming sub-categories so every review highlights a different angle
    subTopics: [
      {
        id: 'cat_bath_dry',
        text: 'gentle cat bath and low-stress blow-drying that leaves the coat super soft, fresh and fluffy without scaring the cat',
        must: /cat|cats|kitten|kittens|bath|dry|drying|soft|fresh|fluffy|groom/i,
      },
      {
        id: 'cat_brushing_deshedding',
        text: 'thorough cat dry brushing, de-matting and de-shedding that keeps fur light, neat and tangle-free',
        must: /cat|cats|kitten|kittens|brush|brushing|de-shedding|deshedding|fur|coat|tangle|shed/i,
      },
      {
        id: 'cat_nail_ear_eye',
        text: 'careful cat nail clipping, ear cleaning and gentle eye cleaning done patiently with zero rush',
        must: /cat|cats|kitten|kittens|nail|nails|clipping|ear|ears|eye|eyes|clean|gentle/i,
      },
      {
        id: 'cat_hygiene_trim',
        text: 'neat sanitary hygiene trim and coat tidying tailored specifically for cats and kittens',
        must: /cat|cats|kitten|kittens|hygiene|trim|trimming|neat|tidy|clean|groom/i,
      },
      {
        id: 'cat_vikas_patient',
        text: 'calm, patient handling by groomer Vikas who keeps nervous or first-time cats and kittens completely relaxed',
        must: /cat|cats|kitten|kittens|vikas|patient|calm|gentle|nervous|stress-free|stress free|handle|handling/i,
      },
      {
        id: 'cat_hygienic_salon',
        text: 'clean, quiet and hygienic grooming setup near City Vista Kharadi that makes cats feel safe and comfortable',
        must: /cat|cats|kitten|kittens|clean|hygien|quiet|safe|comfortable|kharadi|salon/i,
      },
    ],
    personas: [
      { id: 'cat_upper_kharadi', cls: 'upper', text: 'a cat parent in Kharadi Pune relieved to find calm, patient cat and kitten grooming without stressing their pet' },
      { id: 'cat_upper_persian', cls: 'upper', text: 'a long-haired cat owner near City Vista Kharadi happy with how tangle-free, soft and fresh the coat looked after brushing and de-shedding' },
      { id: 'cat_middle_kitten', cls: 'middle', text: 'a first-time kitten parent near Kolte Patil Kharadi grateful for gentle nail clipping, ear and eye cleaning without any fuss' },
      { id: 'cat_middle_regular', cls: 'middle', text: 'a regular cat owner from Fountain Road Pune who trusts Classy Royal Pet Grooming for clean, stress-free hygiene trims' },
      { id: 'cat_mass_local', cls: 'mass', text: 'a local cat owner in Ashoka Nagar Kharadi, speaks plain and natural, short sentences, casual everyday tone' },
      { id: 'cat_mass_blunt', cls: 'mass', text: 'a straightforward no-nonsense cat parent, few words, says only what stood out about calm handling and clean grooming' },
    ],
    buyerLines: [
      'You booked a gentle bath and blow-dry session for your cat at Classy Royal Pet Grooming in Kharadi.',
      'You brought your kitten for calm brushing, nail clipping, ear/eye care and hygiene grooming here.',
      'You visited Classy Royal Pet Grooming in Kharadi Pune for your cat’s de-shedding and coat brushing.',
      'You brought your nervous cat here for a sanitary hygiene trim and gentle cleaning.',
      'You visit this Kharadi salon regularly to keep your cat clean, soft and tangle-free.',
    ],
    openers: [
      'start with getting your cat or kitten groomed at Classy Royal Pet Grooming in Kharadi',
      'start with how calm, patient and stress-free the cat grooming session felt',
      'start with how soft, clean and relaxed your cat came out after grooming',
      'start with finding a genuinely gentle cat groomer near City Vista on Fountain Road, Kharadi',
      'start with how neatly the nail clipping, ear/eye care or de-shedding was handled for your cat',
      'start in the middle of a thought, casually',
      'start with your plain verdict about their cat grooming in your own words',
    ],
    middleFlows: [
      'mention how patiently and calmly groomer Vikas handled your cat through the bath, gentle drying and neat hygiene trim',
      'highlight the careful nail clipping, ear and eye cleaning done without making your cat anxious',
      'mention the gentle dry brushing and de-shedding that removed loose fur and left the coat super soft',
      'describe the clean, quiet and hygienic grooming setup that kept your cat comfortable from start to finish',
      'talk about how easy it is to reach their salon near Kolte Patil / City Vista on Fountain Road, Kharadi',
    ],
    seoKeywords: [
      'cat and kitten grooming in Kharadi Pune',
      'cat grooming salon on Fountain Road Kharadi',
      'calm cat grooming near Downtown Rd Kharadi',
      'Classy Royal Pet Grooming Kharadi Pune',
      'best pet grooming in Kharadi Pune',
      'gentle pet groomer near Kolte Patil Kharadi',
      'clean pet grooming salon in Ashoka Nagar Kharadi',
      'stress free cat and dog grooming in Pune',
    ],
  },
  'Dog Grooming': {
    id: 'chip_dog_grooming',
    seriesIndex: 1,
    text: 'gentle dog and puppy grooming including routine baths, blow-drying, breed-style haircuts, hygiene trims, de-shedding, nail clipping, ear cleaning, teeth brushing and paw massage',
    must: /dog|dogs|pup|puppy|bath|drying|haircut|trim|breed|groom|grooming|nail|ear|paw|de-shedding|deshedding|fluffy|coat/i,
    forbid: /\b(cat|cats|kitten|kittens|feline)\b/i,
    strictRule: 'Focus strictly on Dog and Puppy Grooming (baths, blow-drying, breed-style haircuts, hygiene trims, de-shedding, nail clipping, ear cleaning, teeth brushing, paw massage). Do NOT mention cats or kittens.',
    // Auto-rotating Dog Grooming sub-categories so every review highlights a different angle
    subTopics: [
      {
        id: 'dog_bath_dry',
        text: 'refreshing dog bath and gentle blow-drying that leaves dogs super clean, soft, fluffy and smelling great',
        must: /dog|dogs|pup|puppy|bath|dry|drying|fluffy|soft|fresh|clean/i,
      },
      {
        id: 'dog_breed_haircut',
        text: 'neat full-body dog haircut and breed-style trim that looks tidy, even and adorable',
        must: /dog|dogs|pup|puppy|haircut|trim|breed|cut|neat|groom/i,
      },
      {
        id: 'dog_hygiene_deshedding',
        text: 'effective dog de-shedding, thorough combing/brushing and sanitary hygiene trim to keep the coat light and clean',
        must: /dog|dogs|pup|puppy|de-shedding|deshedding|brush|brushing|hygiene|trim|coat|fur/i,
      },
      {
        id: 'dog_nail_ear_paw_teeth',
        text: 'careful dog nail clipping, ear cleaning, teeth brushing / dental spray and gentle paw massage without rushing',
        must: /dog|dogs|pup|puppy|nail|nails|clipping|ear|ears|teeth|dental|paw|massage/i,
      },
      {
        id: 'dog_vikas_patient',
        text: 'patient, reassuring handling by groomer Vikas who keeps nervous, energetic or first-time dogs completely comfortable',
        must: /dog|dogs|pup|puppy|vikas|patient|gentle|nervous|stress-free|stress free|handle|handling/i,
      },
      {
        id: 'dog_hygienic_salon',
        text: 'clean, hygienic grooming tables and well-kept salon setup near City Vista Kharadi where dogs walk in happily',
        must: /dog|dogs|pup|puppy|clean|hygien|tidy|setup|salon|kharadi/i,
      },
    ],
    personas: [
      { id: 'dog_upper_kharadi', cls: 'upper', text: 'a dog parent in Kharadi Pune who brought their pup for a bath, blow-dry and breed-style haircut, delighted with how soft and happy the dog came out' },
      { id: 'dog_upper_fluffy', cls: 'upper', text: 'a dog owner near City Vista Kharadi impressed by the neat de-shedding, combing and fresh coat finish' },
      { id: 'dog_middle_puppy', cls: 'middle', text: 'a first-time puppy parent near Kolte Patil Kharadi grateful for groomer Vikas’s patience during nail clipping, ear care and hygiene trimming' },
      { id: 'dog_middle_regular', cls: 'middle', text: 'a regular dog parent from Fountain Road Pune who loves the clean setup, teeth/paw care and consistent grooming quality every visit' },
      { id: 'dog_mass_local', cls: 'mass', text: 'a local dog owner from Ashoka Nagar Kharadi, speaks plain and natural, short sentences, casual everyday tone' },
      { id: 'dog_mass_blunt', cls: 'mass', text: 'a straightforward no-nonsense dog parent, few words, says only what stood out about cleanliness, gentle handling and neat trim' },
    ],
    buyerLines: [
      'You brought your dog for a bath, blow-dry and breed-style haircut at Classy Royal Pet Grooming.',
      'You booked full dog grooming with nail clipping, ear cleaning, teeth brushing and paw massage in Kharadi.',
      'You visited Classy Royal Pet Grooming in Kharadi Pune for your dog’s de-shedding and hygiene trim.',
      'You brought your nervous puppy for their first calm bath and gentle grooming session here.',
      'You bring your dog here regularly for routine baths, brushing and clean upkeep.',
    ],
    openers: [
      'start with bringing your dog for a bath and haircut at Classy Royal Pet Grooming in Kharadi',
      'start with how gently and patiently groomer Vikas handled your dog during grooming',
      'start with how clean, fluffy and fresh your dog looked right after the session',
      'start with visiting this clean dog grooming salon near City Vista on Fountain Road, Kharadi',
      'start with how neatly the nail clipping, ear cleaning, paw massage or de-shedding was done for your dog',
      'start in the middle of a thought, casually',
      'start with your plain verdict about their dog grooming in your own words',
    ],
    middleFlows: [
      'highlight the neat breed-style haircut, gentle blow-drying and soft fresh coat that looked adorable afterward',
      'mention the careful nail clipping, ear cleaning, teeth brushing and paw massage done patiently without rushing',
      'mention how thorough the combing, brushing and de-shedding session was for keeping the coat light and tangle-free',
      'describe the clean, hygienic salon tables and stress-free care that kept even a nervous dog relaxed',
      'talk about the friendly handling by Vikas and easy location near Kolte Patil / City Vista on Fountain Road, Kharadi',
    ],
    seoKeywords: [
      'dog grooming salon near City Vista Kharadi',
      'dog bath and breed trim in Kharadi Pune',
      'dog haircut and hygiene trim in Kharadi Pune',
      'nail clipping and ear care for dogs in Kharadi',
      'Classy Royal Pet Grooming Kharadi Pune',
      'best pet grooming in Kharadi Pune',
      'gentle pet groomer near Kolte Patil Kharadi',
      'dog and cat de-shedding in Kharadi Pune',
    ],
  },
};

const ALL_TOPICS = [
  'cat_grooming',
  'cat_hygiene_deshedding',
  'dog_grooming',
  'dog_nail_ear_care',
  'vikas_patient_handling',
  'clean_hygienic_setup',
  'location',
  'repeat',
];

const SUPPORTING_TOPICS = [
  'location',
  'vikas_patient_handling',
  'clean_hygienic_setup',
  'repeat',
];

const PERSONAS = [
  { id: 'kharadi_cat_parent', cls: 'upper', text: 'a cat parent near City Vista Kharadi relieved to find gentle, patient cat and kitten grooming in Pune' },
  { id: 'kharadi_dog_parent', cls: 'upper', text: 'a dog parent from Kharadi Pune who brought their pup for a bath, trim and nail clipping, delighted by how calm and fluffy the dog looked' },
  { id: 'first_time_pet', cls: 'middle', text: 'a pet parent whose nervous first-time dog or cat stayed completely relaxed with groomer Vikas, warm and grateful tone' },
  { id: 'regular_grooming_client', cls: 'middle', text: 'a regular pet parent in Ashoka Nagar Kharadi who brings their cat or dog here for routine baths, hygiene trims and de-shedding' },
  { id: 'local_pune', cls: 'mass', text: 'a local resident from Fountain Road / Kharadi Pune, speaks plain and natural, short sentences, a little loose grammar is fine' },
  { id: 'blunt', cls: 'mass', text: 'a straightforward no-nonsense pet parent, few words, says only what stood out about cleanliness, gentle handling and neat grooming' },
];

const WRITING_STYLES = [
  'neat spelling and proper grammar',
  'casual WhatsApp-style typing, relaxed',
  'all small letters, casual typing, no capital letters',
  'simple and direct everyday typing',
];

const HINGLISH_LEVELS = [
  'mostly Hindi words, only a few English words like cat grooming, dog grooming, bath, trim, haircut, nail clipping, ear care, de-shedding, salon',
  'half Hindi, half English words',
  'Hindi grammar but many common English words mixed in',
];

const OPENERS = [
  'start with bringing your cat or dog for grooming at Classy Royal Pet Grooming in Kharadi',
  'start with how gently and patiently groomer Vikas handled your nervous pet',
  'start with how clean, hygienic and stress-free the grooming salon felt',
  'start with how soft, fresh and neatly trimmed your dog or cat came out',
  'start with finding this convenient pet grooming salon near City Vista on Fountain Road, Kharadi',
  'start in the middle of a thought, casually',
  'start with your plain verdict in your own words',
];

const MIDDLE_FLOWS = [
  'mention the neat breed-style haircut, gentle blow-drying, nail clipping and ear care that left your dog looking fresh and happy',
  'mention how gently and calmly they handled your cat through bathing, brushing, de-shedding and eye/ear cleaning',
  'highlight how calm and patient groomer Vikas was with a nervous or first-time pet throughout the grooming session',
  'talk about the hygienic grooming tables, friendly care and easy access near Kolte Patil / City Vista on Fountain Road, Kharadi',
];

const ENDINGS = [
  'end with a small heartfelt thanks to Vikas and the Classy Royal Pet Grooming team',
  'end by saying you would recommend Classy Royal Pet Grooming to cat and dog parents in Kharadi Pune',
  'end by saying your pet will definitely come back for regular grooming',
  'end with a short plain remark about your pet leaving super happy and fresh',
  'just stop naturally after your last point, no wrap-up line',
];

const BUYER_LINES = [
  'You brought your cat for a calm, gentle grooming and de-shedding session here.',
  'You brought your dog for a bath, drying and breed-style trim here.',
  'You booked gentle kitten grooming with nail clipping and ear/eye cleaning in Kharadi.',
  'You visited for careful dog nail clipping, ear cleaning and hygiene trimming.',
];

const EXAMPLES = {
  ENGLISH: [
    'Loved the gentle bath, trim and clean setup at Classy Royal Pet Grooming in Kharadi.',
    'Brought my nervous pup to Fountain Road near City Vista, groomer Vikas was super patient and the haircut turned out adorable.',
    'Visited Classy Royal Pet Grooming at Cheryl Building Kolte Patil in Kharadi Pune for my cat’s bath, gentle brushing and nail clipping. The whole salon is clean and hygienic, and Vikas handled my nervous pet so patiently that there was zero stress. My cat came home soft, fresh and relaxed, and we now trust them for every grooming visit in Kharadi.',
  ],
  HINGLISH: [
    'kharadi pune me cat aur dog grooming aur safai dono bahut achhi mili.',
    'city vista ke paas Classy Royal Pet Grooming me dog bath aur trim karwaya tha, groomer Vikas ne bahut pyaar aur patience se handle kiya.',
    'fountain road kharadi me Kolte Patil Cheryl Building ke paas Classy Royal Pet Grooming gaye the apni cat ki grooming ke liye aur experience kaafi badhiya raha. Salon ekdum clean aur hygienic hai, Vikas ne nervous cat ko bina daraye nail clipping, ear cleaning aur brushing kar di, Kharadi me best grooming jagah hai.',
  ],
function pickModel(recentModels, onlySeriesIndex = null) {
  const flat = [];
  const sourceSeries =
    onlySeriesIndex !== null && MODEL_SERIES[onlySeriesIndex]
      ? [MODEL_SERIES[onlySeriesIndex]]
      : MODEL_SERIES;

  for (const sr of sourceSeries) {
    const total = sr.variants.reduce((a, v) => a + v[1], 0);
    for (const [name, vw] of sr.variants) {
      if (recentModels.includes(name)) continue;
      flat.push({ name, series: sr.n, w: sr.w * (vw / total) });
    }
  }
  const fallbackSeries = sourceSeries[0] || MODEL_SERIES[0];
  return pickWeighted(flat.length ? flat : [{ name: fallbackSeries.variants[0][0], series: fallbackSeries.n, w: 1 }]);
}
function choosePersona(recent, list = PERSONAS) {
  const lastVoices = recent.map((r) => r.voice).filter(Boolean).slice(-12);
  const lastClass = recent.map((r) => r.cls).filter(Boolean).slice(-2);

  let pool = list.filter((v) => !lastVoices.includes(v.id));
  if (lastClass.length === 2 && lastClass[0] === lastClass[1]) {
    const diffClass = pool.filter((v) => v.cls !== lastClass[1]);
    if (diffClass.length) pool = diffClass;
  }
  return pick(pool.length ? pool : list);
}

// Auto-rotates internal grooming sub-categories inside Cat Grooming or Dog Grooming
function chooseSubTopic(subTopics, recent) {
  const last = recent.map((r) => r.topic).filter(Boolean).slice(-5);
  const pool = subTopics.filter((t) => !last.includes(t.id));
  return pick(pool.length ? pool : subTopics);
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

/* ---- Master Dynamic Length System (1 to 8 Lines · Forced Tier Rotation) ---- */
const LENGTHS = [
  { w: 11, lines: 1, bucket: 'short',  min: 9,  max: 15,  rule: 'STRICTLY ONE short line (1 crisp sentence, 10 to 15 words total). Be super brief and direct.' },
  { w: 20, lines: 2, bucket: 'short',  min: 16, max: 24,  rule: 'STRICTLY TWO short lines (1 to 2 crisp sentences, 17 to 23 words total). Keep it short and punchy.' },
  { w: 15, lines: 3, bucket: 'medium', min: 26, max: 35,  rule: 'THREE lines (2 natural sentences, 27 to 34 words total).' },
  { w: 16, lines: 4, bucket: 'medium', min: 37, max: 47,  rule: 'FOUR lines (3 sentences, 38 to 46 words total).' },
  { w: 11, lines: 5, bucket: 'medium', min: 49, max: 60,  rule: 'FIVE lines (3 to 4 sentences, 50 to 59 words total).' },
  { w: 12, lines: 6, bucket: 'long',   min: 62, max: 74,  rule: 'SIX detailed lines (4 sentences, 63 to 73 words total). Share concrete details about the grooming session, cleanliness, gentle coat/nail care and patient handling.' },
  { w: 9,  lines: 7, bucket: 'long',   min: 75, max: 88,  rule: 'SEVEN detailed lines (4 to 5 sentences, 76 to 87 words total). Tell the full grooming experience in Kharadi Pune from arriving at Cheryl Building to gentle handling by Vikas, hygiene and pet happiness.' },
  { w: 6,  lines: 8, bucket: 'long',   min: 89, max: 105, rule: 'EIGHT rich lines (5 to 6 sentences, 90 to 103 words total). Write a thorough heartfelt review covering your cat or dog, the grooming services done, groomer Vikas’s patience, clean hygienic setup and why you trust Classy Royal Pet Grooming.' },
];

const SERVER_LENGTHS = [];

function chooseLength(recent, minLines = 1) {
  const history = recent.length ? recent : SERVER_LENGTHS;
  const lastEntries = history.filter((r) => r && r.lines).slice(-3);
  const lastLines = lastEntries.map((r) => r.lines);
  const lastBucket = lastEntries.length
    ? lastEntries[lastEntries.length - 1].bucket ||
      (lastEntries[lastEntries.length - 1].lines <= 2
        ? 'short'
        : lastEntries[lastEntries.length - 1].lines <= 5
          ? 'medium'
          : 'long')
    : null;
  const recentBuckets = lastEntries.slice(-2).map(
    (r) => r.bucket || (r.lines <= 2 ? 'short' : r.lines <= 5 ? 'medium' : 'long')
  );

  let pool = LENGTHS.filter((x) => x.lines >= minLines);

  if (lastBucket) {
    const diffBucket = pool.filter((x) => x.bucket !== lastBucket);
    if (diffBucket.length) pool = diffBucket;
  }

  if (recentBuckets.length === 2 && recentBuckets[0] !== recentBuckets[1]) {
    const thirdBucket = pool.filter((x) => !recentBuckets.includes(x.bucket));
    if (thirdBucket.length && chance(0.82)) {
      pool = thirdBucket;
    }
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

// Balanced rotation across Cat Grooming, Dog Grooming & Salon Strengths
function chooseTopic(recent) {
  const last = recent.map((r) => r.topic).filter(Boolean).slice(-6);
  const pool = ALL_TOPICS.filter((t) => !last.includes(t));
  return TOPICS[pick(pool.length ? pool : ALL_TOPICS)];
}

// Single-button selection only: accepts only 'Cat Grooming' or 'Dog Grooming'
function chosenChips(body) {
  const labels = Array.isArray(body.selectedChips) ? body.selectedChips : [];
  const valid = labels.filter((l) => typeof l === 'string' && CHIPS[l]).slice(0, 1);
  return valid.map((l) => ({ label: l, ...CHIPS[l] }));
}

function chooseFrom(list, key, recent, n = 8) {
  const last = recent.map((r) => r[key]).filter((v) => v !== undefined && v !== null).slice(-n);
  const pool = list.filter((x) => !last.includes(x));
  return pick(pool.length ? pool : list);
}

const SERVER_KWS = [];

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
  'classy', 'royal', 'pet', 'grooming', 'salon', 'kharadi', 'pune', 'maharashtra',
  'fountain', 'road', 'downtown', 'city', 'vista', 'kolte', 'patil', 'cheryl', 'best', 'near', 'in', 'and', 'for',
]);

/* ------------------ Memory & 120-Review Anti-Repetition ------------------ */
const HISTORY = [];
const HITS = new Map();

const openingOf = (text) => text.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean).slice(0, 3).join(' ');
const wordSet = (t) =>
  new Set(
    t
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !KW_STOP_WORDS.has(w))
  );

function tooSimilar(text, recentOpenings) {
  const open = openingOf(text);
  if (recentOpenings.includes(open)) return true;
  const ws = wordSet(text);
  for (const h of HISTORY) {
    if (h.open === open) return true;
    if (ws.size < 7 || h.ws.size < 7) continue;
    let inter = 0;
    for (const w of ws) if (h.ws.has(w)) inter++;
    const union = ws.size + h.ws.size - inter || 1;
    if (inter / union > 0.36) return true;
  }
  return false;
}

function remember(text) {
  HISTORY.push({ open: openingOf(text), ws: wordSet(text) });
  while (HISTORY.length > HISTORY_SIZE) HISTORY.shift();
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

/* ------------------ Compressed Prompt Builder (Cat & Dog Grooming Only) ------------------ */
function buildPrompt(body, recent) {
  const language = body.language === 'HINGLISH' ? 'HINGLISH' : 'ENGLISH';
  const businessName = String(body.businessName || 'Classy Royal Pet Grooming').slice(0, 120);
  const category = String(body.category || 'CAT GROOMING & DOG GROOMING SALON IN KHARADI, PUNE').slice(0, 200);
  const description = String(
    body.description ||
      '5.0-star rated pet grooming salon at Shop No. A/8, Cheryl Building, Kolte Patil, near City Vista, Fountain Road, Downtown Rd, Kharadi, Pune (opens 9 AM), specializing exclusively in gentle, stress-free cat grooming and dog grooming including baths, blow-drying, breed-style and hygiene trims, de-shedding, nail clipping, ear and eye cleaning, teeth brushing, paw massage and patient handling by groomer Vikas.'
  ).slice(0, 600);
  const city = String(body.city || 'Kharadi, Pune, Maharashtra').slice(0, 120);

  const recentModels = recent.map((r) => r.model).filter(Boolean).slice(-6);
  const chips = chosenChips(body);
  const activeChip = chips[0] || null;
  const isStrictChip = Boolean(activeChip && activeChip.strictRule);

  const length = chooseLength(recent, 1);
  const isShort = length.bucket === 'short';
  const isLong = length.bucket === 'long';

  // Rotates category-matched grooming packages automatically even when Cat/Dog button is active
  const picked = !isShort && chance(0.55)
    ? pickModel(recentModels, isStrictChip ? activeChip.seriesIndex : null)
    : null;
  const model = picked ? picked.name : null;

  const persona = isStrictChip
    ? choosePersona(recent, activeChip.personas)
    : choosePersona(recent, PERSONAS);

  let primaryTopic;
  if (isStrictChip && Array.isArray(activeChip.subTopics) && activeChip.subTopics.length) {
    const chosenSub = chooseSubTopic(activeChip.subTopics, recent);
    primaryTopic = {
      id: chosenSub.id,
      text: chosenSub.text,
      must: chosenSub.must,
      forbid: activeChip.forbid || null,
    };
  } else if (activeChip) {
    primaryTopic = {
      id: activeChip.id,
      text: activeChip.text,
      must: activeChip.must,
      forbid: activeChip.forbid || null,
    };
  } else {
    primaryTopic = chooseTopic(recent);
  }
  const extraChips = [];

  let bonusTopic = null;
  let secondBonusTopic = null;
  if (length.lines >= 4 && (isLong || chance(0.65))) {
    if (isStrictChip && Array.isArray(activeChip.subTopics)) {
      const recentTopics = recent.map((r) => r.topic).filter(Boolean).slice(-6);
      const otherSubs = activeChip.subTopics.filter(
        (t) => t.id !== primaryTopic.id && !recentTopics.includes(t.id)
      );
      const fallbackSubs = activeChip.subTopics.filter((t) => t.id !== primaryTopic.id);
      bonusTopic = pick(otherSubs.length ? otherSubs : fallbackSubs);

      if (isLong) {
        const secondPool = SUPPORTING_TOPICS.filter((t) => t !== 'vikas_patient_handling' || !primaryTopic.id.includes('vikas'));
        const secondKey = pick(secondPool);
        if (secondKey && TOPICS[secondKey]) secondBonusTopic = TOPICS[secondKey];
      }
    } else {
      const bonusPool = ALL_TOPICS;
      const recentTopics = recent.map((r) => r.topic).filter(Boolean).slice(-12);
      const freshPool = bonusPool.filter((t) => t !== primaryTopic.id && !recentTopics.includes(t));
      const candidateKey = pick(freshPool.length ? freshPool : bonusPool.filter((t) => t !== primaryTopic.id));
      if (candidateKey && TOPICS[candidateKey]) bonusTopic = TOPICS[candidateKey];

      if (isLong) {
        const secondPool = SUPPORTING_TOPICS.filter(
          (t) => t !== primaryTopic.id && (!bonusTopic || t !== bonusTopic.id)
        );
        const secondKey = pick(secondPool);
        if (secondKey && TOPICS[secondKey]) secondBonusTopic = TOPICS[secondKey];
      }
    }
  }

  const opener = isStrictChip
    ? chooseFrom(activeChip.openers, 'opener', recent, 6)
    : chooseFrom(OPENERS, 'opener', recent, 9);
  const middleFlow = isStrictChip
    ? chooseFrom(activeChip.middleFlows, 'mid', recent, 4)
    : chooseFrom(MIDDLE_FLOWS, 'mid', recent, 5);
  const ending = chooseFrom(ENDINGS, 'ending', recent, 5);

  const hasSpellingSlip = chance(0.10);
  const style = hasSpellingSlip
    ? 'casual WhatsApp typing with 1 or 2 natural human spelling slips (like real pet parents typing fast on phone)'
    : pick(WRITING_STYLES);
  const useFullStop = chance(0.80);
  const hinglishLevel = pick(HINGLISH_LEVELS);
  const buyerLine = isShort
    ? ''
    : isStrictChip
      ? pick(activeChip.buyerLines) + ' '
      : length.lines >= 3 && chance(0.5)
        ? pick(BUYER_LINES) + ' '
        : '';

  const mentionName = length.lines >= 3 && chance(0.45);
  const mentionGroomer = length.lines >= 4 && (primaryTopic.id.includes('vikas') ? chance(0.75) : chance(0.35));
${length.lines >= 4 ? `- Middle flow: ${middleFlow}.` : ''}
${length.lines >= 3 ? `- Ending: ${ending}.` : '- Stop immediately after the short point — no extra wrap-up sentence.'}
${includeSeo ? `- SEO KEYWORD (MANDATORY): Naturally include the phrase "${seo}" ${kwPlacement}.` : '- Keep it ultra-brief; no need to force a long keyword phrase.'}
${mentionName ? `- Mention "Classy Royal Pet Grooming" or "Classy Royal" once naturally.` : '- Do not repeat the full salon name.'}
${model ? `- You may mention ${model}.` : ''}
${mentionGroomer ? `- Mention "${OWNER_NAME}" once naturally.` : '- Do not name any person.'}
${useEmoji ? '- One emoji at the very end is allowed.' : '- No emojis.'}

RULES:
- ONE single paragraph. No line breaks, bullets, or title.
${punctuationRule}
- Never start with: ${BANNED_OPENINGS.join(', ')}.
- Sound like a real human pet parent praising from the heart, not an ad. No hashtags, slogans, keyword stuffing, or heavy marketing words.
- SERVICE ACCURACY: Only mention verified Cat Grooming and Dog Grooming services (baths, blow-drying, full body & breed-style haircuts, hygiene trims, combing/brushing, de-shedding, nail clipping, ear cleaning, eye cleaning, teeth brushing/dental spray, paw massage, and patient handling by groomer Vikas). Never invent unrelated services, vet surgery, or vaccines.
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

/* ------------------ Single-Shot Attempt + Auto-Repair ------------------ */
async function attempt(apiKey, body, recent, signal, strict = true) {
  const built = buildPrompt(body, recent);
  const { prompt, length, persona, topic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop } = built;

  const payload = {
    contents: [{ role: 'user', parts: [{ text: `Write the review for ${body.businessName || 'Classy Royal Pet Grooming'} now.` }] }],
    systemInstruction: { parts: [{ text: prompt }] },
    generationConfig: {
      temperature: 1.0,
      topP: 0.95,
      maxOutputTokens: MAX_OUTPUT_TOKENS,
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
    if (words > length.max + 4) {
      review = trimToLimit(review, length.max + 2, stillOk);
      words = countWords(review);
    }

    review = finalizeReview(review, useFullStop);
    words = countWords(review);

    const maxPad = length.bucket === 'short' ? (strict ? 3 : 6) : (strict ? 7 : 14);
    const minFactor = length.bucket === 'long' ? (strict ? 0.82 : 0.72) : (strict ? 0.78 : 0.68);
    const maxAllowed = length.max + maxPad;
    const minAllowed = Math.max(7, Math.floor(length.min * minFactor));

    if (words > maxAllowed) return { ok: false, error: 'Review too long for target length.' };
    if (words < minAllowed) return { ok: false, error: 'Review too short for target length.' };
    if (/[\u0900-\u097F]/.test(review)) return { ok: false, error: 'Devanagari used.' };
    if (AI_PHRASES.test(review)) return { ok: false, error: 'Robotic phrase used.' };
    if (startsBanned(review)) return { ok: false, error: 'Banned opening used.' };
    if (!languageOk(review, language, words)) return { ok: false, error: 'Wrong language style.' };
    if (!topic.must.test(review)) return { ok: false, error: 'Review missed the selected topic.' };
    if (topic.forbid && topic.forbid.test(review)) return { ok: false, error: 'Review mentioned the other pet category.' };
    if (/\b(surgery|vaccine|vaccination)\b/i.test(review)) {
      return { ok: false, error: 'Mentioned unverified vet service.' };
    }
    if (extraChips.some((c) => !c.must.test(review))) return { ok: false, error: 'Review missed a selected keyword.' };

    const recentOpenings = recent.map((r) => r.open).filter(Boolean);
    if (tooSimilar(review, recentOpenings)) return { ok: false, error: 'Too similar to an earlier review.' };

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

    for (let round = 0; round < MAX_ROUNDS; round++) {
      const strict = round === 0;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), CALL_TIMEOUT_MS);

      const result = await attempt(apiKey, body, recent, controller.signal, strict);
      clearTimeout(timer);

      if (result.ok) {
        remember(result.review);
        SERVER_KWS.push(result.meta.seo);
        while (SERVER_KWS.length > SEO_KEYWORDS.length) SERVER_KWS.shift();
        SERVER_LENGTHS.push({ lines: result.meta.lines, bucket: result.meta.bucket });
        while (SERVER_LENGTHS.length > RECENT_WINDOW) SERVER_LENGTHS.shift();

        if (result.usage) {
          console.log(
            `[API Cost] ${MODEL} | In: ${result.usage.promptTokenCount} | Out: ${result.usage.candidatesTokenCount} | Total: ${result.usage.totalTokenCount}`
          );
        }
        return NextResponse.json({ review: result.review, meta: result.meta });
      }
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

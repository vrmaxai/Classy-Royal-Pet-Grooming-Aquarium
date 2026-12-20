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
   BUSINESS PACK  (Client: Classy Royal Pet Grooming & Aquarium, Kharadi, Pune)
   Verified Address: Shop No. A/8, Cheryl Building, Kolte Patil,
                     Near City Vista, Fountain Road, Downtown Rd,
                     Ashoka Nagar, Kharadi, Pune, Maharashtra 411014
   Verified Phone: +91 90282 68282 | Rating: 5.0★ (467 Reviews) | 7+ Years Exp
   Timings: Mon–Sun 9:00 AM – 9:00 PM | Key Groomer Mentioned: Vikas
   Service Modes (from Official Website):
   - Grooming Center · At Home · Mobile Grooming Van
   Dog Services (from Official Website):
   - Packages (Basic, Standard, Full Grooming, Premium Spa): Full body haircut,
     hygiene haircut, nail clipping, teeth brushing/dental spray, ear cleaning,
     combing/brushing, paw massage & perfume
   - Individual: Haircut (Small/Medium/Large/XL), Nail Trimming, Pool & Spa,
     Ear Cleaning, Bath & Dry, De-shedding
   - Day Care (Half/Full Day): Trained staff, supervised playtime, indoor/outdoor
     play areas, senior dog & puppy daycare (small breeds only)
   - Boarding (Night/Week/Month): Supervised playtimes, individualized care,
     private suites & gourmet food options
   Cat Services (from Official Website):
   - Packages (Basic, Standard, Premium Spa, Express Hygiene, De-shedding):
     Dry brushing, nail clipping, ear cleaning & eye cleaning
   - Individual: Grooming, Bath & Dry, Nail Clipping, De-shedding
   - Day Care (Half/Full Day) & Boarding (Night/Week/Month): Private suites,
     supervised playtimes & gourmet food options
   Aquarium & Pet Supplies:
   - Ornamental fish, tanks, aquarium setup, tank maintenance, pet food & accessories
   ===================================================================== */
const OWNER_NAME = process.env.OWNER_NAME || 'Vikas';
const SHOP_WORD = 'pet grooming salon, boarding & daycare, aquarium and pet supply store';
const PRODUCT_WORD = 'dog or cat grooming, bath & dry, de-shedding, dog pool & spa, nail/ear/eye care, day care, boarding, aquarium fish & tank maintenance or pet food and accessories';

// Verified Service & Category groups (MODEL_SERIES):
const MODEL_SERIES = [
  { n: 'dog grooming|bath|drying|haircut|breed trim|hygiene trim|spa|paw massage|teeth', w: 10, variants: [['Dog Full Grooming & Spa Package', 5], ['Dog Bath, Dry & Haircut', 4]] },
  { n: 'cat|kitten|cat grooming|eye cleaning|express hygiene',                           w: 9,  variants: [['Gentle Cat & Kitten Grooming', 5], ['Cat Express Hygiene & De-shedding', 4]] },
  { n: 'de-shedding|deshedding|nail|ear|paw|dental|teeth|pool',                          w: 9,  variants: [['De-shedding & Nail/Ear Care', 5], ['Dog Pool & Spa Session', 4]] },
  { n: 'day care|daycare|boarding|private suite|playtime|puppy|senior dog',              w: 9,  variants: [['Pet Day Care (Half/Full Day)', 5], ['Private Suite Pet Boarding', 5]] },
  { n: 'mobile|at home|grooming van|home service',                                       w: 8,  variants: [['At-Home & Mobile Grooming Van', 5]] },
  { n: 'aquarium|fish|tank|pet food|accessories',                                        w: 8,  variants: [['Aquarium Fish & Tank Maintenance', 5], ['Pet Food & Daily Accessories', 4]] },
];

// Dedicated Local SEO Keywords covering Kharadi, Fountain Road, City Vista, Downtown Rd & Pune
const SEO_KEYWORDS = [
  'best pet grooming in Kharadi Pune',
  'Classy Royal Pet Grooming and Aquarium Pune',
  'dog grooming salon near City Vista Kharadi',
  'cat and kitten grooming in Kharadi Pune',
  'pet salon on Fountain Road Downtown Rd Kharadi',
  'aquarium and fish shop in Kharadi Pune',
  'pet food and accessories store in Kharadi',
  'aquarium tank maintenance in Kharadi Pune',
  'nail clipping and ear care for dogs in Kharadi',
  'gentle pet groomer near Kolte Patil Kharadi',
  'top rated pet grooming salon in Pune Maharashtra',
  'dog bath and hygiene trim in Kharadi Pune',
  'stress free grooming for nervous pets in Pune',
  'trusted pet shop and aquarium in Kharadi Pune',
  'best pet groomer in Pune 467 reviews',
  'at home pet grooming option in Kharadi Pune',
];

const KEYWORD_PLACEMENTS = [
  'in the first half of the review (never as the very first words)',
  'somewhere naturally in the middle of the review',
  'near the end of the review',
  'wherever it blends most naturally into a sentence',
];

// Topics: id, prompt text, aur check regex — 100% verified from profile
const TOPICS = {
  location: {
    id: 'location',
    text: 'the convenient Kharadi Pune location: easy to spot at Shop No. A/8, Cheryl Building (Kolte Patil) near City Vista on Fountain Road / Downtown Rd, Kharadi, Pune',
    must: /kharadi|pune|city vista|fountain road|downtown|kolte patil|cheryl|maharashtra|location|salon|shop/i,
  },
  dog_grooming: {
    id: 'dog_grooming',
    text: 'routine baths, blow-drying, breed-style haircuts and hygiene trims: leaves dogs super clean, soft, fluffy and smelling fresh',
    must: /bath|drying|haircut|trim|breed|groom|grooming|clean|fluffy|soft|fresh|dog/i,
  },
  cat_grooming: {
    id: 'cat_grooming',
    text: 'calm and gentle cat and kitten grooming: patient handling that keeps felines relaxed while getting neatly cleaned and trimmed',
    must: /cat|cats|kitten|kittens|calm|gentle|groom|grooming|clean/i,
  },
  nail_ear_care: {
    id: 'nail_ear_care',
    text: 'careful nail clipping, ear cleaning, eye cleaning (for cats), teeth brushing / dental spray, paw massage and hygiene trims',
    must: /nail|nails|clipping|ear|ears|eye|teeth|dental|paw|massage|hygiene|care|gentle|neat/i,
  },
  daycare_boarding: {
    id: 'daycare_boarding',
    text: 'safe dog and cat Day Care (half/full day) and Boarding (night/week/month): private suites, supervised indoor/outdoor playtimes, individualized care and gourmet food options',
    must: /day care|daycare|boarding|suite|playtime|stay|overnight|puppy|senior|supervised|food/i,
  },
  pool_deshedding: {
    id: 'pool_deshedding',
    text: 'refreshing Dog Pool & Spa and De-shedding sessions for both dogs and cats that keep coats light, clean and tangle-free',
    must: /pool|spa|de-shedding|deshedding|shed|coat|fur|refreshing|bath/i,
  },
  mobile_home_service: {
    id: 'mobile_home_service',
    text: 'flexible service modes: Grooming Center visit, At-Home grooming, and convenient Mobile Grooming Van across Kharadi Pune',
    must: /at home|at-home|mobile|van|home|center|convenient|doorstep/i,
  },
  vikas_patient_handling: {
    id: 'vikas_patient_handling',
    text: 'patient, stress-free handling and groomer Vikas: close attention to detail and reassuring care especially for nervous or first-time pets',
    must: /vikas|groomer|patient|gentle|stress-free|stress free|nervous|first-time|first time|detail|handle|handling|staff/i,
  },
  aquarium_tanks: {
    id: 'aquarium_tanks',
    text: 'aquarium section, ornamental fish and tank maintenance: healthy fish, neat tanks and helpful aquarium maintenance advice alongside grooming',
    must: /aquarium|fish|tank|tanks|maintenance|water|clean|setup/i,
  },
  pet_food_accessories: {
    id: 'pet_food_accessories',
    text: 'pet food and daily accessories under one roof: handy selection of quality pet food, treats, toys, collars and everyday supplies',
    must: /food|pet food|accessories|treats|toys|collar|leash|supplies|shop|store/i,
  },
  clean_hygienic_setup: {
    id: 'clean_hygienic_setup',
    text: 'clean, hygienic salon atmosphere: well-maintained grooming tables, tidy setup and comfortable environment for both pets and pet parents',
    must: /clean|hygien|neat|tidy|setup|atmosphere|comfortable|safe|maintained/i,
  },
  repeat: {
    id: 'repeat',
    text: 'trusted regular pet salon in Kharadi Pune: our pet comes here happily every time and we gladly recommend them to other pet parents',
    must: /again|regular|always|often|repeat|recommend|trust|trusted|pet parents|happy/i,
  },
};

// Frontend classy-royal-pet-grooming/app/page.js ke exact short chip labels
const CHIPS = {
  'All': {
    id: 'chip_all',
    text: 'overall pet grooming, cat/dog care, aquarium section, pet supplies and hygienic experience at Classy Royal Pet Grooming & Aquarium in Kharadi Pune',
    must: /groom|grooming|dog|cat|aquarium|fish|vikas|clean|hygien|kharadi|pune|pet/i,
  },
  'Bath & Breed Trim': {
    id: 'chip_bath_trim',
    text: 'routine baths, gentle blow-drying, breed-style haircuts and hygiene trims leaving pets fresh and fluffy',
    must: /bath|drying|haircut|trim|breed|fluffy|soft|fresh|groom/i,
    forbid: /aquarium|fish|tank|cat food|kitten/i,
    strictRule: 'Focus strictly on routine baths, drying, breed-style haircuts and hygiene trims. Do NOT mention aquarium fish or tanks.',
    personas: [
      'a dog parent in Kharadi Pune who brought their pup for a bath, blow-dry and breed-style trim, delighted with how soft and happy the dog came out',
    ],
    buyerLines: ['You brought your dog for a bath, drying and breed-style trim here.'],
    openers: ['start with bringing your dog for a bath and trim at Classy Royal Pet Grooming in Kharadi'],
    middleFlows: ['highlight the neat breed-style haircut, gentle blow-drying and clean fresh coat that looked adorable afterward'],
    seoKeywords: ['dog bath and hygiene trim in Kharadi Pune', 'best pet grooming in Kharadi Pune', 'Classy Royal Pet Grooming and Aquarium Pune'],
  },
  'Cat & Kitten Grooming': {
    id: 'chip_cat_grooming',
    text: 'calm, gentle grooming tailored specifically for cats and kittens',
    must: /cat|cats|kitten|kittens|calm|gentle|groom/i,
    forbid: /aquarium|fish|tank/i,
    strictRule: 'Focus strictly on Cat and Kitten grooming. Do NOT mention aquarium fish or tanks.',
    personas: [
      'a cat parent in Pune relieved to find patient, calm cat and kitten grooming in Kharadi without stressing their pet',
    ],
    buyerLines: ['You booked a gentle grooming session for your cat / kitten here.'],
    openers: ['start with getting your cat or kitten groomed at Classy Royal Pet Grooming in Kharadi'],
    middleFlows: ['mention how patiently and calmly they handled your cat through the bath, drying and neat trim'],
    seoKeywords: ['cat and kitten grooming in Kharadi Pune', 'best pet grooming in Kharadi Pune', 'Classy Royal Pet Grooming and Aquarium Pune'],
  },
  'Nail & Ear Care': {
    id: 'chip_nail_ear',
    text: 'careful nail clipping, ear cleaning, eye cleaning, teeth brushing / dental spray, paw massage and sanitary hygiene trims',
    must: /nail|nails|clipping|ear|ears|eye|teeth|dental|paw|hygiene/i,
    forbid: /aquarium|fish|tank/i,
    strictRule: 'Focus strictly on Nail Clipping, Ear/Eye Care, Dental Spray/Teeth Brushing, Paw Massage and Hygiene Trims. Do NOT mention aquarium fish or tanks.',
    personas: [
      'a pet parent in Kharadi impressed by how gently nail clipping, ear cleaning, teeth brushing and paw hygiene trims were done',
    ],
    buyerLines: ['You visited for nail clipping, ear cleaning and hygiene trimming.'],
    openers: ['start with how gently and neatly they handled nail clipping and ear care for your pet'],
    middleFlows: ['highlight the careful attention to paws, ears, teeth and sanitary hygiene without making the pet anxious'],
    seoKeywords: ['nail clipping and ear care for dogs in Kharadi', 'best pet grooming in Kharadi Pune', 'Classy Royal Pet Grooming and Aquarium Pune'],
  },
  'Day Care & Boarding': {
    id: 'chip_daycare_boarding',
    text: 'safe Dog & Cat Day Care (half/full day) and Boarding (night/week/month) with private suites, supervised playtimes and gourmet food options',
    must: /day care|daycare|boarding|suite|playtime|stay|overnight|supervised/i,
    forbid: /aquarium|fish|tank/i,
    strictRule: 'Focus strictly on Dog & Cat Day Care and Boarding (private suites, supervised playtimes, individualized care, gourmet food options). Do NOT mention aquarium fish or tanks.',
    personas: [
      'a pet parent in Kharadi Pune who left their dog or cat for day care / boarding and loved the private suites, supervised playtime and attentive updates',
    ],
    buyerLines: ['You booked Day Care / Boarding for your pet at Classy Royal Kharadi.'],
    openers: ['start with using Day Care or Boarding at Classy Royal Pet Grooming & Aquarium in Kharadi'],
    middleFlows: ['highlight the trained staff, supervised indoor/outdoor playtimes, clean private suites and individualized care'],
    seoKeywords: ['best pet grooming in Kharadi Pune', 'Classy Royal Pet Grooming and Aquarium Pune', 'trusted pet shop and aquarium in Kharadi Pune'],
  },
  'Pool, Spa & De-shedding': {
    id: 'chip_pool_deshedding',
    text: 'Dog Pool & Spa sessions and effective De-shedding treatments for both dogs and cats',
    must: /pool|spa|de-shedding|deshedding|shed|coat|fur/i,
    forbid: /aquarium|fish|tank/i,
    strictRule: 'Focus strictly on Dog Pool & Spa and De-shedding treatments. Do NOT mention aquarium fish or tanks.',
    personas: [
      'a dog parent in Kharadi Pune whose pet had a blast at the Pool & Spa and left noticeably lighter after the de-shedding session',
    ],
    buyerLines: ['You booked a Pool & Spa / De-shedding session for your pet here.'],
    openers: ['start with trying the Dog Pool & Spa or De-shedding session at Classy Royal Kharadi'],
    middleFlows: ['mention the helpful staff assistance during Pool & Spa and how much cleaner and lighter the coat felt after de-shedding'],
    seoKeywords: ['best pet grooming in Kharadi Pune', 'dog bath and hygiene trim in Kharadi Pune', 'Classy Royal Pet Grooming and Aquarium Pune'],
  },
  'At-Home & Mobile Van': {
    id: 'chip_mobile_van',
    text: 'convenient At-Home grooming and Mobile Grooming Van service right at your doorstep in Kharadi Pune',
    must: /at home|at-home|mobile|van|home|doorstep/i,
    forbid: /aquarium|fish|tank/i,
    strictRule: 'Focus strictly on At-Home grooming and the Mobile Grooming Van service. Do NOT mention aquarium fish or tanks.',
    personas: [
      'a busy pet parent in Kharadi Pune thrilled with how convenient and stress-free the At-Home / Mobile Grooming Van session was',
    ],
    buyerLines: ['You booked the Mobile Grooming Van / At-Home grooming service in Kharadi.'],
    openers: ['start with booking Classy Royal’s Mobile Grooming Van or At-Home grooming service in Kharadi'],
    middleFlows: ['highlight how punctual, tidy and comfortable the doorstep grooming session felt for a pet that dislikes travelling'],
    seoKeywords: ['at home pet grooming option in Kharadi Pune', 'best pet grooming in Kharadi Pune', 'Classy Royal Pet Grooming and Aquarium Pune'],
  },
  'Groomer Vikas': {
    id: 'chip_vikas',
    text: 'groomer Vikas and his patient handling, close attention to detail and gentle care for nervous pets',
    must: /vikas|groomer|patient|detail|gentle|nervous|first-time|first time/i,
    strictRule: 'Focus strictly on Groomer Vikas, his patient handling and close attention to detail.',
    personas: [
      'a pet parent whose nervous or first-time pet relaxed completely in groomer Vikas’s patient hands, grateful and warm tone',
    ],
    buyerLines: ['Groomer Vikas handled your pet’s grooming session with great patience.'],
    openers: ['start with thanking groomer Vikas for his patient handling at Classy Royal Pet Grooming'],
    middleFlows: ['describe how Vikas paid close attention to detail and kept a nervous pet calm throughout the session'],
    seoKeywords: ['gentle pet groomer near Kolte Patil Kharadi', 'Classy Royal Pet Grooming and Aquarium Pune', 'stress free grooming for nervous pets in Pune'],
  },
  'Aquarium & Fish': {
    id: 'chip_aquarium',
    text: 'healthy ornamental fish, neat aquarium tanks and helpful tank maintenance services',
    must: /aquarium|fish|tank|tanks|maintenance|water/i,
    forbid: /haircut|nail clipping|ear cleaning|cat grooming/i,
    strictRule: 'Focus strictly on the Aquarium section, ornamental fish, tanks and tank maintenance. Do NOT mention dog haircuts or nail clipping.',
    personas: [
      'an aquarium hobbyist in Kharadi Pune who loved the clean fish tanks, healthy fish and maintenance guidance at Classy Royal',
    ],
    buyerLines: ['You visited the aquarium section for fish and tank maintenance advice.'],
    openers: ['start with exploring the aquarium section at Classy Royal Pet Grooming & Aquarium in Kharadi'],
    middleFlows: ['mention the clean tanks, vibrant fish options and practical aquarium maintenance help provided'],
    seoKeywords: ['aquarium and fish shop in Kharadi Pune', 'aquarium tank maintenance in Kharadi Pune', 'Classy Royal Pet Grooming and Aquarium Pune'],
  },
  'Pet Food & Accessories': {
    id: 'chip_supplies',
    text: 'well-stocked pet food, treats, toys, leashes and everyday pet accessories',
    must: /food|pet food|accessories|treats|toys|collar|leash|supplies/i,
    forbid: /aquarium maintenance|fish tank/i,
    strictRule: 'Focus strictly on Pet Food and daily Pet Accessories. Do NOT mention aquarium tank maintenance.',
    personas: [
      'a pet parent picking up quality pet food and daily accessories in Kharadi Pune, happy with the convenient one-stop stock',
    ],
    buyerLines: ['You picked up pet food and everyday accessories here.'],
    openers: ['start with shopping for pet food and accessories at Classy Royal Pet Grooming & Aquarium'],
    middleFlows: ['highlight the handy variety of pet food, treats and accessories available right after grooming'],
    seoKeywords: ['pet food and accessories store in Kharadi', 'trusted pet shop and aquarium in Kharadi Pune', 'Classy Royal Pet Grooming and Aquarium Pune'],
  },
  'Clean & Stress-Free': {
    id: 'chip_clean',
    text: 'clean, hygienic salon setup with calm, stress-free handling for nervous or first-time pets',
    must: /clean|hygien|stress-free|stress free|calm|nervous|first-time|first time|safe|setup/i,
  },
  'Kharadi Pune': {
    id: 'chip_location',
    text: 'easy-to-reach Shop No. A/8, Cheryl Building, Kolte Patil near City Vista, Fountain Road, Kharadi, Pune',
    must: /kharadi|pune|city vista|fountain road|downtown|kolte patil|cheryl|location/i,
  },
  'Tank Maintenance': {
    id: 'chip_tank_maintenance',
    text: 'neat aquarium tank setup, water quality care and regular tank maintenance services',
    must: /tank|tanks|maintenance|water|aquarium|setup|clean/i,
    forbid: /haircut|nail clipping|ear cleaning|cat grooming/i,
    strictRule: 'Focus strictly on Aquarium tank maintenance, water care and clean tank setup. Do NOT mention dog haircuts or nail clipping.',
    personas: [
      'a pet parent in Kharadi Pune who got aquarium tank cleaning and water maintenance help at Classy Royal, happy with the neat setup',
    ],
    buyerLines: ['You used their aquarium tank maintenance and cleaning guidance in Kharadi.'],
    openers: ['start with getting aquarium tank maintenance help at Classy Royal in Kharadi Pune'],
    middleFlows: ['mention the neat tank cleaning, water clarity advice and dependable upkeep'],
    seoKeywords: ['aquarium tank maintenance in Kharadi Pune', 'aquarium and fish shop in Kharadi Pune', 'Classy Royal Pet Grooming and Aquarium Pune'],
  },
};

const ALL_TOPICS = [
  'location', 'dog_grooming', 'cat_grooming', 'nail_ear_care',
  'daycare_boarding', 'pool_deshedding', 'mobile_home_service',
  'vikas_patient_handling', 'aquarium_tanks', 'pet_food_accessories',
  'clean_hygienic_setup', 'repeat',
];

const GROOMING_TOPICS = [
  'location', 'dog_grooming', 'cat_grooming', 'nail_ear_care',
  'daycare_boarding', 'pool_deshedding', 'mobile_home_service',
  'vikas_patient_handling', 'pet_food_accessories',
  'clean_hygienic_setup', 'repeat',
];

const SUPPORTING_TOPICS = [
  'location', 'vikas_patient_handling', 'clean_hygienic_setup', 'repeat',
];

const PERSONAS = [
  { id: 'kharadi_dog_parent', cls: 'upper', text: 'a dog parent from Kharadi Pune who brought their pup for a bath, trim and nail clipping, delighted by how calm and fluffy the dog looked' },
  { id: 'cat_parent', cls: 'upper', text: 'a cat parent near City Vista Kharadi relieved to find gentle, patient cat and kitten grooming in Pune' },
  { id: 'aquarium_buyer', cls: 'middle', text: 'an aquarium enthusiast in Kharadi who checked out the fish tanks, maintenance help and pet food section' },
  { id: 'first_time_pet', cls: 'middle', text: 'a pet parent whose nervous first-time pet stayed completely relaxed with groomer Vikas, warm and grateful tone' },
  { id: 'local_pune', cls: 'mass', text: 'a local resident from Fountain Road / Kharadi Pune, speaks plain and natural, short sentences, a little loose grammar is fine' },
  { id: 'blunt', cls: 'mass', text: 'a straightforward no-nonsense pet parent, few words, says only what stood out about cleanliness and gentle handling' },
];

const WRITING_STYLES = [
  'neat spelling and proper grammar',
  'casual WhatsApp-style typing, relaxed',
  'all small letters, casual typing, no capital letters',
  'simple and direct everyday typing',
];

const HINGLISH_LEVELS = [
  'mostly Hindi words, only a few English words like pet grooming, bath, trim, nail clipping, ear care, cat, dog, aquarium, fish, food',
  'half Hindi, half English words',
  'Hindi grammar but many common English words mixed in',
];

const OPENERS = [
  'start with bringing your dog or cat for grooming at Classy Royal Pet Grooming & Aquarium in Kharadi',
  'start with how gently and patiently groomer Vikas handled your nervous pet',
  'start with how clean, hygienic and stress-free the salon setup felt',
  'start with checking out their aquarium section and pet food/accessories right after grooming',
  'start with finding this convenient pet salon near City Vista on Fountain Road, Kharadi',
  'start in the middle of a thought, casually',
  'start with your plain verdict in your own words',
];

const MIDDLE_FLOWS = [
  'mention the neat breed-style haircut, gentle drying, nail clipping and ear care that left your pet looking fresh and happy',
  'highlight how calm and patient groomer Vikas was with a nervous or first-time pet throughout the session',
  'describe the unique combination of a clean grooming salon alongside healthy aquarium fish, tank maintenance and pet food supplies',
  'talk about the hygienic tables, friendly guidance and easy access near Kolte Patil / City Vista on Fountain Road, Kharadi',
];

const ENDINGS = [
  'end with a small heartfelt thanks to Vikas and the Classy Royal team',
  'end by saying you would recommend Classy Royal Pet Grooming & Aquarium to pet parents in Kharadi Pune',
  'end by saying your pet will definitely come back for regular grooming',
  'end with a short plain remark about your pet leaving super happy and fresh',
  'just stop naturally after your last point, no wrap-up line',
];

const BUYER_LINES = [
  'You brought your dog for a bath, drying and breed-style trim here.',
  'You booked gentle grooming for your cat / kitten in Kharadi.',
  'You visited for careful nail clipping, ear cleaning and hygiene trimming.',
  'You explored their aquarium fish section and picked up pet food.',
];

const EXAMPLES = {
  ENGLISH: [
    'Loved the gentle bath, trim and clean setup at Classy Royal Pet Grooming in Kharadi.',
    'Brought my nervous pup to Fountain Road near City Vista, groomer Vikas was super patient and the haircut turned out adorable.',
    'Visited Classy Royal Pet Grooming & Aquarium at Cheryl Building Kolte Patil in Kharadi Pune for my dog’s bath, breed-style trim and nail clipping. The whole salon is clean and hygienic, and Vikas handled my first-time pet so patiently that there was zero stress. Loved that they also have a neat aquarium section and pet food accessories right inside. Definitely our go-to pet salon in Kharadi.',
  ],
  HINGLISH: [
    'kharadi pune me pet grooming aur hygiene dono bahut achhi mili.',
    'city vista ke paas Classy Royal me dog bath aur trim karwaya tha, groomer Vikas ne bahut pyaar aur patience se handle kiya.',
    'fountain road kharadi me Kolte Patil Cheryl Building ke paas Classy Royal Pet Grooming & Aquarium gaye the apne pet ke liye aur experience kaafi badhiya raha. Salon ekdum clean aur hygienic hai, Vikas ne nervous pet ko bina daraye nail clipping aur haircut kar diya. Andar aquarium fish aur pet food accessories bhi mil jaati hain, Kharadi me best jagah hai.',
  ],
};

/* =====================================================================
   ENGINE  (Master Length Rotation + Single-Keyword Selection + Strict Alignment)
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

const LENGTHS = [
  { w: 11, lines: 1, bucket: 'short',  min: 9,  max: 15,  rule: 'STRICTLY ONE short line (1 crisp sentence, 10 to 15 words total). Be super brief and direct.' },
  { w: 20, lines: 2, bucket: 'short',  min: 16, max: 24,  rule: 'STRICTLY TWO short lines (1 to 2 crisp sentences, 17 to 23 words total). Keep it short and punchy.' },
  { w: 15, lines: 3, bucket: 'medium', min: 26, max: 35,  rule: 'THREE lines (2 natural sentences, 27 to 34 words total).' },
  { w: 16, lines: 4, bucket: 'medium', min: 37, max: 47,  rule: 'FOUR lines (3 sentences, 38 to 46 words total).' },
  { w: 11, lines: 5, bucket: 'medium', min: 49, max: 60,  rule: 'FIVE lines (3 to 4 sentences, 50 to 59 words total).' },
  { w: 12, lines: 6, bucket: 'long',   min: 62, max: 74,  rule: 'SIX detailed lines (4 sentences, 63 to 73 words total). Share concrete details about the grooming session, cleanliness, patient handling and aquarium/pet supplies.' },
  { w: 9,  lines: 7, bucket: 'long',   min: 75, max: 88,  rule: 'SEVEN detailed lines (4 to 5 sentences, 76 to 87 words total). Tell the full experience in Kharadi Pune from arriving at Cheryl Building to gentle handling by Vikas, hygiene and pet happiness.' },
  { w: 6,  lines: 8, bucket: 'long',   min: 89, max: 105, rule: 'EIGHT rich lines (5 to 6 sentences, 90 to 103 words total). Write a thorough heartfelt review covering your pet, the services done, groomer Vikas’s patience, clean hygienic setup, aquarium/supplies bonus and why you trust Classy Royal.' },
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

function chooseTopic(recent) {
  const last = recent.map((r) => r.topic).filter(Boolean).slice(-12);
  // 80% Grooming / Day Care / Boarding / Supplies · 20% Aquarium
  if (Math.random() < 0.2) {
    return TOPICS.aquarium_tanks;
  }
  const pool = GROOMING_TOPICS.filter((t) => !last.includes(t));
  return TOPICS[pick(pool.length ? pool : GROOMING_TOPICS)];
}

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
  'classy', 'royal', 'pet', 'grooming', 'aquarium', 'kharadi', 'pune', 'maharashtra',
  'fountain', 'road', 'downtown', 'city', 'vista', 'kolte', 'patil', 'cheryl', 'best', 'near', 'in', 'and', 'for',
]);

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

function buildPrompt(body, recent) {
  const language = body.language === 'HINGLISH' ? 'HINGLISH' : 'ENGLISH';
  const businessName = String(body.businessName || 'Classy Royal Pet Grooming & Aquarium').slice(0, 120);
  const category = String(body.category || 'PET GROOMING SALON, AQUARIUM & PET SUPPLIES IN KHARADI, PUNE').slice(0, 200);
  const description = String(
    body.description ||
      '5.0-star rated pet grooming salon and aquarium at Shop No. A/8, Cheryl Building, Kolte Patil, near City Vista, Fountain Road, Downtown Rd, Kharadi, Pune (opens 9 AM), known for gentle stress-free dog baths, drying, breed-style/hygiene trims, nail clipping, ear care, cat/kitten grooming, patient handling by groomer Vikas, aquarium fish, tank maintenance, pet food and accessories.'
  ).slice(0, 600);
  const city = String(body.city || 'Kharadi, Pune, Maharashtra').slice(0, 120);

  const recentModels = recent.map((r) => r.model).filter(Boolean).slice(-6);
  const chips = chosenChips(body);
  const activeChip = chips[0] || null;
  const isStrictChip = Boolean(activeChip && activeChip.strictRule);

  const length = chooseLength(recent, 1);
  const isShort = length.bucket === 'short';
  const isLong = length.bucket === 'long';

  const picked = !isStrictChip && !isShort && chance(0.58) ? pickModel(recentModels) : null;
  const model = picked ? picked.name : null;

  const persona = isStrictChip
    ? { id: `chip_${activeChip.id}`, cls: 'middle', text: pick(activeChip.personas) }
    : choosePersona(recent);

  const primaryTopic = activeChip
    ? { id: activeChip.id, text: activeChip.text, must: activeChip.must, forbid: activeChip.forbid || null }
    : chooseTopic(recent);
  const extraChips = [];

  let bonusTopic = null;
  let secondBonusTopic = null;
  if (length.lines >= 4 && (isLong || chance(0.65))) {
    const bonusPool = isStrictChip ? SUPPORTING_TOPICS : ALL_TOPICS;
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

  const opener = isStrictChip
    ? pick(activeChip.openers)
    : chooseFrom(OPENERS, 'opener', recent, 9);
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
  const buyerLine = isShort
    ? ''
    : isStrictChip
      ? pick(activeChip.buyerLines) + ' '
      : length.lines >= 3 && chance(0.5)
        ? pick(BUYER_LINES) + ' '
        : '';

  const mentionName = length.lines >= 3 && chance(0.45);
  const mentionGroomer = length.lines >= 4 && (primaryTopic.id === 'vikas_patient_handling' || primaryTopic.id === 'chip_vikas' ? chance(0.75) : chance(0.35));
  const useEmoji = chance(0.08);

  const includeSeo = length.lines >= 2;
  const seo = chooseKeyword(recent, isStrictChip ? activeChip.seoKeywords : SEO_KEYWORDS);
  const kwPlacement = pick(KEYWORD_PLACEMENTS);

  const languageBlock =
    language === 'HINGLISH'
      ? `LANGUAGE: HINGLISH = Hindi sentences typed in Roman/English letters like a Pune / Maharashtra pet parent on WhatsApp. Level: ${hinglishLevel}. Hindi grammar (hai, tha, kiya, mila, nahi, bahut, aur, ke liye). Pet/grooming/aquarium/SEO words can stay in English. Never write a full English sentence. No Devanagari.`
      : `LANGUAGE: Simple natural Indian English. Do not use Hindi words.`;

  const examples = shuffle(EXAMPLES[language]).map((e) => `- ${e}`).join('\n');

  const punctuationRule = useFullStop
    ? `- FULL STOPS: End every sentence with a full stop (.) and end the review with a full stop (.). No exclamation marks or dashes.`
    : `- NO FULL STOPS: Do NOT use a full stop (.) anywhere. Use commas, "aur"/"and", or natural flow.`;

  const prompt = `${languageBlock}

You are ${persona.text}. ${buyerLine}You visited this ${SHOP_WORD} for ${isStrictChip ? activeChip.text : PRODUCT_WORD} and are writing a Google Maps review.
Business: ${businessName} (${city}) | ${category}
About: ${description}

Tone samples (feel only, never copy words/structure):
${examples}

THIS REVIEW:
- TARGET LENGTH (CRITICAL — DO NOT IGNORE): ${length.rule} You MUST stay strictly within ${length.min} to ${length.max} words.
- Main topic: ${primaryTopic.text}.
${isStrictChip ? `- STRICT SERVICE BOUNDARY: ${activeChip.strictRule}` : ''}
${bonusTopic ? `- Also weave in a natural mention of ${bonusTopic.text}.` : '- Keep it focused strictly on the main topic.'}
${secondBonusTopic ? `- Since this is a longer review, also naturally touch on ${secondBonusTopic.text}.` : ''}
- Style: ${style}.
- Opening: ${opener}.
${length.lines >= 4 ? `- Middle flow: ${middleFlow}.` : ''}
${length.lines >= 3 ? `- Ending: ${ending}.` : '- Stop immediately after the short point — no extra wrap-up sentence.'}
${includeSeo ? `- SEO KEYWORD (MANDATORY): Naturally include the phrase "${seo}" ${kwPlacement}.` : '- Keep it ultra-brief; no need to force a long keyword phrase.'}
${mentionName ? `- Mention "Classy Royal Pet Grooming & Aquarium" or "Classy Royal" once naturally.` : '- Do not repeat the full salon name.'}
${model ? `- You may mention ${model}.` : ''}
${mentionGroomer ? `- Mention "${OWNER_NAME}" once naturally.` : '- Do not name any person.'}
${useEmoji ? '- One emoji at the very end is allowed.' : '- No emojis.'}

RULES:
- ONE single paragraph. No line breaks, bullets, or title.
${punctuationRule}
- Never start with: ${BANNED_OPENINGS.join(', ')}.
- Sound like a real human pet parent praising from the heart, not an ad. No hashtags, slogans, keyword stuffing, or heavy marketing words.
- SERVICE ACCURACY: Only mention verified services from the official website (dog baths, drying, breed-style/hygiene trims, nail clipping, ear & eye cleaning, teeth brushing/dental spray, paw massage, perfume, de-shedding, Dog Pool & Spa, cat/kitten grooming & Express Hygiene, Day Care & Boarding with private suites, At-Home & Mobile Grooming Van, aquarium fish, tank maintenance, pet food and accessories). Never invent vet surgery or vaccines.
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

async function attempt(apiKey, body, recent, signal, strict = true) {
  const built = buildPrompt(body, recent);
  const { prompt, length, persona, topic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop } = built;

  const payload = {
    contents: [{ role: 'user', parts: [{ text: `Write the review for ${body.businessName || 'Classy Royal Pet Grooming & Aquarium'} now.` }] }],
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
    if (topic.forbid && topic.forbid.test(review)) return { ok: false, error: 'Review mentioned an unrelated service.' };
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

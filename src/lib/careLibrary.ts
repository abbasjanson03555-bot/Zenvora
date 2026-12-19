import type { AnimalSpecies, LogType } from './types';

export interface CareGuideArticle {
  id: string;
  category: 'feeding' | 'vaccines' | 'seasonal' | 'first_aid' | 'livestock' | 'hygiene';
  speciesGroup: 'all' | 'dogs_cats' | 'livestock' | 'birds';
  title: string;
  titleUr: string;
  summary: string;
  tips: string[];
  whenToSeeVet: string;
}

export const CARE_GUIDES: CareGuideArticle[] = [
  {
    id: 'puppy-kitten-90-days',
    category: 'vaccines',
    speciesGroup: 'dogs_cats',
    title: 'First 90 days: Vaccines & deworming basics',
    titleUr: 'پہلے 90 دن: ویکسین اور ڈی ورمنگ کی بنیادی معلومات',
    summary:
      'Protect young puppies and kittens early with scheduled core vaccines and gentle parasite control.',
    tips: [
      'Start deworming early under a vet’s schedule and repeat every 2–4 weeks during growth.',
      'Keep young animals away from stray animals or dirty areas until core boosters are completed.',
      'Record every vaccine date and batch label in your Zenvora Animal Profile so you never lose it.',
      'Always transition puppy or kitten food gradually over 5–7 days to prevent stomach upset.',
    ],
    whenToSeeVet: 'If a puppy or kitten skips two meals, has diarrhea, or feels unusually weak.',
  },
  {
    id: 'heat-stress-care',
    category: 'seasonal',
    speciesGroup: 'all',
    title: 'Summer heat stress prevention (pets & livestock)',
    titleUr: 'گرمی کے دباؤ سے بچاؤ (پالتو اور فارم جانور)',
    summary:
      'High summer temperatures drop milk yield in cattle and can cause dangerous heatstroke in dogs and birds.',
    tips: [
      'Provide clean, cool drinking water at all times — replace water bowls and troughs twice a day.',
      'Walk dogs early morning or after sunset; test pavement warmth with the back of your hand.',
      'For buffalo and cows, ensure shaded airflow, fans, or cool misting during peak afternoon heat.',
      'Avoid transport or heavy exertion between 11am and 5pm on extreme heat days.',
    ],
    whenToSeeVet: 'Rapid panting, drooling, stumbling, bright red gums, or sudden collapse.',
  },
  {
    id: 'balanced-pet-feeding',
    category: 'feeding',
    speciesGroup: 'dogs_cats',
    title: 'Safe daily feeding & foods to strictly avoid',
    titleUr: 'روزمرہ کی محفوظ خوراک اور نقصان دہ اشیاء',
    summary:
      'Consistent nutrition keeps energy, coat shine, and immunity strong while avoiding toxic kitchen scraps.',
    tips: [
      'Never feed chocolate, grapes, raisins, onions, garlic, xylitol sweets, or cooked splintering bones.',
      'Divide daily portions into 2 balanced meals for adult dogs and 2–3 smaller meals for cats.',
      'Keep fresh clean water separate from food dishes to encourage healthy hydration.',
      'Limit rich oily leftovers and spicy human foods that trigger vomiting or pancreatitis.',
    ],
    whenToSeeVet: 'Suspected accidental ingestion of toxic food, chocolate, or household chemicals.',
  },
  {
    id: 'dairy-milk-yield-guide',
    category: 'livestock',
    speciesGroup: 'livestock',
    title: 'Maintaining steady milk yield in cows & buffalo',
    titleUr: 'گائے اور بھینس کے دودھ کی پیداوار برقرار رکھنا',
    summary:
      'Track daily yield, mineral balance, and udder hygiene to spot early drops before losses build up.',
    tips: [
      'Log morning and evening milk liters in Zenvora Health Logs to detect sudden 10–15% dips early.',
      'Offer balanced green fodder, clean dry hay, and a vet-recommended mineral mixture daily.',
      'Practice clean milking: wash and dry teats before milking, and keep bedding dry and clean.',
      'Ensure fresh water immediately after milking — cows drink a large portion of daily water then.',
    ],
    whenToSeeVet: 'Clots, blood, heat, or hardness in the udder (possible mastitis) or fever.',
  },
  {
    id: 'ear-skin-hygiene',
    category: 'hygiene',
    speciesGroup: 'dogs_cats',
    title: 'Gentle ear, paw & coat care at home',
    titleUr: 'کان، پنجوں اور کھال کی نرمی سے صفائی',
    summary:
      'Weekly checks help catch ticks, redness, and mild irritation early before infections develop.',
    tips: [
      'Check between toes, behind ears, and under the collar after outdoor walks.',
      'Dry ears thoroughly after baths using soft cotton gauze — never push deep inside the canal.',
      'Use only pet-safe shampoos; human shampoos dry out skin and cause itching.',
      'Snap a quick photo in Zenvora if you notice redness or hair loss so a vet can track changes.',
    ],
    whenToSeeVet: 'Foul ear odor, heavy scratching, oozing sores, or head tilting.',
  },
  {
    id: 'bloat-early-signs',
    category: 'first_aid',
    speciesGroup: 'livestock',
    title: 'Spotting bloat early in cattle, buffalo & goats',
    titleUr: 'مویشیوں میں اپھارہ کی ابتدائی علامات',
    summary:
      'Bloat can escalate rapidly after wet lush fodder or sudden grain changes — fast action saves lives.',
    tips: [
      'Introduce fresh lush legume fodder (like berseem/alfalfa) gradually alongside dry straw.',
      'Watch the left flank behind the ribs for tight balloon-like swelling and restlessness.',
      'Keep the animal standing calmly and prevent eating additional wet fodder while arranging help.',
      'Send a quick video/photo to Zenvora Urgent Vet Care and alert your local vet immediately.',
    ],
    whenToSeeVet: 'ALWAYS urgent/emergency if belly is hard/drum-like, mouth is open, or animal collapses.',
  },
  {
    id: 'goat-sheep-deworming',
    category: 'livestock',
    speciesGroup: 'livestock',
    title: 'Seasonal deworming & vaccination for goats & sheep',
    titleUr: 'بکریوں اور بھیڑوں کی موسمی ڈی ورمنگ اور ویکسین',
    summary:
      'Internal parasites drain weight and fertility rapidly, especially during warm monsoon months.',
    tips: [
      'Schedule FMD, PPR, and ET vaccinations ahead of seasonal weather shifts using Zenvora reminders.',
      'Check lower eyelid color regularly — pale gums or eyelids can signal worm burden.',
      'Keep feeders and water troughs slightly raised off muddy ground to cut reinfection.',
      'Separate new animals for 10–14 days before mixing them into your main flock.',
    ],
    whenToSeeVet: 'Bottle jaw swelling under the chin, watery diarrhea, or sudden weakness.',
  },
  {
    id: 'bird-home-care',
    category: 'hygiene',
    speciesGroup: 'birds',
    title: 'Healthy cage environment for pet birds & parrots',
    titleUr: 'پرندوں اور طوطوں کے پنجرے کی دیکھ بھال',
    summary:
      'Clean airflow, varied perches, and quiet sleep schedules keep birds bright, active, and stress-free.',
    tips: [
      'Replace cage liners daily and wash water/food bowls every morning with mild soap.',
      'Keep cages away from kitchen smoke, Teflon fumes, strong sprays, and cold drafts.',
      'Offer fresh washed greens/veggies alongside species-appropriate pellets or seed mix.',
      'Give birds 10–12 hours of calm darkness each night for healthy immunity.',
    ],
    whenToSeeVet: 'Fluffed feathers at the bottom of the cage, labored breathing, or watery droppings.',
  },
];

export interface ScheduleTemplate {
  id: string;
  label: string;
  speciesMatch: AnimalSpecies[];
  description: string;
  entries: {
    logType: LogType;
    title: string;
    daysFromNow: number;
    notes: string;
  }[];
}

export const SCHEDULE_TEMPLATES: ScheduleTemplate[] = [
  {
    id: 'dog_starter',
    label: 'Dog Vaccine & Care Pack',
    speciesMatch: ['dog'],
    description: 'Adds Rabies, DHPP booster, deworming & tick prevention reminders.',
    entries: [
      { logType: 'deworming', title: 'Deworming dose', daysFromNow: 7, notes: 'Verify dose weight with vet' },
      { logType: 'vaccine', title: 'DHPP Core Booster', daysFromNow: 30, notes: 'Keep vaccine sticker in file' },
      { logType: 'vaccine', title: 'Rabies Booster', daysFromNow: 60, notes: 'Annual legal & safety booster' },
      { logType: 'medication', title: 'Tick & Flea Preventive', daysFromNow: 14, notes: 'Repeat monthly' },
    ],
  },
  {
    id: 'cat_starter',
    label: 'Cat Vaccine & Care Pack',
    speciesMatch: ['cat'],
    description: 'Adds FVRCP booster, Rabies, deworming & wellness checkup reminders.',
    entries: [
      { logType: 'deworming', title: 'Cat Deworming', daysFromNow: 7, notes: 'Confirm exact dose with vet' },
      { logType: 'vaccine', title: 'FVRCP Core Vaccine', daysFromNow: 30, notes: 'Feline core protection' },
      { logType: 'vaccine', title: 'Rabies Booster', daysFromNow: 60, notes: 'Annual booster' },
      { logType: 'checkup', title: 'Annual Wellness Check', daysFromNow: 120, notes: 'Teeth, ears & weight check' },
    ],
  },
  {
    id: 'cattle_herd',
    label: 'Cow / Buffalo Herd Pack',
    speciesMatch: ['cow', 'buffalo'],
    description: 'Adds FMD, HS vaccination, deworming & milk yield check reminders.',
    entries: [
      { logType: 'vaccine', title: 'FMD (Foot & Mouth) Vaccine', daysFromNow: 14, notes: 'Biannual herd protection' },
      { logType: 'vaccine', title: 'HS (Hemorrhagic Septicemia)', daysFromNow: 30, notes: 'Pre-monsoon schedule' },
      { logType: 'deworming', title: 'Liver Fluke / Deworming', daysFromNow: 45, notes: 'Confirm herd weight dosage' },
      { logType: 'milk_log', title: 'Monthly Milk Yield Audit', daysFromNow: 7, notes: 'Record AM + PM liters' },
    ],
  },
  {
    id: 'goat_sheep_herd',
    label: 'Goat / Sheep Herd Pack',
    speciesMatch: ['goat', 'sheep'],
    description: 'Adds PPR, ET vaccines, seasonal deworming & checkup reminders.',
    entries: [
      { logType: 'vaccine', title: 'PPR Vaccine', daysFromNow: 14, notes: 'Flock protection' },
      { logType: 'vaccine', title: 'Enterotoxemia (ET) Vaccine', daysFromNow: 30, notes: 'Pre-season booster' },
      { logType: 'deworming', title: 'Flock Deworming', daysFromNow: 21, notes: 'Check eyelids & body score' },
      { logType: 'checkup', title: 'Hoof & Weight Check', daysFromNow: 60, notes: 'Trim overgrown hooves if needed' },
    ],
  },
];

export const EMERGENCY_CHECKLIST = [
  { id: 'breathing', label: 'Not breathing or struggling to breathe', severity: 'emergency' as const },
  { id: 'bleeding', label: 'Heavy bleeding or deep open wound', severity: 'emergency' as const },
  { id: 'collapse', label: 'Seizures, collapse, or cannot stand up', severity: 'emergency' as const },
  { id: 'poison_bloat', label: 'Suspected poisoning or hard swollen belly (bloat)', severity: 'emergency' as const },
  { id: 'labor', label: 'Difficult birth lasting over 30 minutes', severity: 'emergency' as const },
  { id: 'fever_appetite', label: 'Refusing food/water > 24 hours or high fever', severity: 'urgent' as const },
  { id: 'vomit_diarrhea', label: 'Repeated vomiting, diarrhea, or blood in stool', severity: 'urgent' as const },
  { id: 'milk_drop', label: 'Sudden milk drop or swollen/hot udder', severity: 'urgent' as const },
  { id: 'limp_eye', label: 'Sudden limping, ear infection, or squinting eye', severity: 'urgent' as const },
  { id: 'mild_check', label: 'Mild itching, diet question, or vaccine timing', severity: 'routine' as const },
];

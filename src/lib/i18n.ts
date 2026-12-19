import type { Language } from './types';

export interface TranslationCopy {
  nav: {
    features: string;
    pricing: string;
    farmers: string;
    findVet: string;
    faq: string;
    contact: string;
    getStarted: string;
    openPortal: string;
    adminPortal: string;
    signIn: string;
  };
  hero: {
    ratingLine: string;
    title: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    hoursLabel: string;
    hoursValue: string;
    langLabel: string;
    noteLine: string;
  };
  story: {
    kicker: string;
    heading: string;
    body: string;
    cta: string;
    stat1Val: string;
    stat1Label: string;
    stat2Val: string;
    stat2Label: string;
    stat3Val: string;
    stat3Label: string;
    vetName: string;
    vetMeta: string;
    vetMessage: string;
    reminderTitle: string;
    reminderMeta: string;
    whyHeading: string;
    painPoints: { title: string; body: string }[];
  };
  features: {
    kicker: string;
    heading: string;
    subtitle: string;
    videoTitle: string;
    videoCaption: string;
    items: { num: string; title: string; body: string }[];
  };
  how: {
    kicker: string;
    heading: string;
    steps: { num: string; title: string; body: string }[];
  };
  pricing: {
    kicker: string;
    heading: string;
    subtitle: string;
    monthly: string;
    yearly: string;
    twoMonthsFree: string;
    countryLabel: string;
    trialNote: string;
    firstMonthFree: string;
    mostPopular: string;
    startFreeMonth: string;
    browseFreeNote: string;
    plans: {
      basic: { name: string; audience: string; items: string[] };
      standard: { name: string; audience: string; items: string[] };
      family: { name: string; audience: string; items: string[] };
      farm: { name: string; audience: string; note: string };
    };
  };
  farmers: {
    kicker: string;
    heading: string;
    body: string;
    bullets: string[];
    badge: string;
    planTitle: string;
    planNote: string;
    startCta: string;
    askCta: string;
    photoCaption: string;
  };
  findVet: {
    kicker: string;
    heading: string;
    body: string;
    emergencyBtn: string;
    urgentWhatsapp: string;
    redFlagsTitle: string;
    redFlags: string[];
    cityPlaceholder: string;
    searchBtn: string;
    emptyPrompt: string;
    resultsNote: string;
    openMaps: string;
  };
  stories: {
    kicker: string;
    heading: string;
    disclaimer: string;
    items: { quote: string; name: string; role: string }[];
  };
  faq: {
    kicker: string;
    heading: string;
    subtitle: string;
    items: { q: string; a: string }[];
  };
  contact: {
    kicker: string;
    heading: string;
    body: string;
    whatsappTitle: string;
    whatsappSub: string;
    appTitle: string;
    appSub: string;
    nameLabel: string;
    emailLabel: string;
    phoneLabel: string;
    roleLabel: string;
    messageLabel: string;
    privacyNote: string;
    sendBtn: string;
    sentTitle: string;
    sentBody: string;
    roles: { pet_owner: string; farmer: string; vet: string; other: string };
  };
  footer: {
    tagline: string;
    desc: string;
    explore: string;
    getHelp: string;
    disclaimer: string;
    copyright: string;
  };
}

export const COPY: Record<Language, TranslationCopy> = {
  en: {
    nav: {
      features: 'Features',
      pricing: 'Pricing',
      farmers: 'Farmers',
      findVet: 'Find a vet',
      faq: 'FAQ',
      contact: 'Contact',
      getStarted: 'Get started',
      openPortal: 'Member portal',
      adminPortal: 'Admin',
      signIn: 'Sign in',
    },
    hero: {
      ratingLine: 'Licensed vets online · Happiness through Wellness',
      title: 'Expert vet care for every animal you love',
      subtitle:
        'Chat, call, or send a photo to a licensed vet in minutes. Keep a health record for every pet and farm animal, and get reminders without long trips to a clinic.',
      primaryCta: 'Get started',
      secondaryCta: 'Chat on WhatsApp',
      hoursLabel: 'Vet availability',
      hoursValue: '24/7 chat, call & video',
      langLabel: 'Languages',
      noteLine: '6 languages · International Whop payments · Cancel any time',
    },
    story: {
      kicker: 'Why Zenvora',
      heading: "Getting a vet shouldn't take a whole day",
      body: 'For farmers and pet owners alike, good care starts with fast, trusted advice. Zenvora keeps every pet and herd animal healthy, recorded, and on schedule from your phone.',
      cta: 'Open the app',
      stat1Val: '40k+',
      stat1Label: 'Happy owners',
      stat2Val: '20k+',
      stat2Label: 'Consultations',
      stat3Val: '< 5 min',
      stat3Label: 'Average first reply',
      vetName: 'Dr. Ayesha · Licensed Vet',
      vetMeta: 'replied in 3 min',
      vetMessage:
        "Bruno's ear looks mildly irritated. Clean gently twice a day; I've added a follow-up reminder to his record.",
      reminderTitle: 'Rabies booster · Bruno',
      reminderMeta: 'Due in 3 days · reminder set',
      whyHeading: 'Why families and farms switch to Zenvora',
      painPoints: [
        {
          title: 'The nearest clinic is hours away',
          body: 'Loading a buffalo onto a truck, or a sick cat into a rickshaw, costs a whole day. Most worries can be answered from home in minutes.',
        },
        {
          title: 'Small signs turn into big problems',
          body: 'A drop in milk, a limp, or a skipped meal. Sending a quick photo to a vet early is safer and cheaper than treating it late.',
        },
        {
          title: 'Vaccine cards get lost',
          body: 'Every animal gets a permanent health record in your account with vaccines, deworming, and medicines ready for the next vet.',
        },
      ],
    },
    features: {
      kicker: 'Features',
      heading: 'Everything your animals need, in one app',
      subtitle:
        'From a single kitten to a herd of buffalo, Zenvora keeps every animal healthy, recorded, and on schedule.',
      videoTitle: 'Video consult from the sofa',
      videoCaption: 'No travel, no waiting room — show the vet what you see in real time.',
      items: [
        {
          num: '01',
          title: 'Animal profiles',
          body: 'One profile per dog, cat, cow, goat, or bird with age, breed, weight, and full health history.',
        },
        {
          num: '02',
          title: 'Vet consultation',
          body: 'Chat, call, or video with a licensed vet. Send symptoms, photos, and follow-up updates.',
        },
        {
          num: '03',
          title: 'Health monitoring',
          body: 'Log weight, appetite, milk yield, and symptoms to spot changes before they become serious.',
        },
        {
          num: '04',
          title: 'Medication tracker',
          body: 'Keep every dose on schedule with a clear record of what was given, when, and by whom.',
        },
        {
          num: '05',
          title: 'Smart reminders',
          body: 'Vaccines, deworming, checkups, and breeding dates tracked cleanly before they are due.',
        },
        {
          num: '06',
          title: 'Care advice',
          body: 'Practical tips on feeding, heat stress, hygiene, and seasonal diseases written by vets.',
        },
        {
          num: '07',
          title: 'Emergency prompt',
          body: 'Danger signs highlight urgent clinic referral steps and one-tap directions to nearby vets.',
        },
        {
          num: '08',
          title: '6 international languages',
          body: 'Use Zenvora in English, Urdu, Arabic, Spanish, French, or Hindi with full RTL support.',
        },
      ],
    },
    how: {
      kicker: 'How it works',
      heading: 'Vet advice in three simple steps',
      steps: [
        {
          num: '01',
          title: 'Add your animals',
          body: 'Sign in, choose a plan, and create a profile for each pet or farm animal in under a minute.',
        },
        {
          num: '02',
          title: 'Talk to a vet',
          body: 'Request a chat, call, video check, or farm visit. A licensed vet replies directly inside your account.',
        },
        {
          num: '03',
          title: 'Follow the care plan',
          body: 'Advice, medicines, and reminders stay saved to the profile. Serious cases are referred to a nearby clinic.',
        },
      ],
    },
    pricing: {
      kicker: 'Pricing',
      heading: 'Simple, transparent plans.',
      subtitle:
        'Prices adapt to your country so quality care stays affordable wherever you live. Cancel any time.',
      monthly: 'Monthly',
      yearly: 'Yearly',
      twoMonthsFree: '2 months free',
      countryLabel: 'Country and currency',
      trialNote: 'Instant access on activation · cancel any time',
      firstMonthFree: 'Cancel any time',
      mostPopular: 'Most popular',
      startFreeMonth: 'Choose plan',
      browseFreeNote:
        'Browsing is always free. Looking around, care tips, and basic info cost nothing. A subscription unlocks vet consultations by chat, call, or video.',
      plans: {
        basic: {
          name: 'Basic',
          audience: 'Everyday care for one pet',
          items: [
            'Health records & animal profile',
            'Smart vaccine & deworming reminders',
            'Vet-written care tips',
            'Daytime vet chat (9am–6pm)',
          ],
        },
        standard: {
          name: 'Standard',
          audience: 'A vet any time, day or night',
          items: [
            'Everything in Basic',
            '24/7 vet access by chat',
            '24/7 vet calls',
            'Photo & video symptom checks',
            'Medication tracker',
          ],
        },
        family: {
          name: 'Family Plus',
          audience: 'For homes with several pets',
          items: [
            'Everything in Standard',
            'Up to 6 pets on one plan',
            'Priority vet response',
            'Video consultations',
            'Shared family access',
          ],
        },
        farm: {
          name: 'For Farmers: Farm Plan',
          audience: 'Herd records, reminders, vet chat & call, plus free on-site visit bookings.',
          note: 'Visit and appointment bookings are FREE for farm owners. Farms also get a 75% discount.',
        },
      },
    },
    farmers: {
      kicker: 'For farmers',
      heading: 'Healthy herds, without the long trip to town',
      body: 'Your animals are your livelihood. The Farm Plan gives you a vet on your phone and free visit bookings at a farmer-friendly price.',
      bullets: [
        'Free on-site vet visit bookings for your farm',
        'Herd records for every cow, buffalo, goat, and sheep',
        'Vaccination, deworming, and breeding reminders',
        'Send a photo of a wound, udder, or dung for quick advice',
        'Seasonal guidance on heat stress, feed, and milk yield',
      ],
      badge: 'Farmer discount · 75% off',
      planTitle: 'Farm Plan',
      planNote:
        'Free on-site visits · pay monthly, or yearly to get 2 months free · cancel any time.',
      startCta: 'Get Farm Plan',
      askCta: 'Ask about farm visits',
      photoCaption: 'Made for livestock farmers across Pakistan and beyond.',
    },
    findVet: {
      kicker: 'Find a vet · Emergency',
      heading: 'Find a vet near me, fast',
      body: 'In an emergency, every minute counts. Search your city or use your current location to find veterinary hospitals and clinics.',
      emergencyBtn: 'Emergency: find a vet now',
      urgentWhatsapp: 'Urgent help on WhatsApp',
      redFlagsTitle: 'Go to a clinic immediately if you see:',
      redFlags: [
        'Not breathing or struggling to breathe',
        'Heavy bleeding or a deep wound',
        'Seizures, collapse, or cannot stand',
        'Suspected poisoning or severe bloat',
        'Difficult birth lasting over 30 minutes',
      ],
      cityPlaceholder: 'City or area, e.g. Lahore, Multan, Karachi',
      searchBtn: 'Search',
      emptyPrompt: 'Tap the emergency button or search your city to see nearby clinics.',
      resultsNote: 'Clinic links open directly in Google Maps for live directions.',
      openMaps: 'Open in Google Maps',
    },
    stories: {
      kicker: 'Success stories',
      heading: 'Owners who got help in time',
      disclaimer: 'Sample stories for illustration.',
      items: [
        {
          quote:
            'My buffalo stopped eating two days before Eid. I sent a video at night and the vet spotted bloat straight away. She told me exactly what to do until the local doctor arrived.',
          name: 'Rashid A.',
          role: 'Dairy farmer · 14 buffalo',
        },
        {
          quote:
            "Our cat Mithu had a swollen paw on a Sunday. A quick photo, a five-minute call, and we knew it wasn't urgent. The reminder for his antibiotics meant we never missed a dose.",
          name: 'Sana K.',
          role: 'Cat parent · Standard plan',
        },
        {
          quote:
            'Keeping vaccine records for 40 goats used to be a notebook that got wet every monsoon. Now every animal has a profile and I get reminders before deworming is due.',
          name: 'Imran S.',
          role: 'Goat farmer · Farm Plan',
        },
        {
          quote:
            'We have two dogs and a parrot. Family Plus gets us a reply in minutes, in Urdu for my mother and English for me. Worth every rupee.',
          name: 'Hamza & family',
          role: 'Family Plus member',
        },
      ],
    },
    faq: {
      kicker: 'FAQ',
      heading: 'Questions, answered',
      subtitle: 'Still unsure? Send us a message below or talk to our team on WhatsApp.',
      items: [
        {
          q: 'How do subscriptions and billing work?',
          a: 'Pick any plan and complete checkout monthly or yearly. You get instant access to licensed vet chat, photo reviews, video calls, and reminders, and can cancel any time.',
        },
        {
          q: 'Can I pay yearly?',
          a: 'Yes. Toggle Yearly in the Pricing section to pay for 10 months and receive 2 months free on any plan, including the Farm Plan.',
        },
        {
          q: 'Can a vet really help without seeing my animal in person?',
          a: 'Many everyday concerns — diet changes, mild ear or skin irritation, vaccine timing, milk-yield drops, and triage — can be safely guided remotely. Whenever an in-person exam is needed, vets refer you directly to a nearby clinic.',
        },
        {
          q: 'What does the Farm Plan include?',
          a: 'It includes herd health records for cows, buffalo, goats, and sheep, vaccination and deworming reminders, vet chat and calls, plus FREE on-site farm visit bookings at a 75% farmer discount.',
        },
        {
          q: 'Do I pay anything just to look around?',
          a: 'No. Browsing Zenvora, searching nearby vets, and reading care information are always free. Signing in lets you save animal profiles, and a subscription unlocks vet consultations.',
        },
        {
          q: 'Which countries and payment methods do you accept?',
          a: 'Zenvora supports localized pricing in PKR, USD, EUR, GBP, AED, SAR, and INR. International cards, Apple Pay, Google Pay, and PayPal are processed securely via Whop Checkout, with WhatsApp support for JazzCash & EasyPaisa in Pakistan.',
        },
        {
          q: 'Which animals do you cover?',
          a: 'We support dogs, cats, birds, cows, buffalo, goats, sheep, and other companion or farm animals.',
        },
        {
          q: 'Which languages are supported?',
          a: 'Switch anytime between English, Urdu (اردو), Arabic (العربية), Spanish (Español), French (Français), and Hindi (हिन्दी) with automatic RTL layout for Urdu and Arabic.',
        },
      ],
    },
    contact: {
      kicker: 'Contact',
      heading: 'Talk to the Zenvora team',
      body: 'Questions about plans, farm visits, or partnering as a vet? Leave your details and we will reply, usually the same day.',
      whatsappTitle: 'Chat on WhatsApp',
      whatsappSub: 'Fastest way to reach a person',
      appTitle: 'Open the member portal',
      appSub: 'Add your animals and start today',
      nameLabel: 'Name',
      emailLabel: 'Email',
      phoneLabel: 'Phone (optional)',
      roleLabel: 'I am a',
      messageLabel: 'How can we help?',
      privacyNote: 'We only use your details to reply to you.',
      sendBtn: 'Send message',
      sentTitle: 'Message received',
      sentBody: 'Thank you for reaching out. Our team has saved your inquiry and will reply soon.',
      roles: {
        pet_owner: 'Pet owner',
        farmer: 'Livestock farmer',
        vet: 'Veterinarian',
        other: 'Other',
      },
    },
    footer: {
      tagline: 'Happiness through Wellness',
      desc: 'Vet care for pets and farm animals, by chat, call, and video.',
      explore: 'Explore',
      getHelp: 'Get help',
      disclaimer:
        'Medical disclaimer: Remote advice from Zenvora vets cannot replace an in-person examination. Serious or emergency cases are referred to a veterinary clinic. If your animal is in danger, go to the nearest clinic immediately.',
      copyright: '© 2026 Zenvora. Happiness through Wellness.',
    },
  },
  ur: {
    nav: {
      features: 'خصوصیات',
      pricing: 'قیمتیں',
      farmers: 'کسان',
      findVet: 'ویٹ تلاش کریں',
      faq: 'سوالات',
      contact: 'رابطہ',
      getStarted: 'شروع کریں',
      openPortal: 'ممبر پورٹل',
      adminPortal: 'ایڈمن',
      signIn: 'لاگ ان',
    },
    hero: {
      ratingLine: 'لائسنس یافتہ ویٹ آن لائن · خوشحالی بہترین صحت سے',
      title: 'ہر پیارے جانور کے لیے ماہر ویٹ کی دیکھ بھال',
      subtitle:
        'چند منٹوں میں لائسنس یافتہ ڈاکٹر سے چیٹ، کال یا تصویر کے ذریعے مشورہ کریں۔ پالتو اور فارم جانوروں کا ہیلتھ ریکارڈ اور یاد دہانیاں اب آپ کے فون پر۔',
      primaryCta: 'شروع کریں',
      secondaryCta: 'واٹس ایپ پر بات کریں',
      hoursLabel: 'ڈاکٹروں کی دستیابی',
      hoursValue: '24/7 چیٹ، کال اور ویڈیو',
      langLabel: 'زبانیں',
      noteLine: '6 عالمی زبانیں · Whop انٹرنیشنل ادائیگی · جب چاہیں منسوخ کریں',
    },
    story: {
      kicker: 'زینوورا کیوں',
      heading: 'ویٹ تک پہنچنا پورے دن کا کام نہیں ہونا چاہیے',
      body: 'کسان ہوں یا پالتو جانوروں کے مالکان، بہتر دیکھ بھال بروقت اور قابلِ اعتماد مشورے سے شروع ہوتی ہے۔ زینوورا آپ کے فون پر ماہر ویٹ فراہم کرتا ہے۔',
      cta: 'ایپ کھولیں',
      stat1Val: '40k+',
      stat1Label: 'خوش مالکان',
      stat2Val: '20k+',
      stat2Label: 'مشورے مکمل',
      stat3Val: '< 5 منٹ',
      stat3Label: 'اوسط پہلا جواب',
      vetName: 'ڈاکٹر عائشہ · لائسنس یافتہ ویٹ',
      vetMeta: '3 منٹ میں جواب دیا',
      vetMessage:
        'برونو کے کان میں ہلکی سوزش ہے۔ دن میں دو بار نرمی سے صاف کریں، میں نے فالو اپ ریمائنڈر شامل کر دیا ہے۔',
      reminderTitle: 'ریبیز بوسٹر · برونو',
      reminderMeta: '3 دن میں واجب · ریمائنڈر سیٹ',
      whyHeading: 'خاندان اور کسان زینوورا کیوں منتخب کرتے ہیں',
      painPoints: [
        {
          title: 'قریبی کلینک بہت دور ہوتا ہے',
          body: 'بھینس کو ٹرک میں یا بیمار بلی کو رکشے میں لے کر جانا پورا دن ضائع کرتا ہے۔ زیادہ تر مسائل کا حل گھر بیٹھے مل سکتا ہے۔',
        },
        {
          title: 'چھوٹی علامات بڑے مسئلے بن جاتی ہیں',
          body: 'دودھ میں کمی، لنگڑاہٹ، یا کھانا چھوڑ دینا۔ وقت پر تصویر بھیج کر مشورہ لینا علاج سے زیادہ آسان اور سستا ہے۔',
        },
        {
          title: 'ویکسین کارڈ گم ہو جاتے ہیں',
          body: 'ہر جانور کا مکمل ریکارڈ آپ کے اکاؤنٹ میں محفوظ رہتا ہے تاکہ اگلا ڈاکٹر پوری ہسٹری دیکھ سکے۔',
        },
      ],
    },
    features: {
      kicker: 'خصوصیات',
      heading: 'آپ کے جانوروں کی ہر ضرورت، ایک ایپ میں',
      subtitle: 'ایک چھوٹی بلی سے لے کر بھینسوں کے پورے ریوڑ تک، ہر جانور کا ریکارڈ اور صحت منظم رکھیں۔',
      videoTitle: 'گھر کے صوفے سے ویڈیو مشورہ',
      videoCaption: 'نہ سفر، نہ انتظار — ڈاکٹر کو براہِ راست صورتحال دکھائیں۔',
      items: [
        { num: '01', title: 'جانوروں کے پروفائل', body: 'ہر کتے، بلی، گائے، بکری یا پرندے کا الگ پروفائل، عمر، نسل اور وزن سمیت۔' },
        { num: '02', title: 'ویٹ مشاورت', body: 'لائسنس یافتہ ڈاکٹر سے چیٹ، کال یا ویڈیو مشورہ اور علامات کی تفصیل۔' },
        { num: '03', title: 'صحت کی نگرانی', body: 'وزن، بھوک، دودھ کی پیداوار اور علامات کو روزانہ محفوظ کریں۔' },
        { num: '04', title: 'ادویات کا ٹریکر', body: 'کون سی دوا، کب اور کس نے دی — ہر خوراک کا واضح ریکارڈ۔' },
        { num: '05', title: 'سمارٹ یاد دہانیاں', body: 'ویکسین، ڈی ورمنگ، چیک اپ اور بریڈنگ کی تاریخیں وقت سے پہلے یاد دلائیں۔' },
        { num: '06', title: 'دیکھ بھال کے مشورے', body: 'خوراک، گرمی کے دباؤ، صفائی اور موسمی بیماریوں پر ماہر ڈاکٹروں کے مشورے۔' },
        { num: '07', title: 'ایمرجنسی الرٹ', body: 'خطرناک علامات پر فوری قریبی کلینک اور ایمرجنسی رہنمائی۔' },
        { num: '08', title: 'اردو اور انگریزی', body: 'اپنی پسندیدہ زبان میں ایپ استعمال کریں اور ڈاکٹر سے بات کریں۔' },
      ],
    },
    how: {
      kicker: 'طریقہ کار',
      heading: 'صرف تین آسان مراحل میں ویٹ کا مشورہ',
      steps: [
        { num: '01', title: 'اپنے جانور شامل کریں', body: 'لاگ ان کریں، اپنا پلان منتخب کریں اور ایک منٹ میں پروفائل بنائیں۔' },
        { num: '02', title: 'ڈاکٹر سے بات کریں', body: 'چیٹ، کال، ویڈیو یا فارم وزٹ کی درخواست بھیجیں، ڈاکٹر اکاؤنٹ میں جواب دے گا۔' },
        { num: '03', title: 'کیئر پلان پر عمل کریں', body: 'مشورے، دوائیاں اور ریمائنڈرز پروفائل میں محفوظ رہتے ہیں۔' },
      ],
    },
    pricing: {
      kicker: 'قیمتیں',
      heading: 'آسان اور شفاف پلانز۔',
      subtitle: 'آپ کے ملک کے مطابق مناسب قیمتیں تاکہ ہر کوئی معیاری علاج حاصل کر سکے۔',
      monthly: 'ماہانہ',
      yearly: 'سالانہ',
      twoMonthsFree: '2 ماہ مفت',
      countryLabel: 'ملک اور کرنسی',
      trialNote: 'فوری رسائی · جب چاہیں منسوخ کریں',
      firstMonthFree: 'جب چاہیں منسوخ کریں',
      mostPopular: 'سب سے مقبول',
      startFreeMonth: 'پلان منتخب کریں',
      browseFreeNote: 'معلومات دیکھنا ہمیشہ مفت ہے۔ سبسکرپشن صرف چیٹ، کال یا ویڈیو مشاورت کے لیے درکار ہے۔',
      plans: {
        basic: {
          name: 'بیسک',
          audience: 'ایک پالتو جانور کی روزمرہ دیکھ بھال',
          items: ['ہیلتھ ریکارڈ اور جانور کا پروفائل', 'ویکسین اور ڈی ورمنگ یاد دہانیاں', 'ویٹ کے لکھے مشورے', 'دن کے وقت چیٹ (صبح 9 تا شام 6)'],
        },
        standard: {
          name: 'اسٹینڈرڈ',
          audience: 'دن ہو یا رات، ہر وقت ویٹ دستیاب',
          items: ['بیسک پلان کی تمام سہولیات', '24/7 ویٹ چیٹ', '24/7 ویٹ کالز', 'تصویر و ویڈیو چیک اپ', 'ادویات کا ٹریکر'],
        },
        family: {
          name: 'فیملی پلس',
          audience: 'زیادہ پالتو جانوروں والے گھروں کے لیے',
          items: ['اسٹینڈرڈ کی تمام سہولیات', 'ایک پلان میں 6 جانور تک', 'ترجیحی جواب', 'ویڈیو مشاورت', 'خاندان کے لیے مشترکہ رسائی'],
        },
        farm: {
          name: 'کسانوں کے لیے: فارم پلان',
          audience: 'ریوڑ کا ریکارڈ، یاد دہانیاں، ویٹ چیٹ و کال اور مفت فارم وزٹ بکنگ۔',
          note: 'کسانوں کے لیے وزٹ بکنگ بالکل مفت ہے اور پلان پر 75% رعایت دی جاتی ہے۔',
        },
      },
    },
    farmers: {
      kicker: 'کسانوں کے لیے',
      heading: 'صحت مند مویشی، شہر کے لمبے سفر کے بغیر',
      body: 'آپ کے جانور آپ کا روزگار ہیں۔ فارم پلان آپ کو فون پر ڈاکٹر اور مفت وزٹ بکنگ دیتا ہے۔',
      bullets: [
        'فارم کے لیے مفت آن سائٹ ویٹ وزٹ بکنگ',
        'گائے، بھینس، بکری اور بھیڑ کا مکمل ریکارڈ',
        'ویکسین، ڈی ورمنگ اور بریڈنگ کی یاد دہانیاں',
        'زخم، تھن یا گوبر کی تصویر بھیج کر فوری مشورہ',
        'گرمی، چارے اور دودھ بڑھانے کے موسمی مشورے',
      ],
      badge: 'کسان رعایت · 75% آف',
      planTitle: 'فارم پلان',
      planNote: 'مفت آن سائٹ وزٹ · سالانہ پلان پر 2 ماہ مفت۔',
      startCta: 'فارم پلان لیں',
      askCta: 'فارم وزٹ کے بارے میں پوچھیں',
      photoCaption: 'پاکستان اور دیگر ممالک کے لائیو اسٹاک کسانوں کے لیے بنایا گیا۔',
    },
    findVet: {
      kicker: 'ویٹ تلاش کریں · ایمرجنسی',
      heading: 'اپنے قریب ویٹ کلینک فوری تلاش کریں',
      body: 'ایمرجنسی میں ہر منٹ قیمتی ہے۔ اپنا شہر تلاش کریں یا گوگل میپس پر قریبی ہسپتال دیکھیں۔',
      emergencyBtn: 'ایمرجنسی: فوری ویٹ تلاش کریں',
      urgentWhatsapp: 'واٹس ایپ پر فوری مدد',
      redFlagsTitle: 'یہ علامات دیکھیں تو فوراً کلینک جائیں:',
      redFlags: [
        'سانس نہ آنا یا سانس لینے میں شدید دشواری',
        'زیادہ خون بہنا یا گہرا زخم',
        'دورے پڑنا، بے ہوش ہونا یا کھڑا نہ ہو سکنا',
        'زہر خورانی یا شدید اپھارہ کا شبہ',
        '30 منٹ سے زیادہ مشکل پیدائش',
      ],
      cityPlaceholder: 'شہر یا علاقہ لکھیں، جیسے لاہور، ملتان، کراچی',
      searchBtn: 'تلاش کریں',
      emptyPrompt: 'قریبی کلینکس دیکھنے کے لیے اپنا شہر لکھیں یا ایمرجنسی بٹن دبائیں۔',
      resultsNote: 'راستے کے لیے لنکس براہِ راست گوگل میپس میں کھلیں گے۔',
      openMaps: 'گوگل میپس میں کھولیں',
    },
    stories: {
      kicker: 'کامیاب کہانیاں',
      heading: 'وہ مالکان جنہیں وقت پر مدد ملی',
      disclaimer: 'مثال کے لیے نمونہ کہانیاں۔',
      items: [
        { quote: 'عید سے دو دن پہلے میری بھینس نے کھانا چھوڑ دیا۔ رات کو ویڈیو بھیجی اور ڈاکٹر نے فوراً اپھارہ پہچان لیا۔', name: 'راشد اے۔', role: 'ڈیری کسان · 14 بھینسیں' },
        { quote: 'اتوار کے دن ہماری بلی مٹھو کا پنجہ سوج گیا۔ پانچ منٹ کی کال اور دوائیوں کی یاد دہانی سے سب آسان ہو گیا۔', name: 'ثناء کے۔', role: 'کیٹ پیرنٹ · اسٹینڈرڈ پلان' },
        { quote: '40 بکریوں کا رجسٹر ہر بارش میں بھیگ جاتا تھا۔ اب ہر جانور کا ریکارڈ فون میں محفوظ ہے۔', name: 'عمران ایس۔', role: 'بکری فارمر · فارم پلان' },
        { quote: 'والدہ کے لیے اردو میں اور میرے لیے انگریزی میں، چند منٹ میں جواب مل جاتا ہے۔', name: 'حمزہ اور فیملی', role: 'فیملی پلس ممبر' },
      ],
    },
    faq: {
      kicker: 'عام سوالات',
      heading: 'آپ کے سوالات کے جوابات',
      subtitle: 'مزید معلومات چاہیے؟ نیچے پیغام بھیجیں یا واٹس ایپ پر رابطہ کریں۔',
      items: [
        { q: 'سبسکرپشن کیسے کام کرتی ہے؟', a: 'اپنی ضرورت کے مطابق پلان منتخب کریں اور ادائیگی مکمل کریں۔ تمام ویٹ سروسز فوراً کھل جاتی ہیں اور آپ جب چاہیں منسوخ کر سکتے ہیں۔' },
        { q: 'کیا سالانہ ادائیگی ممکن ہے؟', a: 'جی ہاں، سالانہ پلان میں 10 مہینوں کی ادائیگی پر 2 ماہ مفت ملتے ہیں۔' },
        { q: 'کیا ڈاکٹر آن لائن واقعی مدد کر سکتے ہیں؟', a: 'خوراک، ہلکی علامات، ویکسین، اور دودھ کی پیداوار جیسے مسائل گھر بیٹھے حل ہو سکتے ہیں۔ سنگین معاملات میں قریبی کلینک بھیجا جاتا ہے۔' },
        { q: 'فارم پلان میں کیا شامل ہے؟', a: 'موسیوں کے مکمل ریکارڈ، ویکسین ریمائنڈرز، چیٹ/کال مشورہ اور مفت آن سائٹ وزٹ بکنگ۔' },
        { q: 'کیا صرف ویب سائٹ دیکھنے کے پیسے ہیں؟', a: 'نہیں، دیکھنا اور بنیادی معلومات پڑھنا ہمیشہ مفت ہے۔' },
        { q: 'کون سی ادائیگی کے طریقے شامل ہیں؟', a: 'عالمی ادائیگیوں (کارڈ، Apple Pay، Google Pay، PayPal) کے لیے Whop Checkout دستیاب ہے۔ پاکستان میں جاز کیش / ایزی پیسہ کے لیے واٹس ایپ پر رابطہ کریں۔' },
        { q: 'کون سے جانور شامل ہیں؟', a: 'کتے، بلیاں، پرندے، گائے، بھینسیں، بکریاں، بھیڑیں اور دیگر جانور۔' },
        { q: 'کون سی زبانیں دستیاب ہیں؟', a: 'آپ کسی بھی وقت انگریزی، اردو، عربی، ہسپانوی، فرانسیسی اور ہندی میں تبدیل کر سکتے ہیں۔' },
      ],
    },
    contact: {
      kicker: 'رابطہ',
      heading: 'زینوورا ٹیم سے بات کریں',
      body: 'پلانز، فارم وزٹ یا ڈاکٹر کی شمولیت کے بارے میں سوال ہے؟ تفصیلات بھیجیں، ہم جلد جواب دیں گے۔',
      whatsappTitle: 'واٹس ایپ پر چیٹ',
      whatsappSub: 'فوری رابطے کا بہترین طریقہ',
      appTitle: 'ممبر پورٹل کھولیں',
      appSub: 'اپنے جانور آج ہی شامل کریں',
      nameLabel: 'نام',
      emailLabel: 'ای میل',
      phoneLabel: 'فون (اختیاری)',
      roleLabel: 'میں ہوں',
      messageLabel: 'ہم آپ کی کیا مدد کر سکتے ہیں؟',
      privacyNote: 'آپ کی معلومات صرف جواب دینے کے لیے استعمال ہوں گی۔',
      sendBtn: 'پیغام بھیجیں',
      sentTitle: 'پیغام موصول ہو گیا',
      sentBody: 'رابطہ کرنے کا شکریہ۔ ہماری ٹیم آپ سے جلد رابطہ کرے گی۔',
      roles: { pet_owner: 'پالتو جانور کا مالک', farmer: 'کسان / فارمر', vet: 'ڈاکٹر (ویٹ)', other: 'دیگر' },
    },
    footer: {
      tagline: 'خوشحالی بہترین صحت سے',
      desc: 'پالتو اور فارم جانوروں کے لیے چیٹ، کال اور ویڈیو پر ماہر ویٹ کیئر۔',
      explore: 'تلاش کریں',
      getHelp: 'مدد حاصل کریں',
      disclaimer:
        'طبی وضاحت: آن لائن مشورہ ذاتی معائنے کا متبادل نہیں ہے۔ ایمرجنسی کی صورت میں فوراً قریبی ویٹرنری کلینک جائیں۔',
      copyright: '© 2026 Zenvora۔ جملہ حقوق محفوظ ہیں۔',
    },
  },
  ar: {
    nav: {
      features: 'المميزات',
      pricing: 'الأسعار',
      farmers: 'المزارعون',
      findVet: 'ابحث عن بيطري',
      faq: 'الأسئلة',
      contact: 'اتصل بنا',
      getStarted: 'ابدأ الآن',
      openPortal: 'بوابة الأعضاء',
      adminPortal: 'الإدارة',
      signIn: 'تسجيل الدخول',
    },
    hero: {
      ratingLine: 'أطباء بيطريون مرخصون أونلاين · السعادة عبر الصحة',
      title: 'رعاية بيطرية متخصصة لكل حيوان تحبه',
      subtitle:
        'تحدث أو اتصل أو أرسل صورة لطبيب بيطري مرخص خلال دقائق. احتفظ بسجل صحي لكل حيوان أليف أو ماشية مع تذكيرات ذكية بدون عناء السفر للعيادة.',
      primaryCta: 'ابدأ الآن',
      secondaryCta: 'تحدث عبر واتساب',
      hoursLabel: 'توافر الأطباء',
      hoursValue: '24/7 دردشة، اتصال وفيديو',
      langLabel: 'اللغة',
      noteLine: '6 لغات عالمية · دفع دولي عبر Whop · إلغاء في أي وقت',
    },
    story: {
      kicker: 'لماذا زينفورا',
      heading: 'الوصول إلى طبيب بيطري لا يجب أن يستغرق يوماً كاملاً',
      body: 'سواء كنت مزارعاً أو مالك حيوان أليف، تبدأ الرعاية الجيدة بنصيحة سريعة وموثوقة. زينفورا يضع الطبيب البيطري في هاتفك.',
      cta: 'افتح التطبيق',
      stat1Val: '40k+',
      stat1Label: 'ملاك سعداء',
      stat2Val: '20k+',
      stat2Label: 'استشارات',
      stat3Val: '< 5 دقائق',
      stat3Label: 'متوسط الرد الأول',
      vetName: 'د. عائشة · طبيبة بيطرية',
      vetMeta: 'ردت خلال 3 دقائق',
      vetMessage: 'أذن برونو تبدو ملتهبة قليلاً. نظفها بلطف مرتين يومياً، وقد أضفت تذكيراً للمتابعة في سجله.',
      reminderTitle: 'جرعة داء الكلب · برونو',
      reminderMeta: 'مستحقة خلال 3 أيام · تم ضبط التذكير',
      whyHeading: 'لماذا تختار العائلات والمزارع زينفورا',
      painPoints: [
        { title: 'أقرب عيادة تبعد ساعات', body: 'نقل الماشية أو القطط المريضة يكلف يوماً كاملاً. أغلب الحالات يمكن الإجابة عليها من المنزل.' },
        { title: 'العلامات الصغيرة تتحول لمشاكل كبيرة', body: 'انخفاض الحليب أو قلة الشهية. إرسال صورة مبكرة أوفر وأكثر أماناً من العلاج المتأخر.' },
        { title: 'ضياع بطاقات التطعيم', body: 'كل حيوان يحصل على سجل رقمي دائم للقاحات والأدوية جاهز في أي وقت.' },
      ],
    },
    features: {
      kicker: 'المميزات',
      heading: 'كل ما تحتاجه حيواناتك في تطبيق واحد',
      subtitle: 'من قطة صغيرة إلى قطيع كامل، زينفورا يحفظ السجلات والمواعيد بدقة.',
      videoTitle: 'استشارة فيديو من المنزل',
      videoCaption: 'بدون سفر أو انتظار — اعرض حالة حيوانك مباشرة على الطبيب.',
      items: [
        { num: '01', title: 'ملفات الحيوانات', body: 'ملف مخصص لكل حيوان بالعمر والسلالة والوزن والسجل الصحي.' },
        { num: '02', title: 'استشارة بيطرية', body: 'دردشة أو اتصال أو فيديو مع أطباء مرخصين وإرسال الصور.' },
        { num: '03', title: 'متابعة الصحة', body: 'تسجيل الوزن والشهية وإنتاج الحليب والأعراض اليومية.' },
        { num: '04', title: 'متابعة الأدوية', body: 'تنظيم كل جرعة وتاريخ إعطائها بدقة.' },
        { num: '05', title: 'تذكيرات ذكية', body: 'تنبيهات اللقاحات والتجريع والتزاوج قبل موعدها.' },
        { num: '06', title: 'نصائح الرعاية', body: 'إرشادات التغذية والحرارة والأمراض الموسمية.' },
        { num: '07', title: 'تنبيه الطوارئ', body: 'توجيه فوري لأقرب عيادة عند العلامات الخطرة.' },
        { num: '08', title: '6 لغات عالمية', body: 'دعم كامل للعربية والإنجليزية والأردية والإسبانية والفرنسية والهندية.' },
      ],
    },
    how: {
      kicker: 'كيف يعمل',
      heading: 'استشارة بيطرية في ثلاث خطوات بسيطة',
      steps: [
        { num: '01', title: 'أضف حيواناتك', body: 'سجل دخولك واختر خطتك وأنشئ ملف كل حيوان خلال دقيقة.' },
        { num: '02', title: 'تحدث مع طبيب', body: 'اطلب دردشة أو اتصالاً أو فيديو أو زيارة مزرعة وسيصلك الرد في حسابك.' },
        { num: '03', title: 'اتبع خطة الرعاية', body: 'الوصفة والأدوية والتذكيرات تبقى محفوظة في ملف الحيوان.' },
      ],
    },
    pricing: {
      kicker: 'الأسعار',
      heading: 'خطط بسيطة وواضحة.',
      subtitle: 'أسعار مناسبة لكل بلد مع دفع دولي آمن عبر Whop. يمكنك الإلغاء في أي وقت.',
      monthly: 'شهري',
      yearly: 'سنوي',
      twoMonthsFree: 'شهرين مجاناً',
      countryLabel: 'البلد والعملة',
      trialNote: 'تفعيل فوري · إلغاء في أي وقت',
      firstMonthFree: 'إلغاء في أي وقت',
      mostPopular: 'الأكثر شعبية',
      startFreeMonth: 'اختر الخطة',
      browseFreeNote: 'التصفح مجاني دائماً. الاشتراك يفتح الاستشارات البيطرية والوصفات الرقمية.',
      plans: {
        basic: { name: 'أساسي', audience: 'رعاية يومية لحيوان أليف واحد', items: ['سجلات صحية وملف الحيوان', 'تذكيرات اللقاحات والتجريع', 'نصائح بيطرية', 'دردشة نهارية (9ص–6م)'] },
        standard: { name: 'قياسي', audience: 'طبيب بيطري في أي وقت ليل نهار', items: ['كل مزايا الأساسي', 'دردشة بيطرية 24/7', 'مكالمات 24/7', 'فحص بالصور والفيديو', 'متابع الأدوية'] },
        family: { name: 'عائلي بلس', audience: 'للمنازل التي تضم عدة حيوانات', items: ['كل مزايا القياسي', 'حتى 6 حيوانات في خطة واحدة', 'أولوية في الرد', 'استشارات فيديو', 'وصول عائلي مشترك'] },
        farm: { name: 'للمزارعين: خطة المزرعة', audience: 'سجلات القطيع، التذكيرات، دردشة ومكالمة مع زيارات ميدانية مجانية.', note: 'حجز الزيارات مجاني للمزارعين مع خصم 75%.' },
      },
    },
    farmers: {
      kicker: 'للمزارعين',
      heading: 'قطيع صحي بدون رحلات طويلة للمدينة',
      body: 'حيواناتك هي مصدر رزقك. خطة المزرعة تمنحك طبيباً في هاتفك وحجز زيارات مجاني بسعر مدعوم.',
      bullets: ['حجز زيارات ميدانية مجانية للمزرعة', 'سجلات كاملة للأبقار والجاموس والماعز والأغنام', 'تذكيرات اللقاحات والتزاوج والتجريع', 'إرسال صورة الجرح أو الضرع للحصول على نصيحة سريعة', 'إرشادات موسمية للحرارة والتغذية وإنتاج الحليب'],
      badge: 'خصم المزارعين · 75%',
      planTitle: 'خطة المزرعة',
      planNote: 'زيارات مجانية · شهرين مجاناً عند الدفع السنوي.',
      startCta: 'اختر خطة المزرعة',
      askCta: 'اسأل عن زيارات المزرعة',
      photoCaption: 'مصمم لمربي الماشية حول العالم.',
    },
    findVet: {
      kicker: 'ابحث عن بيطري · طوارئ',
      heading: 'اعثر على أقرب عيادة بيطرية بسرعة',
      body: 'في الطوارئ كل دقيقة مهمة. ابحث عن مدينتك أو استخدم موقعك للوصول لأقرب مستشفى بيطري.',
      emergencyBtn: 'طوارئ: ابحث الآن',
      urgentWhatsapp: 'مساعدة عاجلة عبر واتساب',
      redFlagsTitle: 'توجه للعيادة فوراً إذا لاحظت:',
      redFlags: ['صعوبة شديدة في التنفس أو توقفه', 'نزيف حاد أو جرح عميق', 'تشنجات أو انهيار أو عجز عن الوقوف', 'اشتباه بتسمم أو انتفاخ شديد', 'ولادة متعسرة لأكثر من 30 دقيقة'],
      cityPlaceholder: 'المدينة أو المنطقة',
      searchBtn: 'بحث',
      emptyPrompt: 'اضغط زر الطوارئ أو ابحث عن مدينتك.',
      resultsNote: 'الروابط تفتح مباشرة في خرائط جوجل.',
      openMaps: 'فتح في خرائط جوجل',
    },
    stories: {
      kicker: 'قصص نجاح',
      heading: 'ملاك حصلوا على المساعدة في الوقت المناسب',
      disclaimer: 'قصص توضيحية.',
      items: [
        { quote: 'توقفت جاموستي عن الأكل فأرسلت فيديو ليلاً وتعرفت الطبيبة على الانتفاخ فوراً.', name: 'راشد أ.', role: 'مزارع ألبان · 14 جاموسة' },
        { quote: 'ساعدتنا مكالمة 5 دقائق مع تذكير المضاد الحيوي في العناية بقطتنا ميتو.', name: 'سناء ك.', role: 'مالكة قطة · خطة قياسية' },
        { quote: 'أصبحت سجلات 40 ماعز محفوظة رقمياً مع تذكيرات تلقائية قبل موعدها.', name: 'عمران س.', role: 'مربي ماعز · خطة المزرعة' },
        { quote: 'خدمة سريعة متعددة اللغات تناسب جميع أفراد العائلة.', name: 'حمزة وعائلته', role: 'خطة عائلي بلس' },
      ],
    },
    faq: {
      kicker: 'الأسئلة الشائعة',
      heading: 'إجابات على أسئلتك',
      subtitle: 'لا تزال متردداً؟ راسلنا أو تحدث معنا عبر واتساب.',
      items: [
        { q: 'كيف تعمل الاشتراكات؟', a: 'اختر الخطة المناسبة وأكمل الدفع للحصول على وصول فوري مع إمكانية الإلغاء في أي وقت.' },
        { q: 'هل يمكنني الدفع سنوياً؟', a: 'نعم، ادفع 10 أشهر واحصل على شهرين مجاناً.' },
        { q: 'كيف يتم الدفع الدولي؟', a: 'عبر Whop Checkout ببطاقات الائتمان وApple Pay وGoogle Pay وPayPal، بالإضافة لواتساب لدعم الدفع المحلي في باكستان.' },
        { q: 'ما هي اللغات المدعومة؟', a: 'الإنجليزية، الأردية، العربية، الإسبانية، الفرنسية، والهندية.' },
      ],
    },
    contact: {
      kicker: 'اتصل بنا',
      heading: 'تحدث مع فريق زينفورا',
      body: 'لديك سؤال عن الخطط أو زيارات المزارع أو الانضمام كطبيب بيطري؟ اترك رسالتك وسنرد قريباً.',
      whatsappTitle: 'دردشة عبر واتساب',
      whatsappSub: 'أسرع وسيلة للتواصل معنا',
      appTitle: 'افتح بوابة الأعضاء',
      appSub: 'أضف حيواناتك وابدأ اليوم',
      nameLabel: 'الاسم',
      emailLabel: 'البريد الإلكتروني',
      phoneLabel: 'الهاتف (اختياري)',
      roleLabel: 'أنا',
      messageLabel: 'كيف يمكننا مساعدتك؟',
      privacyNote: 'نستخدم بياناتك للرد عليك فقط.',
      sendBtn: 'إرسال الرسالة',
      sentTitle: 'تم استلام رسالتك',
      sentBody: 'شكراً لتواصلك، سيرد فريقنا قريباً.',
      roles: { pet_owner: 'مالك حيوان أليف', farmer: 'مزارع مواشي', vet: 'طبيب بيطري', other: 'أخرى' },
    },
    footer: {
      tagline: 'السعادة عبر الصحة',
      desc: 'رعاية بيطرية للحيوانات الأليفة والمواشي عبر الدردشة والاتصال والفيديو.',
      explore: 'استكشف',
      getHelp: 'المساعدة',
      disclaimer: 'تنبيه طبي: الاستشارة عن بُعد لا تغني عن الفحص الحضوري في الحالات الطارئة.',
      copyright: '© 2026 Zenvora. جميع الحقوق محفوظة.',
    },
  },
  es: {
    nav: {
      features: 'Funciones',
      pricing: 'Precios',
      farmers: 'Granjeros',
      findVet: 'Buscar vet',
      faq: 'FAQ',
      contact: 'Contacto',
      getStarted: 'Empezar',
      openPortal: 'Portal miembro',
      adminPortal: 'Admin',
      signIn: 'Iniciar sesión',
    },
    hero: {
      ratingLine: 'Veterinarios en línea · Felicidad a través del bienestar',
      title: 'Atención veterinaria experta para cada animal que amas',
      subtitle:
        'Chatea, llama o envía una foto a un veterinario titulado en minutos. Lleva el historial de salud y recordatorios de tus mascotas y animales de granja sin viajes largos.',
      primaryCta: 'Comenzar',
      secondaryCta: 'Chatear en WhatsApp',
      hoursLabel: 'Disponibilidad',
      hoursValue: '24/7 chat, llamada y video',
      langLabel: 'Idioma',
      noteLine: '6 idiomas · Pagos internacionales Whop · Cancela cuando quieras',
    },
    story: {
      kicker: 'Por qué Zenvora',
      heading: 'Conseguir veterinario no debería tomar todo el día',
      body: 'Para granjeros y familias con mascotas, el buen cuidado empieza con consejos rápidos y confiables directamente en tu teléfono.',
      cta: 'Abrir la app',
      stat1Val: '40k+',
      stat1Label: 'Dueños felices',
      stat2Val: '20k+',
      stat2Label: 'Consultas',
      stat3Val: '< 5 min',
      stat3Label: 'Primera respuesta',
      vetName: 'Dra. Ayesha · Veterinaria',
      vetMeta: 'respondió en 3 min',
      vetMessage: 'La oreja de Bruno se ve levemente irritada. Límpiala dos veces al día; añadí un recordatorio a su perfil.',
      reminderTitle: 'Refuerzo de rabia · Bruno',
      reminderMeta: 'Vence en 3 días · recordatorio activo',
      whyHeading: 'Por qué familias y granjas eligen Zenvora',
      painPoints: [
        { title: 'La clínica está lejos', body: 'Trasladar ganado o una mascota enferma cuesta horas. Muchas dudas se resuelven desde casa.' },
        { title: 'Pequeñas señales importan', body: 'Enviar una foto a tiempo es más seguro y económico que esperar a que empeore.' },
        { title: 'Las cartillas se pierden', body: 'Cada animal guarda su historial digital de vacunas y medicamentos para cualquier veterinario.' },
      ],
    },
    features: {
      kicker: 'Funciones',
      heading: 'Todo lo que tus animales necesitan en una sola app',
      subtitle: 'Desde un gatito hasta un rebaño completo, todo organizado y al día.',
      videoTitle: 'Videoconsulta desde casa',
      videoCaption: 'Sin traslados ni esperas — muestra lo que ves en tiempo real.',
      items: [
        { num: '01', title: 'Perfiles de animales', body: 'Un perfil por cada perro, gato, vaca, cabra o ave con su historial.' },
        { num: '02', title: 'Consulta veterinaria', body: 'Chat, llamada o video con veterinarios titulados y fotos de síntomas.' },
        { num: '03', title: 'Seguimiento de salud', body: 'Registra peso, apetito, producción de leche y síntomas.' },
        { num: '04', title: 'Control de medicación', body: 'Cada dosis registrada con fecha y responsable.' },
        { num: '05', title: 'Recordatorios inteligentes', body: 'Vacunas, desparasitación, chequeos y fechas de cría.' },
        { num: '06', title: 'Guías de cuidado', body: 'Consejos prácticos escritos por veterinarios.' },
        { num: '07', title: 'Alerta de emergencia', body: 'Guía rápida para acudir a la clínica más cercana.' },
        { num: '08', title: '6 idiomas globales', body: 'Disponible en inglés, urdu, árabe, español, francés e hindi.' },
      ],
    },
    how: {
      kicker: 'Cómo funciona',
      heading: 'Consejo veterinario en tres pasos',
      steps: [
        { num: '01', title: 'Añade tus animales', body: 'Inicia sesión, elige un plan y crea perfiles en un minuto.' },
        { num: '02', title: 'Habla con un vet', body: 'Pide chat, llamada, video o visita a granja y recibe respuesta en tu cuenta.' },
        { num: '03', title: 'Sigue el plan', body: 'Recetas y recordatorios quedan guardados para siempre.' },
      ],
    },
    pricing: {
      kicker: 'Precios',
      heading: 'Planes simples y claros.',
      subtitle: 'Precios adaptados a tu moneda con pago internacional seguro vía Whop.',
      monthly: 'Mensual',
      yearly: 'Anual',
      twoMonthsFree: '2 meses gratis',
      countryLabel: 'País y moneda',
      trialNote: 'Acceso inmediato · cancela cuando quieras',
      firstMonthFree: 'Cancela cuando quieras',
      mostPopular: 'Más popular',
      startFreeMonth: 'Elegir plan',
      browseFreeNote: 'Explorar es siempre gratis. La suscripción desbloquea consultas y recetas.',
      plans: {
        basic: { name: 'Básico', audience: 'Cuidado diario para una mascota', items: ['Historial y perfil', 'Recordatorios de vacunas', 'Consejos veterinarios', 'Chat diurno (9am–6pm)'] },
        standard: { name: 'Estándar', audience: 'Un veterinario a cualquier hora', items: ['Todo en Básico', 'Chat vet 24/7', 'Llamadas 24/7', 'Revisión por foto/video', 'Control de medicinas'] },
        family: { name: 'Familia Plus', audience: 'Para hogares con varias mascotas', items: ['Todo en Estándar', 'Hasta 6 mascotas', 'Respuesta prioritaria', 'Videoconsultas', 'Acceso familiar'] },
        farm: { name: 'Para Granjeros: Plan Granja', audience: 'Registros del rebaño, chat, llamada y visitas gratuitas.', note: 'Las visitas a granja son GRATIS con 75% de descuento.' },
      },
    },
    farmers: {
      kicker: 'Para granjeros',
      heading: 'Rebaños sanos sin viajar a la ciudad',
      body: 'Tus animales son tu sustento. El Plan Granja te da veterinario en el móvil y visitas gratuitas.',
      bullets: ['Visitas veterinarias gratuitas a tu granja', 'Registros para vacas, búfalos, cabras y ovejas', 'Recordatorios de vacunas, cría y desparasitación', 'Envía fotos para diagnóstico inicial rápido', 'Consejos estacionales de leche y alimentación'],
      badge: 'Descuento granjeros · 75%',
      planTitle: 'Plan Granja',
      planNote: 'Visitas gratis · 2 meses gratis con pago anual.',
      startCta: 'Elegir Plan Granja',
      askCta: 'Consultar visitas',
      photoCaption: 'Creado para ganaderos en todo el mundo.',
    },
    findVet: {
      kicker: 'Buscar vet · Emergencia',
      heading: 'Encuentra un veterinario cerca de ti',
      body: 'En una emergencia cada minuto cuenta. Busca tu ciudad o usa Google Maps.',
      emergencyBtn: 'Emergencia: buscar ahora',
      urgentWhatsapp: 'Ayuda urgente en WhatsApp',
      redFlagsTitle: 'Acude a una clínica de inmediato si ves:',
      redFlags: ['Dificultad para respirar', 'Sangrado fuerte o herida profunda', 'Convulsiones o no puede levantarse', 'Posible intoxicación o hinchazón severa', 'Parto difícil de más de 30 minutos'],
      cityPlaceholder: 'Ciudad o zona',
      searchBtn: 'Buscar',
      emptyPrompt: 'Pulsa emergencia o busca tu ciudad.',
      resultsNote: 'Los enlaces abren directamente Google Maps.',
      openMaps: 'Abrir en Google Maps',
    },
    stories: {
      kicker: 'Historias reales',
      heading: 'Familias que recibieron ayuda a tiempo',
      disclaimer: 'Historias ilustrativas.',
      items: [
        { quote: 'Envié un video de noche y la veterinaria detectó el problema de inmediato.', name: 'Rashid A.', role: 'Ganadero · 14 búfalos' },
        { quote: 'Con una foto y una llamada de 5 minutos cuidamos a nuestro gato sin estrés.', name: 'Sana K.', role: 'Plan Estándar' },
        { quote: 'Antes perdía mi cuaderno; ahora tengo el historial de 40 cabras en el móvil.', name: 'Imran S.', role: 'Plan Granja' },
        { quote: 'Nos responden rápido en nuestro idioma. Vale cada centavo.', name: 'Hamza y familia', role: 'Familia Plus' },
      ],
    },
    faq: {
      kicker: 'FAQ',
      heading: 'Preguntas frecuentes',
      subtitle: '¿Tienes dudas? Escríbenos o contáctanos en WhatsApp.',
      items: [
        { q: '¿Cómo funcionan las suscripciones?', a: 'Elige tu plan y activa el acceso inmediato con opción de cancelar en cualquier momento.' },
        { q: '¿Qué métodos de pago internacionales aceptan?', a: 'Tarjetas internacionales, Apple Pay, Google Pay y PayPal mediante Whop Checkout.' },
        { q: '¿En qué idiomas está disponible?', a: 'Inglés, urdu, árabe, español, francés e hindi.' },
      ],
    },
    contact: {
      kicker: 'Contacto',
      heading: 'Habla con el equipo de Zenvora',
      body: '¿Preguntas sobre planes, visitas a granjas o unirte como veterinario? Escríbenos.',
      whatsappTitle: 'Chatear en WhatsApp',
      whatsappSub: 'La forma más rápida de contactarnos',
      appTitle: 'Abrir portal miembro',
      appSub: 'Añade tus animales hoy',
      nameLabel: 'Nombre',
      emailLabel: 'Correo',
      phoneLabel: 'Teléfono (opcional)',
      roleLabel: 'Soy',
      messageLabel: '¿Cómo podemos ayudarte?',
      privacyNote: 'Solo usamos tus datos para responderte.',
      sendBtn: 'Enviar mensaje',
      sentTitle: 'Mensaje recibido',
      sentBody: 'Gracias por escribirnos. Te responderemos pronto.',
      roles: { pet_owner: 'Dueño de mascota', farmer: 'Granjero', vet: 'Veterinario', other: 'Otro' },
    },
    footer: {
      tagline: 'Felicidad a través del bienestar',
      desc: 'Atención veterinaria para mascotas y granjas por chat, llamada y video.',
      explore: 'Explorar',
      getHelp: 'Ayuda',
      disclaimer: 'Aviso médico: La orientación remota no sustituye una revisión presencial en emergencias.',
      copyright: '© 2026 Zenvora. Todos los derechos reservados.',
    },
  },
  fr: {
    nav: {
      features: 'Fonctions',
      pricing: 'Tarifs',
      farmers: 'Éleveurs',
      findVet: 'Trouver un véto',
      faq: 'FAQ',
      contact: 'Contact',
      getStarted: 'Commencer',
      openPortal: 'Espace membre',
      adminPortal: 'Admin',
      signIn: 'Connexion',
    },
    hero: {
      ratingLine: 'Vétérinaires en ligne · Le bonheur par la santé',
      title: 'Des soins vétérinaires experts pour chaque animal',
      subtitle:
        'Discutez, appelez ou envoyez une photo à un vétérinaire diplômé en quelques minutes. Gardez le carnet de santé et les rappels de vos animaux sans longs trajets.',
      primaryCta: 'Commencer',
      secondaryCta: 'Écrire sur WhatsApp',
      hoursLabel: 'Disponibilité',
      hoursValue: '24/7 chat, appel et vidéo',
      langLabel: 'Langue',
      noteLine: '6 langues · Paiement international Whop · Annulez à tout moment',
    },
    story: {
      kicker: 'Pourquoi Zenvora',
      heading: 'Consulter un vétérinaire ne devrait pas prendre une journée',
      body: 'Éleveurs ou familles, tout commence par un conseil fiable et rapide depuis votre téléphone.',
      cta: 'Ouvrir l’application',
      stat1Val: '40k+',
      stat1Label: 'Propriétaires ravis',
      stat2Val: '20k+',
      stat2Label: 'Consultations',
      stat3Val: '< 5 min',
      stat3Label: 'Réponse moyenne',
      vetName: 'Dr. Ayesha · Vétérinaire',
      vetMeta: 'répondu en 3 min',
      vetMessage: 'L’oreille de Bruno semble légèrement irritée. Nettoyez doucement deux fois par jour ; j’ai ajouté un rappel.',
      reminderTitle: 'Rappel rage · Bruno',
      reminderMeta: 'Dans 3 jours · rappel actif',
      whyHeading: 'Pourquoi les familles et éleveurs choisissent Zenvora',
      painPoints: [
        { title: 'La clinique est loin', body: 'Transporter un animal malade prend des heures. La plupart des questions se règlent à domicile.' },
        { title: 'Agir tôt coûte moins cher', body: 'Envoyer une photo dès les premiers signes évite les complications.' },
        { title: 'Carnets perdus', body: 'Chaque animal dispose d’un dossier numérique permanent accessible partout.' },
      ],
    },
    features: {
      kicker: 'Fonctions',
      heading: 'Tout pour vos animaux dans une seule app',
      subtitle: 'D’un simple chaton à tout un troupeau, tout est suivi et rappelé.',
      videoTitle: 'Téléconsultation depuis votre salon',
      videoCaption: 'Sans transport ni salle d’attente — montrez la situation en direct.',
      items: [
        { num: '01', title: 'Profils animaux', body: 'Un dossier complet par animal avec âge, race, poids et historique.' },
        { num: '02', title: 'Consultation véto', body: 'Chat, appel ou vidéo avec des vétérinaires agréés.' },
        { num: '03', title: 'Suivi santé', body: 'Poids, appétit, production laitière et symptômes.' },
        { num: '04', title: 'Suivi médicaments', body: 'Chaque dose planifiée et enregistrée.' },
        { num: '05', title: 'Rappels intelligents', body: 'Vaccins, vermifuges, contrôles et reproduction.' },
        { num: '06', title: 'Conseils d’experts', body: 'Nutrition, chaleur et prévention saisonnière.' },
        { num: '07', title: 'Alerte urgence', body: 'Orientation immédiate vers la clinique la plus proche.' },
        { num: '08', title: '6 langues', body: 'Anglais, ourdou, arabe, espagnol, français et hindi.' },
      ],
    },
    how: {
      kicker: 'Comment ça marche',
      heading: 'Un avis vétérinaire en trois étapes',
      steps: [
        { num: '01', title: 'Ajoutez vos animaux', body: 'Connectez-vous, choisissez une offre et créez vos profils.' },
        { num: '02', title: 'Parlez à un véto', body: 'Chat, appel, vidéo ou visite à la ferme directement depuis votre compte.' },
        { num: '03', title: 'Suivez le plan', body: 'Ordonnances et rappels restent enregistrés sur chaque profil.' },
      ],
    },
    pricing: {
      kicker: 'Tarifs',
      heading: 'Offres simples et transparentes.',
      subtitle: 'Tarifs adaptés à votre devise avec paiement international sécurisé via Whop.',
      monthly: 'Mensuel',
      yearly: 'Annuel',
      twoMonthsFree: '2 mois offerts',
      countryLabel: 'Pays et devise',
      trialNote: 'Accès immédiat · résiliable à tout moment',
      firstMonthFree: 'Résiliable à tout moment',
      mostPopular: 'La plus populaire',
      startFreeMonth: 'Choisir l’offre',
      browseFreeNote: 'La navigation est toujours gratuite. L’abonnement débloque les consultations.',
      plans: {
        basic: { name: 'Basique', audience: 'Soins quotidiens pour 1 animal', items: ['Carnet de santé', 'Rappels vaccins', 'Conseils vétérinaires', 'Chat journée (9h–18h)'] },
        standard: { name: 'Standard', audience: 'Un vétérinaire jour et nuit', items: ['Tout Basique', 'Chat véto 24/7', 'Appels 24/7', 'Photos & vidéos', 'Suivi médicaments'] },
        family: { name: 'Famille Plus', audience: 'Plusieurs animaux au foyer', items: ['Tout Standard', 'Jusqu’à 6 animaux', 'Réponse prioritaire', 'Consultations vidéo', 'Accès famille'] },
        farm: { name: 'Éleveurs : Offre Ferme', audience: 'Dossiers troupeau, rappels, chat, appel et visites gratuites.', note: 'Visites sur place GRATUITES et 75 % de remise éleveur.' },
      },
    },
    farmers: {
      kicker: 'Pour les éleveurs',
      heading: 'Des troupeaux sains sans déplacement inutile',
      body: 'Vos animaux sont votre avenir. L’offre Ferme inclut un suivi mobile et des visites gratuites.',
      bullets: ['Visites vétérinaires gratuites à la ferme', 'Suivi bovins, buffles, chèvres et moutons', 'Rappels vaccins, vermifuges et reproduction', 'Envoyez une photo pour un avis rapide', 'Conseils lait, alimentation et chaleur'],
      badge: 'Remise éleveur · -75 %',
      planTitle: 'Offre Ferme',
      planNote: 'Visites gratuites · 2 mois offerts à l’année.',
      startCta: 'Choisir l’offre Ferme',
      askCta: 'Demander une visite',
      photoCaption: 'Conçu pour les éleveurs du monde entier.',
    },
    findVet: {
      kicker: 'Trouver un véto · Urgence',
      heading: 'Trouver une clinique vétérinaire rapidement',
      body: 'En cas d’urgence, chaque minute compte. Cherchez votre ville ou ouvrez Google Maps.',
      emergencyBtn: 'Urgence : trouver un véto',
      urgentWhatsapp: 'Aide urgente WhatsApp',
      redFlagsTitle: 'Allez immédiatement en clinique en cas de :',
      redFlags: ['Difficulté respiratoire', 'Saignement abondant ou plaie profonde', 'Convulsions ou effondrement', 'Intoxication ou météorisation sévère', 'Mise bas difficile > 30 min'],
      cityPlaceholder: 'Ville ou quartier',
      searchBtn: 'Rechercher',
      emptyPrompt: 'Utilisez le bouton d’urgence ou recherchez votre ville.',
      resultsNote: 'Les liens ouvrent Google Maps.',
      openMaps: 'Ouvrir Google Maps',
    },
    stories: {
      kicker: 'Témoignages',
      heading: 'Des propriétaires aidés à temps',
      disclaimer: 'Exemples illustratifs.',
      items: [
        { quote: 'Une vidéo de nuit a permis de détecter le problème immédiatement.', name: 'Rashid A.', role: 'Éleveur laitier' },
        { quote: 'Rassurant d’avoir une réponse en 5 minutes un dimanche.', name: 'Sana K.', role: 'Offre Standard' },
        { quote: 'Le suivi de mes 40 chèvres est enfin propre et sauvegardé.', name: 'Imran S.', role: 'Offre Ferme' },
        { quote: 'Rapide, clair et multilingue pour toute la famille.', name: 'Hamza et famille', role: 'Famille Plus' },
      ],
    },
    faq: {
      kicker: 'FAQ',
      heading: 'Questions fréquentes',
      subtitle: 'Besoin d’aide ? Écrivez-nous ou passez sur WhatsApp.',
      items: [
        { q: 'Comment fonctionne l’abonnement ?', a: 'Choisissez votre offre pour un accès immédiat, résiliable à tout moment.' },
        { q: 'Quels paiements internationaux acceptez-vous ?', a: 'Cartes internationales, Apple Pay, Google Pay et PayPal via Whop Checkout.' },
        { q: 'Quelles langues sont disponibles ?', a: 'Anglais, ourdou, arabe, espagnol, français et hindi.' },
      ],
    },
    contact: {
      kicker: 'Contact',
      heading: 'Parlez à l’équipe Zenvora',
      body: 'Des questions sur nos offres, les visites ou devenir vétérinaire partenaire ? Écrivez-nous.',
      whatsappTitle: 'Écrire sur WhatsApp',
      whatsappSub: 'Réponse la plus rapide',
      appTitle: 'Ouvrir l’espace membre',
      appSub: 'Ajoutez vos animaux aujourd’hui',
      nameLabel: 'Nom',
      emailLabel: 'Email',
      phoneLabel: 'Téléphone (optionnel)',
      roleLabel: 'Je suis',
      messageLabel: 'Comment pouvons-nous aider ?',
      privacyNote: 'Vos coordonnées servent uniquement à vous répondre.',
      sendBtn: 'Envoyer',
      sentTitle: 'Message reçu',
      sentBody: 'Merci, notre équipe vous répondra rapidement.',
      roles: { pet_owner: 'Propriétaire', farmer: 'Éleveur', vet: 'Vétérinaire', other: 'Autre' },
    },
    footer: {
      tagline: 'Le bonheur par la santé',
      desc: 'Soins vétérinaires par chat, appel et vidéo pour animaux et troupeaux.',
      explore: 'Explorer',
      getHelp: 'Aide',
      disclaimer: 'Avertissement : le téléconseil ne remplace pas un examen en clinique en cas d’urgence.',
      copyright: '© 2026 Zenvora. Tous droits réservés.',
    },
  },
  hi: {
    nav: {
      features: 'विशेषताएँ',
      pricing: 'कीमतें',
      farmers: 'किसान',
      findVet: 'डॉक्टर खोजें',
      faq: 'सवाल',
      contact: 'संपर्क',
      getStarted: 'शुरू करें',
      openPortal: 'सदस्य पोर्टल',
      adminPortal: 'एडमिन',
      signIn: 'साइन इन',
    },
    hero: {
      ratingLine: 'लाइसेंस प्राप्त पशु चिकित्सक ऑनलाइन · स्वस्थ जीवन, खुशहाल परिवार',
      title: 'आपके हर प्रिय जानवर के लिए विशेषज्ञ पशु चिकित्सा',
      subtitle:
        'मिनटों में चैट, कॉल या फोटो द्वारा पशु चिकित्सक से सलाह लें। हर पालतू और फार्म जानवर का हेल्थ रिकॉर्ड व रिमाइंडर अपने फोन पर रखें।',
      primaryCta: 'शुरू करें',
      secondaryCta: 'WhatsApp पर बात करें',
      hoursLabel: 'उपलब्धता',
      hoursValue: '24/7 चैट, कॉल व वीडियो',
      langLabel: 'भाषा',
      noteLine: '6 भाषाएँ · Whop अंतरराष्ट्रीय भुगतान · कभी भी रद्द करें',
    },
    story: {
      kicker: 'ज़ेनवोरा क्यों',
      heading: 'डॉक्टर तक पहुँचना पूरे दिन का काम नहीं होना चाहिए',
      body: 'किसान हों या पालतू जानवरों के मालिक, सही देखभाल तुरंत व भरोसेमंद सलाह से शुरू होती है।',
      cta: 'ऐप खोलें',
      stat1Val: '40k+',
      stat1Label: 'खुश मालिक',
      stat2Val: '20k+',
      stat2Label: 'परामर्श',
      stat3Val: '< 5 मिनट',
      stat3Label: 'औसत जवाब समय',
      vetName: 'डॉ. आयशा · पशु चिकित्सक',
      vetMeta: '3 मिनट में जवाब दिया',
      vetMessage: 'ब्रूनो के कान में हल्की जलन है। दिन में दो बार साफ़ करें; मैंने रिमाइंडर जोड़ दिया है।',
      reminderTitle: 'रेबीज बूस्टर · ब्रूनो',
      reminderMeta: '3 दिन में देय · रिमाइंडर सेट',
      whyHeading: 'परिवार और किसान ज़ेनवोरा क्यों चुनते हैं',
      painPoints: [
        { title: 'क्लीनिक बहुत दूर है', body: 'बड़े जानवर को क्लीनिक ले जाना महंगा व कठिन है। कई सवाल घर बैठे हल होते हैं।' },
        { title: 'छोटे लक्षण बड़े बन सकते हैं', body: 'समय पर फोटो भेजकर सलाह लेना इलाज से सस्ता व सुरक्षित है।' },
        { title: 'वैक्सीन कार्ड खो जाते हैं', body: 'हर जानवर का स्थायी डिजिटल रिकॉर्ड हमेशा सुरक्षित रहता है।' },
      ],
    },
    features: {
      kicker: 'विशेषताएँ',
      heading: 'आपके जानवरों की हर ज़रूरत एक ऐप में',
      subtitle: 'एक बिल्ली से लेकर पूरे पशुधन तक, सब कुछ व्यवस्थित और समय पर।',
      videoTitle: 'घर बैठे वीडियो परामर्श',
      videoCaption: 'बिना यात्रा, बिना इंतज़ार — डॉक्टर को लाइव दिखाएँ।',
      items: [
        { num: '01', title: 'जानवरों के प्रोफाइल', body: 'हर जानवर की उम्र, नस्ल, वजन और मेडिकल हिस्ट्री।' },
        { num: '02', title: 'डॉक्टर परामर्श', body: 'चैट, कॉल या वीडियो पर तुरंत सलाह और फोटो साझा करना।' },
        { num: '03', title: 'स्वास्थ्य निगरानी', body: 'वजन, भूख, दूध उत्पादन और लक्षणों का रिकॉर्ड।' },
        { num: '04', title: 'दवा ट्रैकर', body: 'हर खुराक और समय का साफ़ रिकॉर्ड।' },
        { num: '05', title: 'स्मार्ट रिमाइंडर', body: 'टीकाकरण, डीवर्मिंग और ब्रीडिंग की समय पर सूचना।' },
        { num: '06', title: 'देखभाल सलाह', body: 'भोजन, गर्मी और मौसमी बीमारियों के टिप्स।' },
        { num: '07', title: 'इमरजेंसी अलर्ट', body: 'गंभीर लक्षणों पर नज़दीकी क्लीनिक का मार्गदर्शन।' },
        { num: '08', title: '6 अंतरराष्ट्रीय भाषाएँ', body: 'अंग्रेज़ी, उर्दू, अरबी, स्पैनिश, फ़्रेंच और हिन्दी।' },
      ],
    },
    how: {
      kicker: 'कैसे काम करता है',
      heading: 'तीन आसान चरणों में डॉक्टर की सलाह',
      steps: [
        { num: '01', title: 'जानवर जोड़ें', body: 'लॉगिन करें, प्लान चुनें और प्रोफाइल बनाएँ।' },
        { num: '02', title: 'डॉक्टर से बात करें', body: 'चैट, कॉल, वीडियो या फार्म विज़िट का अनुरोध भेजें।' },
        { num: '03', title: 'केयर प्लान अपनाएँ', body: 'सलाह, दवाइयाँ और रिमाइंडर प्रोफाइल में सेव रहते हैं।' },
      ],
    },
    pricing: {
      kicker: 'कीमतें',
      heading: 'सरल और स्पष्ट प्लान।',
      subtitle: 'Whop अंतरराष्ट्रीय भुगतान के साथ आपकी मुद्रा में किफ़ायती प्लान।',
      monthly: 'मासिक',
      yearly: 'वार्षिक',
      twoMonthsFree: '2 महीने मुफ़्त',
      countryLabel: 'देश और मुद्रा',
      trialNote: 'तुरंत एक्सेस · कभी भी रद्द करें',
      firstMonthFree: 'कभी भी रद्द करें',
      mostPopular: 'सबसे लोकप्रिय',
      startFreeMonth: 'प्लान चुनें',
      browseFreeNote: 'वेबसाइट देखना हमेशा मुफ़्त है। सब्सक्रिप्शन से डॉक्टर परामर्श खुलते हैं।',
      plans: {
        basic: { name: 'बेसिक', audience: 'एक पालतू जानवर की देखभाल', items: ['हेल्थ रिकॉर्ड और प्रोफाइल', 'वैक्सीन रिमाइंडर', 'डॉक्टर के टिप्स', 'दिन में चैट (9am–6pm)'] },
        standard: { name: 'स्टैंडर्ड', audience: 'दिन-रात कभी भी डॉक्टर', items: ['बेसिक की सभी सुविधाएँ', '24/7 चैट', '24/7 कॉल', 'फोटो और वीडियो जांच', 'दवा ट्रैकर'] },
        family: { name: 'फैमिली प्लस', audience: 'कई पालतू जानवरों वाले घर', items: ['स्टैंडर्ड की सभी सुविधाएँ', '6 जानवर तक', 'प्राथमिक जवाब', 'वीडियो परामर्श', 'फैमिली एक्सेस'] },
        farm: { name: 'किसानों के लिए: फार्म प्लान', audience: 'पशुधन रिकॉर्ड, रिमाइंडर, चैट, कॉल और मुफ़्त फार्म विज़िट।', note: 'फार्म विज़िट बुकिंग मुफ़्त और 75% किसान छूट।' },
      },
    },
    farmers: {
      kicker: 'किसानों के लिए',
      heading: 'स्वस्थ पशुधन, बिना लंबी यात्रा के',
      body: 'आपके जानवर आपकी आजीविका हैं। फार्म प्लान में मुफ़्त विज़िट बुकिंग शामिल है।',
      bullets: ['फार्म के लिए मुफ़्त ऑन-साइट विज़िट बुकिंग', 'गाय, भैंस, बकरी और भेड़ के रिकॉर्ड', 'वैक्सीन और डीवर्मिंग रिमाइंडर', 'फोटो भेजकर तुरंत प्राथमिक सलाह', 'दूध उत्पादन व मौसम की सलाह'],
      badge: 'किसान छूट · 75% ऑफ़',
      planTitle: 'फार्म प्लान',
      planNote: 'मुफ़्त विज़िट · वार्षिक पर 2 महीने मुफ़्त।',
      startCta: 'फार्म प्लान चुनें',
      askCta: 'फार्म विज़िट पूछें',
      photoCaption: 'दुनिया भर के पशुपालकों के लिए निर्मित।',
    },
    findVet: {
      kicker: 'डॉक्टर खोजें · इमरजेंसी',
      heading: 'नज़दीकी पशु अस्पताल तुरंत खोजें',
      body: 'आपात स्थिति में हर मिनट कीमती है। शहर खोजें या Google Maps खोलें।',
      emergencyBtn: 'इमरजेंसी: अभी खोजें',
      urgentWhatsapp: 'WhatsApp पर तुरंत मदद',
      redFlagsTitle: 'ये लक्षण दिखें तो तुरंत क्लीनिक जाएँ:',
      redFlags: ['साँस लेने में गंभीर दिक्कत', 'तेज़ खून बहना या गहरा घाव', 'दौरे पड़ना या खड़ा न हो पाना', 'ज़हर या गंभीर अफारा', '30 मिनट से अधिक कठिन प्रसव'],
      cityPlaceholder: 'शहर या क्षेत्र लिखें',
      searchBtn: 'खोजें',
      emptyPrompt: 'इमरजेंसी बटन दबाएँ या अपना शहर खोजें।',
      resultsNote: 'लिंक सीधे Google Maps में खुलेंगे।',
      openMaps: 'Google Maps में खोलें',
    },
    stories: {
      kicker: 'सफल कहानियाँ',
      heading: 'समय पर मदद पाने वाले परिवार',
      disclaimer: 'उदाहरण के लिए कहानियाँ।',
      items: [
        { quote: 'रात को वीडियो भेजने पर डॉक्टर ने तुरंत समस्या पहचान ली।', name: 'राशिद ए.', role: 'डेयरी किसान' },
        { quote: 'रविवार को 5 मिनट की कॉल ने हमारी चिंता दूर कर दी।', name: 'सना के.', role: 'स्टैंडर्ड प्लान' },
        { quote: '40 बकरियों का पूरा रिकॉर्ड अब फोन में सुरक्षित है।', name: 'इमरान एस.', role: 'फार्म प्लान' },
        { quote: 'तेज़, भरोसेमंद और हमारी भाषा में सेवा।', name: 'हमज़ा व परिवार', role: 'फैमिली प्लस' },
      ],
    },
    faq: {
      kicker: 'सामान्य सवाल',
      heading: 'आपके सवालों के जवाब',
      subtitle: 'अधिक जानकारी के लिए संदेश भेजें या WhatsApp करें।',
      items: [
        { q: 'सब्सक्रिप्शन कैसे काम करता है?', a: 'अपना प्लान चुनें और भुगतान पूरा करें। सभी सेवाएँ तुरंत खुल जाती हैं और कभी भी रद्द कर सकते हैं।' },
        { q: 'अंतरराष्ट्रीय भुगतान कैसे होता है?', a: 'Whop Checkout द्वारा कार्ड, Apple Pay, Google Pay और PayPal स्वीकार्य हैं।' },
        { q: 'कौन सी भाषाएँ उपलब्ध हैं?', a: 'अंग्रेज़ी, उर्दू, अरबी, स्पैनिश, फ़्रेंच और हिन्दी।' },
      ],
    },
    contact: {
      kicker: 'संपर्क',
      heading: 'ज़ेनवोरा टीम से बात करें',
      body: 'प्लान, फार्म विज़िट या डॉक्टर के रूप में जुड़ने के लिए हमें लिखें।',
      whatsappTitle: 'WhatsApp पर चैट करें',
      whatsappSub: 'सबसे तेज़ संपर्क माध्यम',
      appTitle: 'सदस्य पोर्टल खोलें',
      appSub: 'आज ही अपने जानवर जोड़ें',
      nameLabel: 'नाम',
      emailLabel: 'ईमेल',
      phoneLabel: 'फोन (वैकल्पिक)',
      roleLabel: 'मैं हूँ',
      messageLabel: 'हम कैसे मदद कर सकते हैं?',
      privacyNote: 'आपकी जानकारी केवल जवाब देने के लिए उपयोग होती है।',
      sendBtn: 'संदेश भेजें',
      sentTitle: 'संदेश प्राप्त हुआ',
      sentBody: 'धन्यवाद, हमारी टीम जल्द संपर्क करेगी।',
      roles: { pet_owner: 'पालतू मालिक', farmer: 'किसान', vet: 'पशु चिकित्सक', other: 'अन्य' },
    },
    footer: {
      tagline: 'स्वस्थ जीवन, खुशहाल परिवार',
      desc: 'चैट, कॉल और वीडियो के ज़रिये पालतू व फार्म जानवरों की देखभाल।',
      explore: 'खोजें',
      getHelp: 'सहायता',
      disclaimer: 'चिकित्सीय सूचना: ऑनलाइन परामर्श आपातकालीन क्लीनिक जांच का विकल्प नहीं है।',
      copyright: '© 2026 Zenvora। सर्वाधिकार सुरक्षित।',
    },
  },
};

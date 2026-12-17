/**
 * VogueBot Demographic & Context NLP Extractor (Server-side)
 * Automatically resolves user gender silhouette, age bracket, styling tone,
 * semantic Occasion Intent, Skin Undertone color harmonization,
 * Fashion Taste / Aesthetic discovery, and maintains Multi-Turn Conversational Session Memory.
 */

import { normalizeFashionQuery, isBabyGiftQuery, detectFashionAdvice } from './conversationalEngine.js';

export function extractOccasionIntent(query = '') {
  const normalized = normalizeFashionQuery(query || '');
  const text = normalized.toLowerCase();

  const rules = [
    {
      id: 'kids_party',
      label: "Kids' Birthday Party & Play Celebration",
      pattern: /\b(?:kid['s]?|child(?:ren)?['s]?|toddler['s]?|baby['s]?|boy['s]?|girl['s]?|son['s]?|daughter['s]?)\s+(?:birth\s*day|bday|party)|(?:birth\s*day|bday)\s+party|(?:party\s+(?:for|with|of)\s+(?:a\s+)?(?:kid|child|boy|girl|toddler|baby))|kid['s]?\s+birth\s*day\b/i,
      targetCategories: ['Kids / Boys Party Wear', 'Kids / Girls Party Wear', 'Kids / Toddler Wear', 'Casual Chic / Brunch'],
      targetTags: ['kids', 'birthday', 'party', 'playful', 'cotton', 'comfortable', 'sneakers']
    },
    {
      id: 'family_puja_housewarming',
      label: 'Family Puja, Housewarming & Traditional Ceremony',
      pattern: /\b(housewarming|griha\s*pravesh|grihapravesh|puja|pooja|havan|satyanarayan|temple|mandir|naming\s*ceremony|namkaran|mundan|family\s*puja|diwali\s*puja|satyanarayan\s*puja)\b/i,
      targetCategories: ['Festive & Wedding', 'Festive & Wedding Guest', 'Traditional Ceremonial'],
      targetTags: ['puja', 'housewarming', 'traditional', 'ethnic', 'silk', 'kurta', 'saree']
    },
    {
      id: 'baby_shower',
      label: 'Baby Shower & Daytime Celebration',
      pattern: /\b(baby\s*shower|maternity|godh\s*bharai|newborn\s*celebration)\b/i,
      targetCategories: ['Casual Chic / Brunch', 'Festive & Wedding Guest'],
      targetTags: ['baby shower', 'pastel', 'linen', 'floral', 'relaxed']
    },
    {
      id: 'wedding_reception',
      label: 'Wedding & Grand Reception',
      pattern: /\b(wedding\w*|marriage|shaadi|shadi|dulha|dulhan|bride\w*|groom|reception|nikah|anand\s*karaj|baraat|barat)\b/i,
      targetCategories: ['Festive & Wedding', 'Festive & Wedding Guest', 'Party / Evening Glamour'],
      targetTags: ['wedding', 'royal', 'ethnic', 'festive', 'lehenga', 'bandhgala', 'tuxedo', 'reception']
    },
    {
      id: 'graduation_convocation',
      label: 'Graduation, Convocation & Academic Milestones',
      pattern: /\b(graduation|convocation|degree\s*ceremony|commencement|felicitation|annual\s*day|school\s*function|prize\s*distribution)\b/i,
      targetCategories: ['Corporate Interview / Office', 'Modern Office / Corporate', 'Festive & Wedding Guest'],
      targetTags: ['graduation', 'convocation', 'formal', 'suit', 'blazer', 'academic']
    },
    {
      id: 'anniversary_milestone',
      label: 'Milestone Anniversary & Celebration',
      pattern: /\b(anniversary|wedding\s*anniversary|silver\s*jubilee|golden\s*jubilee|parents?\s*anniversary|25th\s*anniversary|50th\s*anniversary)\b/i,
      targetCategories: ['Festive & Wedding', 'Party / Evening Glamour', 'Smart Casual / Date Night'],
      targetTags: ['anniversary', 'celebration', 'elegant', 'silk', 'suit', 'saree']
    },
    {
      id: 'solemn_memorial',
      label: 'Solemn Memorial, Condolence & Prayer Gathering',
      pattern: /\b(funeral|condolence|memorial|cremation|shok\s*sabha|prayer\s*meet|antim\s*sanskar|mourning)\b/i,
      targetCategories: ['Solemn & Respectful', 'Casual Chic / Brunch'],
      targetTags: ['white', 'subtle', 'linen', 'cotton', 'respectful', 'minimal']
    },
    {
      id: 'interview_corporate',
      label: 'Corporate & Campus Placement Interview',
      pattern: /\b(interview\w*|interveiw|placement\w*|job\s*interview|campus\s*placement|board\s*meeting|presentation|corporate|workwear|formal|business)\b/i,
      targetCategories: ['Modern Office / Corporate', 'Corporate Interview / Office'],
      targetTags: ['corporate', 'office', 'interview', 'formal', 'blazer', 'suit']
    },
    {
      id: 'ethnic_festive',
      label: 'Cultural & Traditional Festive Event',
      // Handles cultural fests, ethnic days, traditional wear, couture/cuture typos, festivals, etc.
      pattern: /\b(cultur\w*|cuture|couture|tradition\w*|ethnic\w*|desi|fest|festiv\w*|function|diwali|eid|sangeet|mehendi|haldi|garba|navratri|kurta\w*|lehenga\w*|sherwani|bandhgala|nehru|anarkali|sari|saree|indowestern|indo-western)\b/i,
      targetCategories: ['Festive & Wedding', 'Festive & Wedding Guest'],
      targetTags: ['ethnic', 'festive', 'cultural', 'culture', 'couture', 'indowestern', 'traditional', 'wedding', 'nehru jacket']
    },
    {
      id: 'party_cocktail',
      label: 'Evening Party & Cocktail Glamour',
      pattern: /\b(cocktail|party|gala|prom|farewell|night\s*out|club\w*|glam\w*|black\s*tie|tuxedo|evening\s*gown|wrap\s*dress)\b/i,
      targetCategories: ['Party / Evening Glamour', 'Cocktail & Evening Gala'],
      targetTags: ['party', 'cocktail', 'glamour', 'velvet', 'tuxedo', 'evening']
    },
    {
      id: 'sports_outdoor_play',
      label: 'Outdoor Adventure, Sports Day & Theme Parks',
      pattern: /\b(sports\s*day|sports\s*meet|cricket|football|badminton|tennis|hiking|trek\w*|amusement\s*park|water\s*park|theme\s*park|zoo)\b/i,
      targetCategories: ['Athleisure / Activewear', 'Casual Chic / Brunch'],
      targetTags: ['active', 'outdoor', 'breathable', 'sneakers', 'comfortable']
    },
    {
      id: 'gym_athleisure',
      label: 'Gym & Athleisure Activewear',
      pattern: /\b(gym|workout|running|activewear|yoga|jogging|tracksuit|sporty)\b/i,
      targetCategories: ['Athleisure / Activewear', 'Streetwear / Grunge'],
      targetTags: ['gym', 'activewear', 'workout', 'sneakers']
    },
    {
      id: 'airport_travel',
      label: 'Airport & Travel Comfort',
      pattern: /\b(airport|flight|travel\s*outfit|road\s*trip)\b/i,
      targetCategories: ['Casual Chic / Brunch', 'Resort & Vacation'],
      targetTags: ['travel', 'airport', 'comfortable', 'knit']
    },
    {
      id: 'date_night',
      label: 'Smart Casual Date Night',
      pattern: /\b(date\s*night|dinner\s*date|first\s*date|romantic|dinner|drinks)\b/i,
      targetCategories: ['Smart Casual / Date Night'],
      targetTags: ['date night', 'smart casual', 'polo', 'chinos']
    },
    {
      id: 'brunch_vacation',
      label: 'Casual Chic & Brunch / Resort',
      pattern: /\b(brunch|cafe|coffee|picnic|sunday\s*out\w*|resort|vacation|holiday|beach|amalfi|breezy|linen)\b/i,
      targetCategories: ['Casual Chic / Brunch', 'Resort & Vacation'],
      targetTags: ['brunch', 'resort', 'vacation', 'linen', 'relaxed']
    },
    {
      id: 'streetwear_grunge',
      label: 'Urban Streetwear & Neo-Grunge',
      pattern: /\b(streetwear|street\s*wear|urban|oversized|baggy|grunge|y2k|cyber|sneakerhead|hoodie|parachute)\b/i,
      targetCategories: ['Streetwear / Grunge', 'Y2K / Futuristic'],
      targetTags: ['streetwear', 'oversized', 'urban', 'grunge', 'cyber']
    },
    {
      id: 'campus_casual',
      label: 'College & Campus Casual',
      pattern: /\b(college\s*casual|campus\s*casual|daily\s*college|regular\s*college|classes|lecture|library|daily\s*wear)\b/i,
      targetCategories: ['College / Campus Casual'],
      targetTags: ['college', 'campus', 'casual', 'denim', 'sneakers']
    }
  ];

  for (const rule of rules) {
    if (rule.pattern.test(text)) {
      return {
        detectedOccasion: rule.id,
        occasionLabel: rule.label,
        targetCategories: rule.targetCategories,
        targetTags: rule.targetTags,
        hasExplicitOccasion: true
      };
    }
  }

  // Fallback: if only "college" or "campus" is present WITHOUT any event modifier
  if (/\b(college|campus|university)\b/i.test(text)) {
    return {
      detectedOccasion: 'campus_casual',
      occasionLabel: 'College & Campus Casual',
      targetCategories: ['College / Campus Casual'],
      targetTags: ['college', 'campus', 'casual', 'denim'],
      hasExplicitOccasion: false
    };
  }

  return {
    detectedOccasion: null,
    occasionLabel: null,
    targetCategories: [],
    targetTags: [],
    hasExplicitOccasion: false
  };
}

export function extractSkinUndertone(query = '', preferences = {}) {
  const text = (query || '').toLowerCase();

  let detectedUndertone = null;
  let undertoneSource = null;

  if (/\b(warm\s*undertone|warm\s*tone|golden\s*undertone|yellow\s*undertone|peachy\s*undertone|olive\s*skin|warm\s*skin|greenish\s*veins)\b/i.test(text)) {
    detectedUndertone = 'warm';
    undertoneSource = 'query';
  } else if (/\b(cool\s*undertone|cool\s*tone|pink\s*undertone|blue\s*undertone|rosy\s*undertone|fair\s*cool|cool\s*skin|bluish\s*veins)\b/i.test(text)) {
    detectedUndertone = 'cool';
    undertoneSource = 'query';
  } else if (/\b(neutral\s*undertone|neutral\s*tone|balanced\s*undertone|neutral\s*skin)\b/i.test(text)) {
    detectedUndertone = 'neutral';
    undertoneSource = 'query';
  } else if (preferences.skinUndertone || preferences.undertone) {
    const prefU = (preferences.skinUndertone || preferences.undertone).toLowerCase();
    if (prefU.includes('warm')) {
      detectedUndertone = 'warm';
      undertoneSource = 'preference';
    } else if (prefU.includes('cool')) {
      detectedUndertone = 'cool';
      undertoneSource = 'preference';
    } else if (prefU.includes('neutral')) {
      detectedUndertone = 'neutral';
      undertoneSource = 'preference';
    }
  }

  const undertoneLabels = {
    'warm': 'Warm (looks best with gold & earthy tones)',
    'cool': 'Cool (looks best with silver & jewel tones)',
    'neutral': 'Neutral (looks best with soft & balanced tones)'
  };

  return {
    skinUndertone: detectedUndertone,
    skinUndertoneLabel: undertoneLabels[detectedUndertone] || null,
    undertoneSource
  };
}

export function extractFashionTaste(query = '') {
  const text = (query || '').toLowerCase();
  
  let detectedAesthetic = null;
  let aestheticLabel = null;

  if (/\b(old\s*money|quiet\s*luxury|classy|cashmere|subtle\s*luxury|polo\s*chic)\b/i.test(text)) {
    detectedAesthetic = 'old_money';
    aestheticLabel = 'Old Money & Quiet Luxury';
  } else if (/\b(minimalist|minimal|nordic|clean\s*lines|clean\s*aesthetic|capsule)\b/i.test(text)) {
    detectedAesthetic = 'minimalist';
    aestheticLabel = 'Modern Minimalist';
  } else if (/\b(streetwear|urban|oversized|baggy|y2k|cyber|grunge|sneakerhead)\b/i.test(text)) {
    detectedAesthetic = 'streetwear';
    aestheticLabel = 'Urban Streetwear & Neo-Grunge';
  } else if (/\b(dark\s*academia|academia|tweed|oxford|vintage|heritage|preppy)\b/i.test(text)) {
    detectedAesthetic = 'dark_academia';
    aestheticLabel = 'Dark Academia & Heritage';
  } else if (/\b(ethnic|traditional|desi|indowestern|indo-western|bandhgala|kurta|royal)\b/i.test(text)) {
    detectedAesthetic = 'royal_ethnic';
    aestheticLabel = 'Modern Royal Indo-Western';
  } else if (/\b(resort|vacation|linen|amalfi|breezy|summer\s*holiday)\b/i.test(text)) {
    detectedAesthetic = 'resort_linen';
    aestheticLabel = 'Amalfi Resort & Riviera Linen';
  }

  let detectedFit = null;
  if (/\b(oversized|baggy|relaxed\s*fit|loose|boxy)\b/i.test(text)) {
    detectedFit = 'Oversized & Relaxed';
  } else if (/\b(tailored|structured|fitted|sharp|clean\s*cut)\b/i.test(text)) {
    detectedFit = 'Tailored & Structured';
  } else if (/\b(defined\s*waist|cinched|hourglass|wrap)\b/i.test(text)) {
    detectedFit = 'Waist-Defining';
  } else if (/\b(flowy|draped|fluid|breezy)\b/i.test(text)) {
    detectedFit = 'Fluid & Draped';
  }

  let detectedColorMood = null;
  if (/\b(monochrome|black\s*and\s*white|all\s*black|charcoal|grey)\b/i.test(text)) {
    detectedColorMood = 'Monochromatic (Black, White, Charcoal)';
  } else if (/\b(earthy|warm\s*palette|amber|olive|camel|terracotta|mustard|gold)\b/i.test(text)) {
    detectedColorMood = 'Warm Earth Tones & Amber';
  } else if (/\b(jewel\s*tones?|sapphire|emerald|ruby|navy|cobalt|cool\s*palette)\b/i.test(text)) {
    detectedColorMood = 'Cool Jewel Tones & Sapphire';
  } else if (/\b(pastel|dusty\s*rose|sage|beige|cream|soft\s*neutral)\b/i.test(text)) {
    detectedColorMood = 'Soft Pastels & Muted Neutrals';
  }

  return {
    aesthetic: detectedAesthetic,
    aestheticLabel,
    fitPreference: detectedFit,
    colorMood: detectedColorMood
  };
}

/**
 * Detect whether the user's query is conversational (greeting, capability inquiry, open-ended crying for advice)
 * or a specific styling recommendation request.
 */
export function detectConversationalMode(query = '', userImage = null) {
  if (userImage) return 'recommendation';
  const rawText = (query || '').toLowerCase().trim();
  if (!rawText) return 'greeting';

  const text = normalizeFashionQuery(rawText);

  // 1. Explicit greetings
  if (/^(hi|hello|hey|heyy|heyyy|greetings|good\s*(morning|afternoon|evening)|hola|sup|yo|namaste|vanakkam)\b/i.test(text) && text.split(/\s+/).length <= 4) {
    return 'greeting';
  }

  // 2. Identity / Stylist capability questions
  if (/\b(who are you|what can you do|what are you|how do you work|introduce yourself|tell me about yourself)\b/i.test(text)) {
    return 'about_stylist';
  }

  // 3. Baby Clothing & Gifting Queries (Conversational advice, not an adult outfit card!)
  if (isBabyGiftQuery(text)) {
    return 'baby_gifting';
  }

  // 4. General Fashion Advice & Dilemmas (How to look taller, shoe matching, skin tone palette, etc.)
  const adviceType = detectFashionAdvice(text);
  if (adviceType) {
    return `fashion_advice_${adviceType}`;
  }

  // 5. Check for specific fashion criteria in query:
  const hasSpecificOccasion = /\b(birth\s*day|bday|kid['s]?\s*party|housewarming|griha\s*pravesh|grihapravesh|puja|pooja|havan|satyanarayan|temple|mandir|naming\s*ceremony|namkaran|mundan|graduation|convocation|degree\s*ceremony|commencement|annual\s*day|school\s*function|anniversary|silver\s*jubilee|golden\s*jubilee|funeral|condolence|memorial|prayer\s*meet|cultur\w*|cuture|couture|tradition\w*|ethnic\w*|desi|fest|festiv\w*|diwali|eid|wedding|marriage|shaadi|bride\w*|groom|reception|baby\s*shower|maternity|sangeet|mehendi|haldi|garba|navratri|kurta|lehenga|bandhgala|nehru|interview\w*|interveiw|placement\w*|job\s*interview|board\s*meeting|presentation|corporate|workwear|formal|business|cocktail|party|gala|prom|farewell|night\s*out|club\w*|glam\w*|black\s*tie|tuxedo|wrap\s*dress|date\s*night|dinner\s*date|romantic|brunch|cafe|resort|vacation|holiday|beach|amalfi|breezy|linen|streetwear|urban|oversized|baggy|grunge|y2k|cyber|sneakerhead|hoodie|parachute|college\s*casual|campus\s*casual|daily\s*college|regular\s*college|classes|lecture|library|daily\s*wear|suit|blazer|tweed|oxford|academia|gym|workout|running|activewear|airport|travel|sports\s*day|trek\w*)\b/i.test(text);

  const hasSpecificSilhouette = /\b(hourglass|pear|inverted\s*triangle|broad\s*shoulders|athletic\s*shoulders|petite|tall|slender|rectangle|plus\s*size|curvy|v-taper|defined\s*waist)\b/i.test(text);

  const hasSpecificUndertone = /\b(warm\s*undertone|cool\s*undertone|neutral\s*undertone|golden\s*undertone|yellow\s*undertone|pink\s*undertone|blue\s*undertone|jewel\s*tones?|earthy\s*tones?)\b/i.test(text);

  const hasSpecificBudget = /\b(budget|affordable|cheap|low\s*cost|student\s*budget|pocket\s*friendly|luxury|designer|high\s*end|haute\s*couture|under\s*\d+|over\s*\d+|around\s*\d+)\b/i.test(text);

  const hasSpecificDemographic = /\b(for\s*men|for\s*women|men's|women's|for\s*male|for\s*female|guy|girl|gentleman|lady|boy|boy's|son|daughter|kid|kids|child|children|toddler|baby|infant|dad|father|mom|mother|husband|wife|brother|sister|uncle|aunt|grandpa|grandma|grandfather|grandmother|nanaji|dadaji|naniji|dadiji)\b/i.test(text);

  const hasSpecificAesthetic = /\b(old\s*money|quiet\s*luxury|minimalist|dark\s*academia|streetwear|neo-grunge|y2k|classic|preppy|avant-garde|boho|bohemian)\b/i.test(text);

  // If ANY specific criteria are present, this is a styling recommendation request!
  if (hasSpecificOccasion || hasSpecificSilhouette || hasSpecificUndertone || hasSpecificBudget || hasSpecificDemographic || hasSpecificAesthetic) {
    return 'recommendation';
  }

  // 6. Open-ended / vague advice cry for help
  if (/\b(help me|what should i wear|suggest|recommend|confused|what to wear|dress me|style me|look good|improve my style|choose an outfit|need an outfit|any suggestions|guide me|find me something|what looks good)\b/i.test(text)) {
    return 'vague_discovery';
  }

  // If query is very short or generic (e.g. 'outfit', 'clothes', 'fashion')
  if (text.length <= 15 && /\b(outfit|clothes|fashion|style|styling|wear)\b/i.test(text)) {
    return 'vague_discovery';
  }

  return 'recommendation';
}

export function extractDemographics(query = '', preferences = {}) {
  const text = (query || '').toLowerCase();
  
  // 1. Kinship, Beneficiary & Demographic Persona Recognition
  // A. Infants & Toddlers (0-3 yrs)
  const isInfantBaby = /\b(baby|infant|newborn|onesie|swaddle|crib|0-6m|6-12m|baby\s*boy|baby\s*girl)\b/i.test(text);
  const isToddler = /\b(toddler|toddlers|1\s*year\s*old|2\s*year\s*old|3\s*year\s*old|preschool\w*|daycare|playgroup)\b/i.test(text);

  // B. Children / Kids (4-12 yrs)
  const isKidBoy = /\b(little\s*boy|my\s*boy|kid\s*boy|toddler\s*boy|baby\s*boy|dress\s*my\s*boy|schoolboy|young\s*boy)\b/i.test(text) ||
                   (/\b(boy|son|nephew|bhatija|bhanja)\b/i.test(text) && /\b(kid|child|children|toddler|baby|little|birth\s*day|bday|party|dress\s*my|school|cute)\b/i.test(text));

  const isKidGirl = /\b(little\s*girl|my\s*girl|kid\s*girl|toddler\s*girl|baby\s*girl|dress\s*my\s*girl|schoolgirl|young\s*girl)\b/i.test(text) ||
                    (/\b(girl|daughter|niece|bhatiji|bhanji)\b/i.test(text) && /\b(kid|child|children|toddler|baby|little|birth\s*day|bday|party|dress\s*my|school|cute)\b/i.test(text));

  const isGeneralKid = isInfantBaby || isToddler || /\b(kid|kids|child|children|kindergarten|elementary|primary\s*school)\b/i.test(text);

  // C. Teenagers (13-19 yrs)
  const isTeenMale = /\b(teenage\s*boy|teen\s*boy|high\s*school\s*boy)\b/i.test(text);
  const isTeenFemale = /\b(teenage\s*girl|teen\s*girl|high\s*school\s*girl)\b/i.test(text);
  const isGeneralTeen = isTeenMale || isTeenFemale || /\b(teen|teens|teenager|teenagers|high\s*school|matric|adolescent)\b/i.test(text);

  // D. Seniors & Grandparents (60+ yrs)
  const isSeniorMale = /\b(grandpa|grandfather|granddad|dada|dadaji|nana|nanaji|dadu|thatha|senior\s*man|elderly\s*man|old\s*man)\b/i.test(text);
  const isSeniorFemale = /\b(grandma|grandmother|granny|dadi|dadiji|nani|naniji|dadi\s*ma|nani\s*ma|paati|senior\s*woman|elderly\s*woman|old\s*woman)\b/i.test(text);
  const isGeneralSenior = isSeniorMale || isSeniorFemale || /\b(senior|seniors|elderly|grandparent|grandparents|retiree|pensioner|60s|70s|80s|sixties|seventies)\b/i.test(text);

  // E. Mature Adults / Parents (40-59 yrs)
  const isMatureMale = /\b(dad|father|papa|daddy|father-in-law|uncle|chacha|chachaji|mama|mamaji|fufa|fufaji|mature\s*man|middle\s*aged\s*man)\b/i.test(text);
  const isMatureFemale = /\b(mom|mother|mummy|mother-in-law|aunt|aunty|chachi|mami|bua|mausi|mature\s*woman|middle\s*aged\s*woman)\b/i.test(text);
  const isGeneralMature = isMatureMale || isMatureFemale || /\b(mature|middle\s*aged|mid\s*career|executive|40s|50s|forties|fifties)\b/i.test(text);

  // F. Adult Peers & Partners
  const isAdultMale = /\b(husband|hubby|boyfriend|fiance|brother|bhai|groom|male|man|men|boy|guy|gentleman|dude|masc|masculine)\b/i.test(text);
  const isAdultFemale = /\b(wife|wifey|girlfriend|fiancee|sister|behen|didi|bride|female|woman|women|girl|lady|gal|femme|feminine)\b/i.test(text);

  const fluidPatterns = [
    /\b(unisex|fluid|gender-neutral|androgynous|non-binary)\b/i
  ];

  let detectedGender = null;
  let genderSource = null;

  if (isKidBoy) {
    detectedGender = 'boy';
    genderSource = 'query';
  } else if (isKidGirl) {
    detectedGender = 'girl';
    genderSource = 'query';
  } else if (isMatureMale || isSeniorMale || isTeenMale) {
    detectedGender = 'men';
    genderSource = 'query';
  } else if (isMatureFemale || isSeniorFemale || isTeenFemale) {
    detectedGender = 'women';
    genderSource = 'query';
  } else if (isAdultMale) {
    detectedGender = 'men';
    genderSource = 'query';
  } else if (isAdultFemale) {
    detectedGender = 'women';
    genderSource = 'query';
  } else if (fluidPatterns.some(p => p.test(text))) {
    detectedGender = 'unisex';
    genderSource = 'query';
  } else if (preferences.gender) {
    const prefG = preferences.gender.toLowerCase();
    if (prefG.includes('women') || prefG.includes('fem') || prefG.includes('lady')) {
      detectedGender = 'women';
      genderSource = 'preference';
    } else if (prefG.includes('men') || prefG.includes('masc')) {
      detectedGender = 'men';
      genderSource = 'preference';
    } else {
      detectedGender = 'unisex';
      genderSource = 'preference';
    }
  } else {
    detectedGender = 'unisex';
    genderSource = 'default';
  }

  // 2. Age & Age Bracket Extraction
  let detectedAgeNumber = null;
  let detectedAgeBracket = null;
  let ageSource = null;

  const ageNumMatch = text.match(/\b(\d{1,2})\s*(?:year[s]?(?:\s*old)?|yo|yr[s]?)\b/i) ||
                      text.match(/\b(?:age|aged)\s*(\d{1,2})\b/i) ||
                      text.match(/\b(\d{1,2})\s*[mf]\b/i);

  if (ageNumMatch) {
    const ageNum = parseInt(ageNumMatch[1], 10);
    if (ageNum >= 0 && ageNum <= 100) {
      detectedAgeNumber = ageNum;
      ageSource = 'query';
      if (ageNum < 13) detectedAgeBracket = 'kids';
      else if (ageNum < 20) detectedAgeBracket = 'teens';
      else if (ageNum <= 29) detectedAgeBracket = '20s';
      else if (ageNum <= 39) detectedAgeBracket = '30s';
      else if (ageNum <= 59) detectedAgeBracket = '40s-50s';
      else detectedAgeBracket = '60s+';
    }
  }

  if (!detectedAgeBracket) {
    if (isSeniorMale || isSeniorFemale || isGeneralSenior) {
      detectedAgeBracket = '60s+';
      ageSource = 'query';
    } else if (isMatureMale || isMatureFemale || isGeneralMature) {
      detectedAgeBracket = '40s-50s';
      ageSource = 'query';
    } else if (isGeneralTeen || isTeenMale || isTeenFemale) {
      detectedAgeBracket = 'teens';
      ageSource = 'query';
    } else if (isKidBoy || isKidGirl || isGeneralKid) {
      detectedAgeBracket = 'kids';
      ageSource = 'query';
    } else if (/\b(thirties|30s|young\s*professional|husband|wife)\b/i.test(text)) {
      detectedAgeBracket = '30s';
      ageSource = 'query';
    } else if (/\b(college|university|twenties|20s|young\s*adult|campus|intern)\b/i.test(text)) {
      detectedAgeBracket = '20s';
      ageSource = 'query';
    } else if (preferences.ageBracket) {
      const prefA = preferences.ageBracket.toLowerCase();
      if (prefA.includes('kid') || prefA.includes('child')) detectedAgeBracket = 'kids';
      else if (prefA.includes('teen') || prefA.includes('15')) detectedAgeBracket = 'teens';
      else if (prefA.includes('20') || prefA.includes('college')) detectedAgeBracket = '20s';
      else if (prefA.includes('30') || prefA.includes('professional')) detectedAgeBracket = '30s';
      else if (prefA.includes('40') || prefA.includes('50') || prefA.includes('mature')) detectedAgeBracket = '40s-50s';
      else if (prefA.includes('60') || prefA.includes('classic') || prefA.includes('senior')) detectedAgeBracket = '60s+';
      else detectedAgeBracket = '20s';
      ageSource = 'preference';
    } else {
      detectedAgeBracket = '20s';
      ageSource = 'default';
    }
  }

  // 3. Budget Intelligence Extraction
  let detectedBudget = null;
  let budgetSource = null;

  if (/\b(budget|affordable|cheap|inexpensive|low\s*cost|student\s*budget|pocket\s*friendly|under\s*(?:rs\.?|inr|₹)?\s*(?:1000|1500|2000|2500))\b/i.test(text)) {
    detectedBudget = 'budget_friendly';
    budgetSource = 'query';
  } else if (/\b(luxury|expensive|designer|high\s*end|haute\s*couture|extravagant|premium|over\s*(?:rs\.?|inr|₹)?\s*6000)\b/i.test(text)) {
    detectedBudget = 'luxury';
    budgetSource = 'query';
  } else if (/\b(mid\s*range|moderate|standard|reasonable|around\s*(?:rs\.?|inr|₹)?\s*(?:3000|4000|5000))\b/i.test(text)) {
    detectedBudget = 'mid_range';
    budgetSource = 'query';
  } else if (preferences.budget_tier || preferences.budget) {
    detectedBudget = preferences.budget_tier || preferences.budget;
    budgetSource = 'preference';
  } else {
    detectedBudget = 'all';
    budgetSource = 'default';
  }

  // 4. Body Type Intelligence Extraction
  // Note: evaluate Inverted Triangle first so substring "triangle" is not captured as Pear
  let detectedBodyType = null;
  let bodyTypeSource = null;

  if (/\b(inverted\s*triangle|broad\s*shoulders|athletic\s*shoulders|v-taper)\b/i.test(text)) {
    detectedBodyType = 'Inverted Triangle';
    bodyTypeSource = 'query';
  } else if (/\b(hourglass|defined\s*waist|curvy\s*figure)\b/i.test(text)) {
    detectedBodyType = 'Hourglass';
    bodyTypeSource = 'query';
  } else if (/\b(pear|triangle|wide\s*hips|narrow\s*shoulders)\b/i.test(text)) {
    detectedBodyType = 'Pear';
    bodyTypeSource = 'query';
  } else if (/\b(petite|short|shorter|5\s*feet|5'2|5'1|5'0|small\s*frame)\b/i.test(text)) {
    detectedBodyType = 'Petite';
    bodyTypeSource = 'query';
  } else if (/\b(rectangle|slender|skinny|lean|tall\s*and\s*thin|athletic\s*slender)\b/i.test(text)) {
    detectedBodyType = 'Rectangle';
    bodyTypeSource = 'query';
  } else if (/\b(plus\s*size|curvy|plus-size|full\s*figure|chubby|heavy\s*build|apple\s*shape)\b/i.test(text)) {
    detectedBodyType = 'Plus-Size';
    bodyTypeSource = 'query';
  } else if (preferences.bodyType || preferences.body_type) {
    detectedBodyType = preferences.bodyType || preferences.body_type;
    bodyTypeSource = 'preference';
  }

  // 5. Occasion Extraction
  const occasionIntent = extractOccasionIntent(query);

  // 6. Skin Undertone Extraction
  const undertoneResult = extractSkinUndertone(query, preferences);

  // 7. Fashion Taste & Aesthetic Extraction
  const fashionTaste = extractFashionTaste(query);

  const budgetLabels = {
    'all': 'Any Budget',
    'budget_friendly': 'Budget Pick (< ₹2,500)',
    'mid_range': 'Mid-Range (₹2,500 – ₹5,999)',
    'luxury': 'Premium (₹6,000+)'
  };

  const genderLabel = detectedGender === 'men' 
    ? "Men" 
    : detectedGender === 'women' 
      ? "Women" 
      : detectedGender === 'boy'
        ? "Boys (Kids)"
        : detectedGender === 'girl'
          ? "Girls (Kids)"
          : "Everyone / All";

  const ageBracketLabels = {
    'kids': 'Kids & Toddlers (0–12 yrs)',
    'teens': 'Teens (13–19)',
    '20s': 'College & 20s (20–29)',
    '30s': '30s Young Professional (30–39)',
    '40s-50s': '40s–50s Mature / Parents (40–59)',
    '60s+': '60s+ Seniors / Grandparents (60+)'
  };

  return {
    gender: detectedGender,
    genderLabel,
    genderSource,
    ageBracket: detectedAgeBracket,
    ageBracketLabel: ageBracketLabels[detectedAgeBracket] || '20s Young Adult / College',
    ageNumber: detectedAgeNumber,
    ageSource,
    budget: detectedBudget,
    budgetLabel: budgetLabels[detectedBudget] || 'Any Budget',
    budgetSource,
    bodyType: detectedBodyType,
    bodyTypeSource,
    skinUndertone: undertoneResult.skinUndertone,
    skinUndertoneLabel: undertoneResult.skinUndertoneLabel,
    undertoneSource: undertoneResult.undertoneSource,
    occasion: occasionIntent,
    taste: fashionTaste
  };
}

/**
 * Merge Multi-Turn Conversational Session Context
 * Retains accumulated constraints (occasion, body type, budget, undertone, age, gender, taste)
 * across user follow-up queries while allowing explicit new user criteria to override.
 */
export function mergeSessionContext(previousContext = {}, newExtraction = {}) {
  const merged = { ...previousContext };

  // 1. Gender: query overrides; otherwise retain previous
  if (newExtraction.genderSource === 'query') {
    merged.gender = newExtraction.gender;
    merged.genderLabel = newExtraction.genderLabel;
    merged.genderSource = 'query';
  } else if (!merged.gender && newExtraction.gender) {
    merged.gender = newExtraction.gender;
    merged.genderLabel = newExtraction.genderLabel;
    merged.genderSource = newExtraction.genderSource;
  }

  // 2. Age: query overrides; otherwise retain previous
  if (newExtraction.ageSource === 'query') {
    merged.ageBracket = newExtraction.ageBracket;
    merged.ageBracketLabel = newExtraction.ageBracketLabel;
    merged.ageNumber = newExtraction.ageNumber;
    merged.ageSource = 'query';
  } else if (!merged.ageBracket && newExtraction.ageBracket) {
    merged.ageBracket = newExtraction.ageBracket;
    merged.ageBracketLabel = newExtraction.ageBracketLabel;
    merged.ageNumber = newExtraction.ageNumber;
    merged.ageSource = newExtraction.ageSource;
  }

  // 3. Budget: query overrides; otherwise retain previous
  if (newExtraction.budgetSource === 'query') {
    merged.budget = newExtraction.budget;
    merged.budgetLabel = newExtraction.budgetLabel;
    merged.budgetSource = 'query';
  } else if ((!merged.budget || merged.budget === 'all') && newExtraction.budget && newExtraction.budget !== 'all') {
    merged.budget = newExtraction.budget;
    merged.budgetLabel = newExtraction.budgetLabel;
    merged.budgetSource = newExtraction.budgetSource;
  }

  // 4. Body Type: query overrides; otherwise retain previous
  if (newExtraction.bodyTypeSource === 'query') {
    merged.bodyType = newExtraction.bodyType;
    merged.bodyTypeSource = 'query';
  } else if (!merged.bodyType && newExtraction.bodyType) {
    merged.bodyType = newExtraction.bodyType;
    merged.bodyTypeSource = newExtraction.bodyTypeSource;
  }

  // 5. Skin Undertone: query overrides; otherwise retain previous
  if (newExtraction.undertoneSource === 'query') {
    merged.skinUndertone = newExtraction.skinUndertone;
    merged.skinUndertoneLabel = newExtraction.skinUndertoneLabel;
    merged.undertoneSource = 'query';
  } else if (!merged.skinUndertone && newExtraction.skinUndertone) {
    merged.skinUndertone = newExtraction.skinUndertone;
    merged.skinUndertoneLabel = newExtraction.skinUndertoneLabel;
    merged.undertoneSource = newExtraction.undertoneSource;
  }

  // 6. Occasion: if new turn has an explicit occasion, overwrite. Otherwise preserve previous explicit occasion!
  if (newExtraction.occasion && newExtraction.occasion.hasExplicitOccasion) {
    merged.occasion = newExtraction.occasion;
  } else if (!merged.occasion || !merged.occasion.hasExplicitOccasion) {
    merged.occasion = newExtraction.occasion || merged.occasion;
  }

  // 7. Fashion Taste & Silhouette preferences
  if (newExtraction.taste?.aesthetic) {
    merged.aesthetic = newExtraction.taste.aesthetic;
    merged.aestheticLabel = newExtraction.taste.aestheticLabel;
  }
  if (newExtraction.taste?.fitPreference) {
    merged.fitPreference = newExtraction.taste.fitPreference;
  }
  if (newExtraction.taste?.colorMood) {
    merged.colorMood = newExtraction.taste.colorMood;
  }

  return merged;
}

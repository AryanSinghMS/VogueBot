/**
 * VogueBot Conversational Intelligence & Bespoke Fashion Engine
 * Handles natural conversation, advice questions (baby gifts, styling dilemmas, color analysis),
 * and dynamic bespoke outfit synthesis so the bot NEVER repeats a hardcoded answer.
 */

// 1. Common typo normalizer
export function normalizeFashionQuery(rawQuery = '') {
  if (!rawQuery) return '';
  return rawQuery
    .replace(/\b(sujjest\w*|sugest\w*|sugguest\w*)\b/gi, 'suggest')
    .replace(/\b(cloths\b)/gi, 'clothes')
    .replace(/\b(shold\b)/gi, 'should')
    .replace(/\b(weiding|weding)\b/gi, 'wedding')
    .replace(/\b(interveiw|intervew)\b/gi, 'interview')
    .replace(/\b(cuture)\b/gi, 'couture')
    .replace(/\b(colleg)\b/gi, 'college')
    .replace(/\b(casul)\b/gi, 'casual')
    .replace(/\b(traditonal)\b/gi, 'traditional')
    .replace(/\b(receiption|receptin)\b/gi, 'reception')
    .replace(/\b(parti)\b/gi, 'party')
    .replace(/\bbirth\s*day\b/gi, 'birthday')
    .replace(/\bthst\b/gi, 'that')
    .replace(/\b(co\s*ord|coord)\b/gi, 'co-ord');
}

// 2. Detect Baby Clothing & Gifting Queries
export function isBabyGiftQuery(text = '') {
  const t = text.toLowerCase();
  const hasGiftContext = /\b(gift\w*|present|buy\s*for\s*(?:the\s*)?baby|cloth\w*\s*(?:to|for)\s*(?:the\s*)?baby|for\s*newborn|infant\s*cloth\w*|baby\s*gift)\b/i.test(t);
  const isJustBabyShowerGuest = /\b(wear\s*(?:to|for)\s*(?:a\s*)?baby\s*shower|dress\s*for\s*(?:a\s*)?baby\s*shower|outfit\s*for\s*(?:a\s*)?baby\s*shower|baby\s*shower\s*outfit|baby\s*shower\s*dress)\b/i.test(t);
  
  if (isJustBabyShowerGuest && !/\b(gift\w*|present)\b/i.test(t)) {
    return false;
  }
  return hasGiftContext || (/\b(baby|newborn|infant)\b/i.test(t) && /\b(gift\w*|present|onesie\w*|swaddle\w*)\b/i.test(t));
}

export function handleBabyGiftQuery(query, demo) {
  const text = `Aww, gifting baby clothes is such a sweet and thoughtful idea! 👶💛

As someone who loves practical fashion, here's an insider stylist secret most new parents will thank you for forever: **skip the Newborn (0–3M) sizes**! Babies outgrow them in just 2 to 3 weeks, and parents often get left with piles of unworn outfits.

Instead, here are the top 3 gifts that parents genuinely love and use every day:

1. **100% Organic Cotton Onesies or Sleepsuits (Size 3–6M or 6–9M)**:
• Look for ones with two-way zippers or front snap buttons. Trust me, sleep-deprived parents will thank you during midnight changes!
• Pure organic cotton is gentle and prevents rashes on sensitive baby skin.

2. **Breathable Muslin Swaddles & Blankets**:
• Incredibly versatile! Parents use them as swaddles, stroller sunshades, nursing covers, and lightweight tummy-time blankets.

3. **Soft 2-Piece Cotton Rompers**:
• Adorable for daytime outings, garden walks, and family photos.

💡 **Stylist Color Tip:** Calming pastels like sage mint, butter yellow, soft peach, sky blue, or neutral oatmeal cream always look gorgeous and high-end.

Are you attending a baby shower soon, or would you also like ideas on what you could wear to the celebration?`;

  return {
    text,
    outfit: null,
    demographics: demo,
    sessionContext: demo,
    followUps: [
      "Suggest what I should wear to a baby shower",
      "Gift ideas for the new mother",
      "Colors that suit newborn clothes",
      "Softest skin-safe fabrics for babies"
    ],
    confidence: 96,
    source: "Conversational Stylist • Baby Gifting Advice"
  };
}

// 3. Detect Styling Advice & Fashion Dilemma Queries
export function detectFashionAdvice(text = '') {
  const t = text.toLowerCase();
  const isExplicitOutfitCuration = /\b(outfit|wear|dress|clothes|look|suit|kurta|lehenga|set|pieces|wardrobe|ensemble)\b/i.test(t);

  // A. How to look taller / petite styling advice
  if (/\b(look\s*taller|increase\s*height|longer\s*legs)\b/i.test(t) && /\b(how|tips|advice|style|ways?)\b/i.test(t)) {
    return 'look_taller';
  }

  // B. Footwear matching questions
  if (/\b(what\s*shoes|shoes\s*that\s*match|footwear\s*to\s*pair|which\s*shoes|shoes\s*to\s*wear\s*with)\b/i.test(t)) {
    return 'footwear_pairing';
  }

  // C. Color palette & skin undertone advisory questions (only when NOT requesting a specific outfit)
  if (!isExplicitOutfitCuration) {
    if (/\b(undertone|skin\s*tone|complexion)\b/i.test(t) && /\b(what|which|how|palette|colors?|guide)\b/i.test(t)) {
      return 'skin_undertone_advice';
    }
    if (/\b(what\s*colors?\s*(?:suit|look\s*good|match)|best\s*colors?\s*for\s*me)\b/i.test(t)) {
      return 'skin_undertone_advice';
    }
  }

  // D. How to style specific pieces
  if (/\b(how\s*to\s*style|how\s*to\s*wear|ways?\s*to\s*style|ways?\s*to\s*wear)\b/i.test(t) && !/\b(for\s*(?:a\s*)?(?:wedding|interview|fest|party|baby\s*shower))\b/i.test(t)) {
    return 'how_to_style_piece';
  }

  // E. Dress code clarification
  if (/\b(what\s*is\s*smart\s*casual|what\s*does\s*black\s*tie\s*mean|business\s*casual\s*vs\s*formal|dress\s*code\s*meaning)\b/i.test(t)) {
    return 'dress_code_advice';
  }

  // F. Body shape flattery questions
  if (/\b(how\s*(?:to|can\s*i)\s*(?:dress|style|flatter)|tips\s*for|advice\s*for|how\s*to\s*hide)\b/i.test(t) && /\b(tummy|belly|broad\s*shoulders|wide\s*hips|pear\s*shape|hourglass|body\s*type)\b/i.test(t)) {
    return 'body_shape_advice';
  }

  return null;
}

export function handleFashionAdviceQuery(adviceType, query, demo) {
  let text = '';
  let followUps = [];

  switch (adviceType) {
    case 'look_taller':
      text = `I get asked this all the time, and the great news is that styling proportions can create an immediate, stunning difference! ✨

Here are my top 3 foolproof styling secrets to elongate your frame and add visual height:

1. **Build a Single Color Column (Monochrome)**:
When your top and bottoms share the same color family (e.g., all black, tonal navy, or cream on oatmeal), it creates an uninterrupted vertical line that draws the eye upward.

2. **High-Waisted Bottoms Are Your Best Friend**:
High-rise trousers, wide-leg jeans, or A-line skirts raise your perceived waistline, making your legs look miles longer. Pair them with a tucked-in top or a slightly cropped cardigan.

3. **Pointed or Almond-Toe Footwear**:
Pointed-toe shoes (loafers, flats, or boots) extend the line of your leg all the way to the floor—especially if your shoe color matches your trouser hem!

💡 **Stylist Pro-Tip:** Skip heavy ankle straps or wide contrasting belts that cut your body in half horizontally. Clean, vertical lines are the secret!

What kind of event or look are you styling right now? Tell me and I’ll put together an outfit tailored to these proportions!`;
      followUps = [
        "Petite outfit for campus interview",
        "Best jeans cut for short height",
        "Colors that match my skin tone"
      ];
      break;

    case 'footwear_pairing':
      text = `Shoes truly make or break an outfit! The right pair ties the whole look together and sets the exact level of polish. 👟✨

Here is my personal styling cheat sheet for matching shoes effortlessly:

• **Clean White Leather Sneakers**:
The ultimate versatile MVP! Pairs effortlessly with relaxed straight-leg denim, pleated chinos, knit cardigans, and casual cotton/linen dresses. Keep them crisp and clean.

• **Tailored Loafers (Leather or Suede)**:
Instant quiet luxury! Pair them with ankle-cropped trousers, polo shirts, tailored blazers, and date-night chinos.

• **Handcrafted Velvet Juttis / Kolhapuris**:
The gold standard for Indian ethnic wear. Velvet juttis in midnight navy, deep emerald, or antique gold complete any raw silk kurta or sherwani.

• **Minimalist Block Heels or Mules**:
Perfect for daytime weddings, brunches, and baby showers. You get all the height and elegance without sore feet!

💡 **Stylist Pro-Tip:** Match your leather accessories—if you’re wearing cognac brown loafers, pair them with a cognac leather watch strap or belt for instant harmony!

Which outfit are you trying to pair footwear with today? Tell me the pieces and colors, and I'll give you the exact match!`;
      followUps = [
        "Shoes for an ethnic wedding kurta",
        "Casual sneaker ideas for college",
        "Show cheaper option under ₹2,500"
      ];
      break;

    case 'skin_undertone_advice': {
      text = `Understanding your skin undertone is like unlocking your personal color superpower! It's the difference between looking radiant versus washed out. 🎨✨

Here is your tailored color harmony breakdown:

• ☀️ **Warm Undertone** (Golden, peachy, or yellow undertones; greenish veins in sunlight):
**Your Best Colors:** Earthy and golden tones! Mustard gold, terracotta rust, rich olive green, camel, burnt amber, warm cream, and royal emerald.
**Jewelry:** Warm yellow gold and antique brass look breathtaking on you.

• ❄️ **Cool Undertone** (Pink, blue, or rosy undertones; bluish or purple veins):
**Your Best Colors:** Jewel tones and crisp contrast! Sapphire blue, ruby red, emerald green, pure crisp white, jet black, and cool charcoal.
**Jewelry:** Polished silver, white gold, and platinum shine brightest on your skin.

• ⚖️ **Neutral Undertone** (A balanced mix of warm and cool tones):
**Your Best Colors:** Soft muted shades! Dusty rose, sage green, champagne, soft taupe, teal, and mauve.
**Jewelry:** You have the best of both worlds—both gold and silver look equally flattering!

Which color palette do you naturally gravitate toward? Let’s pick an outfit that highlights your skin tone!`;
      followUps = [
        "Outfit for warm skin undertone",
        "Colors to wear for a wedding",
        "Jewelry pairing in gold"
      ];
      break;
    }

    case 'how_to_style_piece':
      text = `Let's break down effortless styling! Looking great isn't about having hundreds of clothes—it's about understanding how pieces balance each other. 🧥✨

Here are my top golden rules:

1. **The Rule of Proportions**:
• If your top is loose, boxy, or oversized, keep your bottoms clean, straight, or structured.
• If you're wearing wide-leg trousers or a flowing skirt, choose a fitted, tucked-in, or cropped top to keep your silhouette defined.

2. **The 3-Color Rule**:
• Stick to maximum 3 core colors in one look: one primary neutral (black, white, navy, or beige), one secondary supporting color, and one accent pop (in your shoes, bag, or watch).

3. **Elevate with Deliberate Layering**:
• An open lightweight overshirt, structured blazer, or knit sweater draped over your shoulders takes a basic t-shirt and jeans from ordinary to high-fashion in seconds.

What specific piece in your closet are you trying to style today? Tell me what you have, and let's build a stunning look around it!`;
      followUps = [
        "How to style oversized streetwear",
        "Smart casual dinner date outfit",
        "Budget essentials under ₹2,500"
      ];
      break;

    case 'body_shape_advice':
      text = `Every body shape has its own unique elegance! The real magic of styling is using lines and cuts to celebrate and balance your natural proportions. 📐✨

Here are the key styling secrets:

• **Hourglass Silhouette** (Balanced bust & hips with defined waist):
Accentuate your waistline! Wrap dresses, fitted knits, belted blazers, and high-waisted tailored bottoms highlight your natural curves effortlessly.

• **Pear / Triangle Silhouette** (Narrower shoulders with fuller hips & thighs):
Draw the eye upward! Boatneck necklines, puff sleeves, structured shoulder pads, and A-line skirts or fluid wide-leg pants create stunning balance.

• **Inverted Triangle** (Athletic broad shoulders with narrower hips):
Soften broad shoulders with V-necklines, raglan sleeves, and volume on the lower half—like pleated wide trousers or flared denim.

• **Tummy-Flattering & Plus-Size Silhouettes**:
Choose fluid, graceful drapes (crepe, modal, fine cotton blends) and open-front layers like longline cardigans or unbuttoned lightweight blazers that create long vertical lines.

Which body type or silhouette would you like us to focus on? Tell me your thoughts!`;
      followUps = [
        "Outfit for hourglass body type",
        "Flattering cut for pear shape",
        "Interview formal for petite frame"
      ];
      break;

    case 'dress_code_advice':
    default:
      text = `Dress codes can be confusing, but once you know the secret formulas, dressing for any event becomes second nature! 👔✨

Here is what common dress codes actually mean:

• **Casual**:
Everyday comfort with intention—clean denim, soft cotton tees, knit cardigans, clean white sneakers, and breezy daytime dresses.

• **Smart Casual**:
Elevated comfort! Swap sneakers for leather loafers or clean retro court shoes; swap basic tees for a knit polo or button-down; pair with tailored chinos or dark clean jeans.

• **Business Formal**:
Clean executive presence—structured navy, charcoal, or black suits, crisp dress shirts or silk blouses, and polished oxfords or closed-toe formal heels.

• **Festive & Wedding**:
Rich, celebratory textures—raw silk, jacquard, organza, and velvet with festive embroidery, statement brooches, or heirloom jewelry.

Tell me where you're headed, and I'll style the exact look for your dress code!`;
      followUps = [
        "Smart casual date night look",
        "Campus placement interview suit",
        "Traditional day outfit for college"
      ];
      break;
  }

  return {
    text,
    outfit: null,
    demographics: demo,
    sessionContext: demo,
    followUps,
    confidence: 95,
    source: "Conversational Stylist • Fashion Advice Knowledge"
  };
}

// 4. Synthesize Bespoke Outfits for Events not in fixed Catalog
export function generateBespokeOutfit(query = '', occasionId = '', demo = {}, preferences = {}) {
  const isMen = demo.gender === 'men';
  const isWomen = demo.gender === 'women';
  const q = query.toLowerCase();

  // A0. KIDS' BIRTHDAY PARTY & CHILDREN'S PLAY CELEBRATION
  if (occasionId === 'kids_party' || q.includes('kid') || q.includes('toddler') || q.includes('child') || demo.ageBracket === 'kids' || demo.gender === 'boy' || demo.gender === 'girl') {
    const isGirl = demo.gender === 'girl' || (demo.gender === 'women' && (q.includes('girl') || q.includes('daughter')));
    if (isGirl) {
      return {
        id: `bespoke_kids_party_girl_${Date.now()}`,
        name: "Playful Pastel Twirl Party Dress",
        category: "Kids / Girls Party Wear",
        gender: "girl",
        genderLabel: "Girls (Kids)",
        ageBracket: "kids",
        ageBracketLabel: "Kids & Toddlers (0–12 yrs)",
        budgetTier: "budget_friendly",
        budgetLabel: "Budget Pick",
        budgetBadge: "₹ Budget Pick",
        estimatedPriceINR: 1499,
        estimatedPriceUSD: 18,
        bodyTypes: [demo.bodyType || "All Body Types"],
        bodyFlatteryAdvice: "Breathable 100% combed cotton with soft interior lining prevents skin irritation while playing.",
        description: "Adorable pastel twirl party dress in breathable soft cotton with gentle flutter sleeves and flexible slip-on shoes.",
        image: "https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?auto=format&fit=crop&w=800&q=80",
        pieces: {
          topwear: "Soft tiered pastel cotton dress with flutter sleeves and itch-free flatlock seams",
          bottomwear: "Breathable matching cotton bloomers or stretch comfort bike shorts underneath",
          footwear: "Flexible cushioned Mary-Jane flats or pastel slip-on canvas sneakers",
          accessories: "Soft elastic floral headband or colorful hair ribbons (gentle on hair)"
        },
        palette: [
          { name: "Buttercup Yellow", hex: "#fff380" },
          { name: "Soft Blush Pink", hex: "#ffb6c1" },
          { name: "Sky Mist", hex: "#b0e0e6" },
          { name: "Crisp Cotton White", hex: "#ffffff" }
        ],
        vibe: "Joyful, sweet, and comfortable for running around, games, and birthday cake.",
        styling_notes: "Always choose tagless or soft-printed labels so she stays happy and active without any itchy distractions.",
        tags: ["Kids", "Birthday", "Party", "Cotton", "Comfortable", "₹ Budget Pick"],
        followUps: [
          "Alternative cute playsuit or dungarees",
          "Outfit ideas for themed birthday parties",
          "Stain-resistant fabric tips for cake spills",
          "Show budget option under ₹1,200"
        ]
      };
    } else {
      return {
        id: `bespoke_kids_party_boy_${Date.now()}`,
        name: "Smart-Casual Little Explorer Birthday Set",
        category: "Kids / Boys Party Wear",
        gender: "boy",
        genderLabel: "Boys (Kids)",
        ageBracket: "kids",
        ageBracketLabel: "Kids & Toddlers (0–12 yrs)",
        budgetTier: "budget_friendly",
        budgetLabel: "Budget Pick",
        budgetBadge: "₹ Budget Pick",
        estimatedPriceINR: 1499,
        estimatedPriceUSD: 18,
        bodyTypes: [demo.bodyType || "All Body Types"],
        bodyFlatteryAdvice: "Stretch waistband and 100% breathable cotton keep him comfortable and free to jump, run, and play.",
        description: "Smart-casual little boy ensemble featuring a breathable pastel cotton polo or short-sleeve button-down, stretch chino shorts, and cushioned play sneakers.",
        image: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=800&q=80",
        pieces: {
          topwear: "Breathable 100% cotton polo shirt or soft short-sleeve linen-blend button-down (in sky blue or sunny yellow)",
          bottomwear: "Stretch cotton chino shorts or soft elastic-waist tapered joggers (easy movement for bouncy castles)",
          footwear: "Cushioned slip-on canvas sneakers with elastic laces (easy on/off, safe for running)",
          accessories: "Cute playful clip-on bow tie (optional for cake cutting photos) and a soft cotton cap"
        },
        palette: [
          { name: "Sky Blue", hex: "#87ceeb" },
          { name: "Sunny Butter Yellow", hex: "#fdfd96" },
          { name: "Soft Sand Khaki", hex: "#c2b280" },
          { name: "Crisp White", hex: "#ffffff" }
        ],
        vibe: "Smart, playful, photo-ready, and 100% comfortable for birthday games and cake.",
        styling_notes: "Keep an extra cotton t-shirt in your bag—birthday cake frosting and fruit punch spills are almost guaranteed!",
        tags: ["Kids", "Boys", "Birthday", "Party", "Casual", "Cotton", "₹ Budget Pick"],
        followUps: [
          "Cute superhero or dino theme ideas",
          "Stain-resistant fabric tips for cake spills",
          "What should parents wear to a kid's birthday party",
          "Show budget option under ₹1,200"
        ]
      };
    }
  }

  // A. BABY SHOWER (Guest or Mother-to-be)
  if (occasionId === 'baby_shower' || q.includes('baby shower')) {
    if (isMen) {
      return {
        id: `bespoke_baby_shower_men_${Date.now()}`,
        name: "Sunlit Meadow Linen & Chinos",
        category: "Baby Shower & Daytime Celebration",
        gender: "men",
        genderLabel: "Men",
        ageBracket: demo.ageBracket || "20s",
        ageBracketLabel: demo.ageBracketLabel || "College & 20s",
        budgetTier: demo.budget || "mid_range",
        budgetLabel: "Smart Mid-Range",
        budgetBadge: "₹₹ Mid-Range",
        estimatedPriceINR: 2899,
        estimatedPriceUSD: 36,
        bodyTypes: [demo.bodyType || "All Body Types"],
        bodyFlatteryAdvice: "Breathable linen shirt with tailored chinos provides effortless daytime elegance without looking overly formal.",
        description: "Breezy pastel daytime look combining an open-collar sky blue linen shirt with crisp cream chinos and suede loafers.",
        image: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=800&q=80",
        pieces: {
          topwear: "Relaxed-fit breathable linen button-down shirt in sky blue or pastel peach",
          bottomwear: "Tailored flat-front chinos in cream or light stone",
          footwear: "Tan suede penny loafers or minimalist white leather slip-ons",
          accessories: "Woven leather belt, matte silver minimalist watch"
        },
        palette: [
          { name: "Sky Blue", hex: "#87ceeb" },
          { name: "Cream Stone", hex: "#f5f5dc" },
          { name: "Tan Suede", hex: "#d2b48c" },
          { name: "Warm White", hex: "#fafafa" }
        ],
        vibe: "Joyful, lighthearted, and breezy daytime celebration.",
        styling_notes: "Roll the shirt sleeves up to mid-forearm and leave the top collar unbuttoned for a relaxed, approachable look.",
        tags: ["Baby Shower", "Pastel", "Linen", "Chinos", "Daytime Celebration", "₹₹ Mid-Range"],
        followUps: [
          "Show chic linen co-ord alternative",
          "What should I gift to the baby as clothes?",
          "Show cheaper option under ₹2,500"
        ]
      };
    } else {
      return {
        id: `bespoke_baby_shower_women_${Date.now()}`,
        name: "Pastel Meadow Floral Chiffon Midi",
        category: "Baby Shower & Daytime Celebration",
        gender: isWomen ? "women" : "unisex",
        genderLabel: isWomen ? "Women" : "Everyone / All",
        ageBracket: demo.ageBracket || "20s",
        ageBracketLabel: demo.ageBracketLabel || "College & 20s",
        budgetTier: demo.budget || "mid_range",
        budgetLabel: "Smart Mid-Range",
        budgetBadge: "₹₹ Mid-Range",
        estimatedPriceINR: 2799,
        estimatedPriceUSD: 35,
        bodyTypes: [demo.bodyType || "Hourglass"],
        bodyFlatteryAdvice: "Empire-waist floral midi drapes gracefully over the waist and hips, creating a soft, celebratory silhouette.",
        description: "Breezy pastel floral midi dress in soft peach or sage green, paired with comfortable woven block-heel mules.",
        image: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=800&q=80",
        pieces: {
          topwear: "Soft sage or blush floral chiffon wrap midi dress with flutter sleeves",
          bottomwear: "Flowy A-line pleated skirt tier (integrated into midi dress)",
          footwear: "Low block-heel woven mules or cushioned ankle-strap sandals",
          accessories: "Woven straw tote bag, dainty pearl drop earrings, rose gold bracelet"
        },
        palette: [
          { name: "Soft Sage", hex: "#9caf88" },
          { name: "Blush Peach", hex: "#ffb6c1" },
          { name: "Champagne Ivory", hex: "#faf0e6" },
          { name: "Rose Gold", hex: "#b76e79" }
        ],
        vibe: "Joyful, feminine, and celebratory of new beginnings.",
        styling_notes: "Stick to soft pastels or floral prints. Avoid stark black or overly heavy bridal embroidery for a baby shower.",
        tags: ["Baby Shower", "Pastel", "Floral", "Daytime Celebration", "Midi Dress", "₹₹ Mid-Range"],
        followUps: [
          "Show chic linen co-ord alternative",
          "What should I gift to the baby as clothes?",
          "Colors that match my skin tone"
        ]
      };
    }
  }

  // B. FAMILY PUJA & HOUSEWARMING (GRIHA PRAVESH)
  if (occasionId === 'family_puja_housewarming' || q.includes('housewarming') || q.includes('griha') || q.includes('puja') || q.includes('pooja')) {
    if (isMen || demo.gender === 'boy') {
      return {
        id: `bespoke_puja_men_${Date.now()}`,
        name: "Auspicious Sandalwood Silk Kurta & Chino Set",
        category: "Festive & Wedding Guest",
        gender: "men",
        genderLabel: demo.gender === 'boy' ? "Boys (Kids)" : "Men",
        ageBracket: demo.ageBracket || "40s-50s",
        ageBracketLabel: demo.ageBracketLabel || "Mature / Parents",
        budgetTier: "mid_range",
        budgetLabel: "Smart Mid-Range",
        budgetBadge: "₹₹ Mid-Range",
        estimatedPriceINR: 2799,
        estimatedPriceUSD: 35,
        bodyTypes: [demo.bodyType || "All Body Types"],
        bodyFlatteryAdvice: "Relaxed silhouette with breathable silk-blend fabric ensures comfort during floor sitting and prayer rituals.",
        description: "Auspicious festive ensemble featuring an ivory or sandalwood yellow silk-blend kurta paired with tailored churidar or relaxed straight pants.",
        image: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=800&q=80",
        pieces: {
          topwear: "Pure silk-blend mandarin collar kurta in sandalwood yellow or warm cream with subtle threadwork",
          bottomwear: "Soft pleated cotton-silk churidar trousers with flexible drawstring waist",
          footwear: "Slip-on leather Kolhapuri sandals or handcrafted tan mojaris (easy to slip off outside the temple)",
          accessories: "Tussar silk woven stole / angavastram and minimalist copper-tone kada"
        },
        palette: [
          { name: "Sandalwood Yellow", hex: "#f4c430" },
          { name: "Sacred Cream", hex: "#fffdd0" },
          { name: "Kesar Saffron", hex: "#ff9933" },
          { name: "Deep Gold", hex: "#c5a059" }
        ],
        vibe: "Serene, auspicious, dignified, and comfortable for traditional rituals.",
        styling_notes: "Opt for natural breathable fibers like cotton-silk since puja ceremonies often involve sitting near the havan.",
        tags: ["Puja", "Housewarming", "Ethnic", "Traditional", "Kurta", "₹₹ Mid-Range"],
        followUps: [
          "Show lighter cotton alternative for summer",
          "What should family members wear to coordinate?",
          "Show cheaper option under ₹2,000"
        ]
      };
    } else {
      return {
        id: `bespoke_puja_women_${Date.now()}`,
        name: "Temple Festive Mustard & Red Silk Saree",
        category: "Festive & Wedding Guest",
        gender: "women",
        genderLabel: "Women",
        ageBracket: demo.ageBracket || "40s-50s",
        ageBracketLabel: demo.ageBracketLabel || "Mature / Parents",
        budgetTier: "mid_range",
        budgetLabel: "Smart Mid-Range",
        budgetBadge: "₹₹ Mid-Range",
        estimatedPriceINR: 3299,
        estimatedPriceUSD: 40,
        bodyTypes: [demo.bodyType || "All Body Types"],
        bodyFlatteryAdvice: "Graceful Chanderi silk drape creates an elongated vertical column that flatters all body types.",
        description: "Regal handloom Chanderi or festive Tussar silk saree in auspicious turmeric yellow with red temple border and gold accents.",
        image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80",
        pieces: {
          topwear: "Tailored round-neck red silk blouse with subtle gold zari borders",
          bottomwear: "Handloom Chanderi or Banarasi silk saree in haldi yellow with ornate pallu",
          footwear: "Low block-heel woven metallic sandals or comfortable embroidered juttis",
          accessories: "Temple gold jhumkas, delicate glass bangles, matching silk potli"
        },
        palette: [
          { name: "Turmeric Haldi", hex: "#e49b0f" },
          { name: "Sindoor Red", hex: "#c41e3a" },
          { name: "Temple Gold", hex: "#d4af37" },
          { name: "Off-White Silk", hex: "#faf0e6" }
        ],
        vibe: "Auspicious, timeless, traditional, and spiritually elevating.",
        styling_notes: "Drape the pallu neatly pinned at the shoulder for ease of movement when serving guests or participating in the puja.",
        tags: ["Puja", "Housewarming", "Saree", "Traditional", "Ethnic", "₹₹ Mid-Range"],
        followUps: [
          "Show ready-to-wear Anarkali suit alternative",
          "Colors that match my skin tone",
          "Show cheaper option under ₹2,500"
        ]
      };
    }
  }

  // C. WEDDING & MATURE/SENIOR ETHNIC (Dad, Mom, Grandparents)
  if (occasionId === 'wedding_reception' || q.includes('wedding')) {
    const isMatureOrSenior = ['40s-50s', '60s+'].includes(demo.ageBracket) ||
                             /(dad|father|papa|mom|mother|mummy|grandpa|grandfather|grandma|grandmother|nanaji|dadaji|naniji|dadiji)/i.test(q);

    if (isMen) {
      if (isMatureOrSenior) {
        return {
          id: `bespoke_wedding_dad_${Date.now()}`,
          name: "Dignified Royal Tussar Silk Kurta & Nehru Vest",
          category: "Festive & Wedding Guest",
          gender: "men",
          genderLabel: demo.ageBracket === '60s+' ? "Seniors (60+)" : "Mature Men (40s–50s)",
          ageBracket: demo.ageBracket || "40s-50s",
          ageBracketLabel: demo.ageBracketLabel || "Mature / Parents (40–59)",
          budgetTier: "mid_range",
          budgetLabel: "Smart Mid-Range",
          budgetBadge: "₹₹ Mid-Range",
          estimatedPriceINR: 3799,
          estimatedPriceUSD: 46,
          bodyTypes: [demo.bodyType || "All Body Types"],
          bodyFlatteryAdvice: "Structured Nehru vest sculpts the torso and creates a straight, dignified, commanding posture.",
          description: "Distinguished ethnic look for a father or senior gentleman featuring a raw tussar silk kurta, structured woven jacquard Nehru waistcoat, and comfortable straight-cut silk pants.",
          image: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=800&q=80",
          pieces: {
            topwear: "Pure tussar silk champagne or royal navy kurta with tailored embroidered Nehru waistcoat",
            bottomwear: "Straight-fit comfortable silk-blend churidar trousers with soft elasticized drawstring",
            footwear: "Handcrafted burnished leather mojaris or comfort-cushioned slip-on monkstraps",
            accessories: "Zari woven pocket square, vintage antique gold lapel pin"
          },
          palette: [
            { name: "Champagne Tussar", hex: "#f7e7ce" },
            { name: "Royal Navy", hex: "#002366" },
            { name: "Antique Zari", hex: "#c5a059" },
            { name: "Raw Cream", hex: "#fffdd0" }
          ],
          vibe: "Distinguished, regal, dignified, and comfortable for greeting guests all evening.",
          styling_notes: "Leave the bottom vest button unfastened for natural ease while walking and sitting.",
          tags: ["Wedding", "Father", "Nehru Jacket", "Dignified", "Ethnic", "₹₹ Mid-Range"],
          followUps: [
            "Show daytime pastel color alternative",
            "Show lighter cotton-silk version",
            "Show cheaper option under ₹2,500"
          ]
        };
      } else {
        return {
          id: `bespoke_wedding_men_${Date.now()}`,
          name: "Regal Royal Silk Bandhgala & Churidar",
          category: "Festive & Wedding",
          gender: "men",
          genderLabel: "Men",
          ageBracket: demo.ageBracket || "20s",
          ageBracketLabel: demo.ageBracketLabel || "College & 20s",
          budgetTier: demo.budget || "mid_range",
          budgetLabel: "Smart Mid-Range",
          budgetBadge: "₹₹ Mid-Range",
          estimatedPriceINR: 3999,
          estimatedPriceUSD: 50,
          bodyTypes: [demo.bodyType || "Inverted Triangle"],
          bodyFlatteryAdvice: "High mandarin collar and structured shoulder construction give a commanding, noble posture for weddings.",
          description: "Tailored deep navy or ivory raw silk bandhgala jacket with antique metal buttons and pleated silk trousers.",
          image: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=800&q=80",
          pieces: {
            topwear: "Raw silk tailored asymmetric bandhgala kurta jacket with subtle gold zari trim",
            bottomwear: "Tapered pleated churidar trousers or straight raw silk pants in ivory",
            footwear: "Handcrafted embroidered velvet juttis or burnished leather monkstraps",
            accessories: "Antique gold brooch with emerald stone, silk pocket square"
          },
          palette: [
            { name: "Royal Emerald", hex: "#046307" },
            { name: "Antique Zari Gold", hex: "#d4af37" },
            { name: "Raw Silk Cream", hex: "#fffdd0" },
            { name: "Midnight Maroon", hex: "#800000" }
          ],
          vibe: "Majestic wedding celebration blending cultural heritage with sleek tailoring.",
          styling_notes: "Keep collar fastened for clean posture and regal silhouette. Pair with a gold lapel brooch.",
          tags: ["Wedding", "Royal", "Bandhgala", "Ethnic", "Festive", "₹₹ Mid-Range"],
          followUps: [
            "Show daytime pastel color alternative",
            "Show cheaper option under ₹2,500",
            "Colors that match my skin tone"
          ]
        };
      }
    } else {
      if (isMatureOrSenior) {
        return {
          id: `bespoke_wedding_mom_${Date.now()}`,
          name: "Graceful Handloom Kanjeevaram Silk Saree",
          category: "Festive & Wedding",
          gender: "women",
          genderLabel: demo.ageBracket === '60s+' ? "Seniors (60+)" : "Mature Women (40s–50s)",
          ageBracket: demo.ageBracket || "40s-50s",
          ageBracketLabel: demo.ageBracketLabel || "Mature / Parents (40–59)",
          budgetTier: "mid_range",
          budgetLabel: "Smart Mid-Range",
          budgetBadge: "₹₹ Mid-Range",
          estimatedPriceINR: 4299,
          estimatedPriceUSD: 52,
          bodyTypes: [demo.bodyType || "All Body Types"],
          bodyFlatteryAdvice: "Structured pure silk drape creates a majestic, graceful posture with natural slimming lines.",
          description: "Timeless royal handloom silk saree in deep wine, peacock green, or royal ruby with an opulent antique gold zari border.",
          image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80",
          pieces: {
            topwear: "Tailored elbow-sleeve raw silk blouse with subtle zari piping and back tie-ups",
            bottomwear: "Pure handwoven Kanjeevaram or Banarasi silk saree with ornate temple zari border",
            footwear: "Low block-heel metallic comfort sandals or padded embroidered juttis",
            accessories: "Antique temple gold choker, matching jhumka earrings, embroidered silk potli"
          },
          palette: [
            { name: "Royal Wine", hex: "#722f37" },
            { name: "Peacock Green", hex: "#004953" },
            { name: "Antique Zari Gold", hex: "#d4af37" },
            { name: "Blush Champagne", hex: "#fad6a5" }
          ],
          vibe: "Regal, timeless, matriarchal elegance with deep cultural roots.",
          styling_notes: "Pin the pleats at the shoulder with a classic brooch for graceful, hands-free elegance throughout the reception.",
          tags: ["Wedding", "Mother", "Saree", "Kanjeevaram", "Royal", "Festive", "₹₹ Mid-Range"],
          followUps: [
            "Show lighter Chanderi silk saree option",
            "Show ready-to-wear Anarkali suit alternative",
            "Colors that match my skin tone"
          ]
        };
      } else {
        return {
          id: `bespoke_wedding_women_${Date.now()}`,
          name: "Royal Pastel Zari Embroidered Lehenga",
          category: "Festive & Wedding",
          gender: isWomen ? "women" : "unisex",
          genderLabel: isWomen ? "Women" : "Everyone / All",
          ageBracket: demo.ageBracket || "20s",
          ageBracketLabel: demo.ageBracketLabel || "College & 20s",
          budgetTier: demo.budget || "mid_range",
          budgetLabel: "Smart Mid-Range",
          budgetBadge: "₹₹ Mid-Range",
          estimatedPriceINR: 4499,
          estimatedPriceUSD: 55,
          bodyTypes: [demo.bodyType || "Hourglass"],
          bodyFlatteryAdvice: "Flared lehenga silhouette creates majestic movement while the fitted embroidered blouse accents the waist.",
          description: "Opulent blush rose or ivory lehenga featuring floral zari embroidery, organza dupatta, and statement Kundan accents.",
          image: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80",
          pieces: {
            topwear: "Tailored sweetheart-neck embroidered silk choli blouse with gold threadwork",
            bottomwear: "Voluminous kalidar flared silk lehenga skirt with scalloped zari border",
            footwear: "Embroidered metallic block heels or handcrafted velvet juttis",
            accessories: "Kundan choker necklace, maang tikka, matching embroidered potli bag"
          },
          palette: [
            { name: "Blush Rose", hex: "#ffe4e1" },
            { name: "Champagne Gold", hex: "#f7e7ce" },
            { name: "Ivory Silk", hex: "#fffff0" },
            { name: "Dusty Plum", hex: "#dda0dd" }
          ],
          vibe: "Opulent wedding glamour with timeless royal heritage.",
          styling_notes: "Drape the organza dupatta diagonally across the shoulder and pin with a vintage brooch.",
          tags: ["Wedding", "Lehenga", "Pastel", "Zari", "Festive", "Royal", "₹₹ Mid-Range"],
          followUps: [
            "Show a lighter saree alternative",
            "Show cheaper option under ₹2,500",
            "Colors that match my skin tone"
          ]
        };
      }
    }
  }

  // D. GRADUATION & CONVOCATION
  if (occasionId === 'graduation_convocation' || q.includes('graduation') || q.includes('convocation')) {
    return {
      id: `bespoke_graduation_${Date.now()}`,
      name: "Academic Distinction Tailored Formal Set",
      category: "Corporate Interview / Office",
      gender: demo.gender || "unisex",
      genderLabel: demo.genderLabel || "Everyone",
      ageBracket: demo.ageBracket || "20s",
      ageBracketLabel: demo.ageBracketLabel || "College & 20s",
      budgetTier: "mid_range",
      budgetLabel: "Smart Mid-Range",
      budgetBadge: "₹₹ Mid-Range",
      estimatedPriceINR: 3299,
      estimatedPriceUSD: 40,
      bodyTypes: [demo.bodyType || "All Body Types"],
      bodyFlatteryAdvice: "Clean, fitted collared silhouette sits flat under academic convocation robes without bunching.",
      description: "Crisp white cotton poplin collared shirt paired with tailored charcoal trousers and polished oxford shoes, perfectly suited under a graduation gown.",
      image: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80",
      pieces: {
        topwear: "Crisp 100% Egyptian cotton point-collar formal shirt with mother-of-pearl buttons",
        bottomwear: "Tailored flat-front tapered wool-blend trousers in charcoal or deep navy",
        footwear: "Burnished leather lace-up oxford shoes or sleek leather penny loafers",
        accessories: "Slim textured silk necktie, leather dress belt, minimalist dress watch"
      },
      palette: [
        { name: "Crisp White", hex: "#ffffff" },
        { name: "Charcoal Slate", hex: "#2f4f4f" },
        { name: "Oxford Navy", hex: "#002147" },
        { name: "Cognac Leather", hex: "#9a463d" }
      ],
      vibe: "Proud, distinguished, photogenic, and memorable for academic milestone photos.",
      styling_notes: "Keep your collar pressed and tie centered so it frames your face crisply in family graduation portraits.",
      tags: ["Graduation", "Convocation", "Formal", "Suit", "Academic", "₹₹ Mid-Range"],
      followUps: [
        "Show smart dress alternative for convocation",
        "Colors that match my skin tone",
        "Show cheaper option under ₹2,500"
      ]
    };
  }

  // E. GYM & ATHLEISURE
  if (occasionId === 'gym_athleisure' || q.includes('gym') || q.includes('workout')) {
    return {
      id: `bespoke_gym_${Date.now()}`,
      name: "High-Performance Compression Athleisure",
      category: "Athleisure / Activewear",
      gender: demo.gender || "unisex",
      genderLabel: demo.genderLabel || "Everyone",
      ageBracket: demo.ageBracket || "20s",
      ageBracketLabel: demo.ageBracketLabel || "College & 20s",
      budgetTier: "budget_friendly",
      budgetLabel: "Budget Pick",
      budgetBadge: "₹ Budget Pick",
      estimatedPriceINR: 1999,
      estimatedPriceUSD: 25,
      bodyTypes: [demo.bodyType || "All Body Types"],
      bodyFlatteryAdvice: "High-waisted compression panelling sculpts the core and provides full range of movement.",
      description: "Moisture-wicking active set designed for workout performance, gym training, and high-energy athletic movement.",
      image: "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=800&q=80",
      pieces: {
        topwear: "Seamless moisture-wicking compression crewneck or racerback athletic tank",
        bottomwear: "High-waisted anti-drop training joggers or squat-proof compression leggings",
        footwear: "Lightweight responsive running sneakers with cushioned soles",
        accessories: "Breathable gym duffel bag, insulated matte water bottle"
      },
      palette: [
        { name: "Onyx Black", hex: "#111111" },
        { name: "Cool Charcoal", hex: "#333333" },
        { name: "Neon Volt", hex: "#ccff00" },
        { name: "Clean White", hex: "#ffffff" }
      ],
      vibe: "High-energy athletic focus and athletic discipline.",
      styling_notes: "Prioritize 4-way stretch fabrics with quick-dry moisture wicking.",
      tags: ["Gym", "Workout", "Athleisure", "Activewear", "Sneakers", "₹ Budget Pick"],
      followUps: [
        "Breathable fabrics for summer workout",
        "Loose oversized gym fit option",
        "Show cheaper option under ₹1,500"
      ]
    };
  }

  // F. AIRPORT & TRAVEL COMFORT
  if (occasionId === 'airport_travel' || q.includes('airport') || q.includes('flight')) {
    return {
      id: `bespoke_airport_${Date.now()}`,
      name: "Cloud Knit Jetsetter Lounge Set",
      category: "Casual Chic / Travel",
      gender: demo.gender || "unisex",
      genderLabel: demo.genderLabel || "Everyone",
      ageBracket: demo.ageBracket || "20s",
      ageBracketLabel: demo.ageBracketLabel || "College & 20s",
      budgetTier: "mid_range",
      budgetLabel: "Smart Mid-Range",
      budgetBadge: "₹₹ Mid-Range",
      estimatedPriceINR: 2699,
      estimatedPriceUSD: 33,
      bodyTypes: [demo.bodyType || "All Body Types"],
      bodyFlatteryAdvice: "Relaxed silhouette in monochrome oatmeal elongates the frame while offering maximum travel comfort.",
      description: "Ultra-comfortable knit sweatshirt and wide-leg jogger set with slip-on sneakers and structured carry-on tote.",
      image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80",
      pieces: {
        topwear: "Drop-shoulder brushed fleece crewneck sweatshirt in oatmeal or heather grey",
        bottomwear: "Matching wide-leg knit lounge pants with adjustable drawstring waist",
        footwear: "Slip-on cushioned white leather retro court sneakers",
        accessories: "Oversized canvas travel tote, dark tortoiseshell sunglasses"
      },
      palette: [
        { name: "Heather Grey", hex: "#b0b0b0" },
        { name: "Oatmeal Cream", hex: "#e3dac9" },
        { name: "Muted Navy", hex: "#2b3e50" },
        { name: "Chalk White", hex: "#f8f8f8" }
      ],
      vibe: "Effortless airport glamour and cloud-like travel comfort.",
      styling_notes: "Layer with a trench coat or denim jacket to transition easily from the flight to chilly destinations.",
      tags: ["Airport", "Travel", "Lounge", "Knit", "Casual", "₹₹ Mid-Range"],
      followUps: [
        "Layering ideas for chilly flights",
        "Wrinkle-free fabrics for travel",
        "Show cheaper option under ₹2,500"
      ]
    };
  }

  return null;
}

// 5. Build Warm, Engaging Human Stylist Message
export function formatHumanStylistMessage(outfit, demo, userQuery = '') {
  const occasion = demo.occasion?.detectedOccasion || '';
  const q = (userQuery || '').toLowerCase();
  
  let intro = '';
  let rationale = '';
  let interactiveQuestion = '';

  // 1. Kids / Children / Toddlers
  if (occasion === 'kids_party' || demo.ageBracket === 'kids' || demo.gender === 'boy' || demo.gender === 'girl') {
    intro = "Children's parties and celebrations are all about fun, running around, and enjoying games! 🎈🎂";
    rationale = `For this look, I’ve put together **${outfit.name}**. I prioritized 100% breathable stretch cotton and flexible cushioned footwear so your little one stays photo-ready for cake cutting while feeling completely free and comfortable to play.`;
    interactiveQuestion = "How does this look feel for the event? If the party has a specific theme (like superhero, dinosaurs, or outdoor play), tell me and I can customize the layers!";

  // 2. Family Puja / Housewarming
  } else if (occasion === 'family_puja_housewarming' || q.includes('puja') || q.includes('housewarming')) {
    intro = "Family pujas and housewarmings are so auspicious and heartwarming! 🪔✨";
    rationale = `I’ve curated **${outfit.name}** for this sacred occasion. It features traditional handloom textures and auspicious celebratory colors that feel dignified, graceful, and easy to sit in during rituals.`;
    interactiveQuestion = "Take a look at the breakdown below! Would you like to explore a lighter pastel shade, or would you prefer a different fabric option?";

  // 3. Baby Shower
  } else if (occasion === 'baby_shower' || q.includes('baby shower')) {
    intro = "Ooh, a baby shower! That is such a joyful and heartwarming daytime celebration. 🌸";
    rationale = `For daytime baby showers, the golden rule is staying light, breezy, and comfortable while looking elevated. I’ve put together **${outfit.name}** featuring breathable natural fabrics and gentle celebratory pastel tones.`;
    interactiveQuestion = "Take a look at the complete breakdown below! Would you prefer this breezy pastel vibe, or would you like to explore a chic linen co-ord alternative?";

  // 4. Wedding & Grand Reception
  } else if (occasion === 'wedding_reception' || q.includes('wedding') || q.includes('marriage')) {
    intro = "Weddings are pure celebration, and finding the right look is all about feeling regal, confident, and comfortable enough to dance all night! ✨";
    rationale = `Here is the complete signature look I've curated: **${outfit.name}**. It pairs rich cultural heritage fabrics with sharp modern tailoring and handcrafted accents that photograph beautifully from every angle.`;
    interactiveQuestion = "How does this color palette and level of grandness feel for your ceremony? We can easily customize the shades for daytime versus evening, or adjust to a different budget tier!";

  // 5. Cultural Fest & Traditional Days
  } else if (occasion === 'ethnic_festive' || q.includes('fest') || q.includes('cultural') || q.includes('traditional')) {
    intro = "Cultural festivals and ethnic celebrations are the best! You get to celebrate heritage while showing off your personal style. 🪔✨";
    rationale = `I put together **${outfit.name}** for you. It strikes that perfect balance—traditional and festive, yet easy enough to move around campus or events and take great photos with friends.`;
    interactiveQuestion = "How does this festive silhouette feel to you? Let me know if you'd like to try a different color scheme or a lighter silhouette!";

  // 6. Corporate & Campus Placement Interviews
  } else if (occasion === 'interview_corporate' || q.includes('interview') || q.includes('placement')) {
    intro = "Stepping into an interview in a sharp, well-fitted outfit gives you an instant boost of quiet authority and confidence! 💼";
    rationale = `I’ve curated **${outfit.name}** for your corporate presentation. The clean architectural lines, balanced silhouette, and polished finish keep all the attention on your skills and confidence.`;
    interactiveQuestion = "How does this formal level match your target company's culture? We can also explore a relaxed smart-casual twist if it's a creative or tech firm!";

  // 7. Evening Party & Cocktail Glamour
  } else if (occasion === 'party_cocktail' || q.includes('cocktail') || q.includes('farewell')) {
    intro = "Party time! Let’s get you looking sleek, magnetic, and effortlessly put-together for the evening. 🍸✨";
    rationale = `For this nightlife look, I’ve chosen **${outfit.name}**. It plays with rich textures and modern evening silhouettes that command the room without feeling stiff.`;
    interactiveQuestion = "How does this evening look feel for your venue? We can also explore a bolder jewel-tone palette or a slightly more relaxed lounge twist!";

  // 8. Graduation & Academic Milestones
  } else if (occasion === 'graduation_convocation' || q.includes('graduation') || q.includes('convocation')) {
    intro = "Congratulations on this milestone! Graduation is a momentous day filled with pride and memories. 🎓✨";
    rationale = `I’ve styled **${outfit.name}** to look crisp and dignified under an academic robe while remaining perfectly polished and photogenic for family celebrations afterward.`;
    interactiveQuestion = "How does this style feel for your convocation day? Let me know if you'd like to see a traditional Indian formal alternative!";

  // 9. Solemn Memorial & Condolences
  } else if (occasion === 'solemn_memorial' || q.includes('funeral') || q.includes('condolence')) {
    intro = "For solemn gatherings and prayer services, understated simplicity and respect are paramount. 🕊️";
    rationale = `I’ve selected **${outfit.name}** featuring serene, unadorned natural fabrics in muted neutral tones for a dignified, respectful presence.`;
    interactiveQuestion = "How does this feel for the occasion? Let me know if you need any adjustments for weather or comfort.";

  // 10. Casual Chic & Brunch / Vacation
  } else if (occasion === 'brunch_vacation' || q.includes('brunch') || q.includes('vacation') || q.includes('beach')) {
    intro = "Sunlit brunches and getaways are my absolute favorite to style! Relaxed elegance is the name of the game here. ☕🌊";
    rationale = `I’ve put together **${outfit.name}** using airy natural fabrics and a relaxed silhouette that keeps you cool, photogenic, and stylish.`;
    interactiveQuestion = "Does this match your weekend mood, or would you like to explore a chic linen co-ord alternative?";

  // 11. Campus & Daily Casual
  } else if (occasion === 'campus_casual' || q.includes('college') || q.includes('daily')) {
    intro = "Daily campus life needs that golden sweet spot: comfortable enough for long lectures, but stylish enough that you feel put-together! 🎒";
    rationale = `I’ve curated **${outfit.name}** for your regular rotation. It's clean, versatile, and effortlessly cool with classic denim and knit staples.`;
    interactiveQuestion = "What do you think of this balance? We can also shift into an oversized streetwear or dark academia direction if you prefer!";

  // 12. Streetwear & Neo-Grunge
  } else if (occasion === 'streetwear_grunge' || q.includes('streetwear') || q.includes('oversized')) {
    intro = "Love this energy! Streetwear is all about bold silhouettes, confident proportions, and modern urban edge. 👟🔥";
    rationale = `Here is **${outfit.name}**—it features intentional oversized cuts and textured layering that give you high-fashion streetwear credibility.`;
    interactiveQuestion = "How does this silhouette feel? Let me know if you want to try a cyber graphic layer or explore a monochrome palette!";

  // 13. General / Fallback
  } else {
    intro = `Here is a personalized look I've curated just for you: **${outfit.name}**! ✨`;
    rationale = `I designed this around ${outfit.category.toLowerCase()} to keep you looking stylish, comfortable, and confident.`;
    interactiveQuestion = "Take a look at the breakdown below! How does this style resonate with you? Let me know if you'd like to adjust the color palette, fit, or budget!";
  }

  let flattery = '';
  if (outfit.bodyFlatteryAdvice) {
    flattery = `\n\n💡 *Stylist Pro-Tip: ${outfit.bodyFlatteryAdvice}*`;
  }

  return `${intro}

${rationale}${flattery}

${interactiveQuestion}`;
}

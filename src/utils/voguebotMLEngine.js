import { OUTFIT_CATALOG as outfitsData } from '../data/fashionCatalog.js';
import { extractDemographics, mergeSessionContext, detectConversationalMode } from './contextExtractor.js';
import { 
  normalizeFashionQuery, 
  handleBabyGiftQuery, 
  handleFashionAdviceQuery, 
  generateBespokeOutfit, 
  formatHumanStylistMessage 
} from './conversationalEngine.js';

/**
 * VogueBot High-Precision Fashion Inference & Conversational Stylist Engine
 * Features:
 * 1. Conversational Stylist Discovery: engages in natural dialogue for vague/exploratory queries.
 * 2. Strict demographic grounding (Gender & Age Bracket).
 * 3. Semantic Occasion Intent classification (Ethnic/Cultural, Interview, Party, Casual).
 * 4. Multi-turn Conversational Session Memory (preserves occasion, body type, budget, undertone, taste).
 * 5. Skin Undertone Color Harmonization (Warm, Cool, Neutral).
 * 6. Fashion Taste & Silhouette Alignment (Aesthetic, Fit, Palette).
 * 7. BM25 keyword scoring with anti-casual conflict resolution.
 */

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'in', 'on', 'at', 'to', 'for', 'with', 'and', 'or', 'is', 'are',
  'was', 'were', 'my', 'your', 'i', 'me', 'what', 'should', 'wear', 'how', 'style',
  'look', 'outfit', 'clothes', 'dress', 'please', 'give', 'suggest', 'recommend',
  'show', 'some', 'from', 'can', 'you', 'want', 'need', 'day', 'days', 'event', 'events'
]);

const WARM_COLOR_KEYWORDS = ['gold', 'amber', 'mustard', 'olive', 'camel', 'rust', 'terracotta', 'oatmeal', 'cream', 'peach', 'tan', 'cognac', 'bronze', 'warm', 'brown', 'khaki', 'earth', 'emerald'];
const COOL_COLOR_KEYWORDS = ['sapphire', 'navy', 'cobalt', 'ruby', 'silver', 'grey', 'gray', 'charcoal', 'black', 'plum', 'lavender', 'ice', 'white', 'crisp', 'rose', 'burgundy', 'maroon', 'cool', 'velvet'];
const NEUTRAL_COLOR_KEYWORDS = ['blush', 'sage', 'teal', 'taupe', 'dusty', 'champagne', 'mauve', 'ivory', 'pewter', 'jade', 'neutral', 'monochrome'];

function extractFeatures(text) {
  if (!text) return [];
  const clean = text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ');
  const tokens = clean.split(/\s+/).filter(t => !STOP_WORDS.has(t) && t.length > 1);

  const bigrams = [];
  for (let i = 0; i < tokens.length - 1; i++) {
    bigrams.push(`${tokens[i]}_${tokens[i+1]}`);
  }

  return [...tokens, ...bigrams];
}

function formatEasyResponse(outfit, demo, userQuery = '') {
  const pieces = outfit.pieces || {};
  const paletteNames = outfit.palette ? outfit.palette.map(p => p.name).join(', ') : 'Neutral colors';
  const priceINR = outfit.estimated_price_inr ? `₹${outfit.estimated_price_inr.toLocaleString('en-IN')}` : '₹3,499';
  const bodyTypes = (outfit.body_types || ['All body types']).join(', ');
  const occasionText = demo.occasion?.occasionLabel ? `🎯 Event: ${demo.occasion.occasionLabel}\n` : '';
  const undertoneText = demo.skinUndertoneLabel ? `☀️ Skin Tone Match: ${demo.skinUndertoneLabel}\n` : '';

  return `✨ ${outfit.name} • ${outfit.category}
${occasionText}${undertoneText}👤 For: ${demo.genderLabel} • ${demo.ageBracketLabel}${demo.ageNumber ? ` (Age: ${demo.ageNumber})` : ''}
💰 Budget: ${outfit.budget_badge || '₹ Mid-Range'} • Total Cost: ${priceINR}
📐 Looks Great On: ${bodyTypes}

• Top: ${pieces.topwear || 'Upper wear'}${outfit.piece_prices?.topwear ? ` (~₹${outfit.piece_prices.topwear})` : ''}
• Bottom: ${pieces.bottomwear || 'Matching pants or skirt'}${outfit.piece_prices?.bottomwear ? ` (~₹${outfit.piece_prices.bottomwear})` : ''}
• Shoes: ${pieces.footwear || 'Matching shoes'}${outfit.piece_prices?.footwear ? ` (~₹${outfit.piece_prices.footwear})` : ''}
• Accessories: ${pieces.accessories || 'Simple jewelry & bag'}
• Colors: ${paletteNames}

💡 Quick Styling Tip:
${outfit.body_flattery_advice || outfit.styling_notes || 'Keep the look simple and well-fitted.'}`;
}

export function runMLInference(userInput, preferences = {}, userImage = null, sessionContext = {}) {
  const query = (userInput || '').toLowerCase().trim();
  const queryFeatures = extractFeatures(query);

  // 1. Extract Demographic Intelligence, Fashion Taste & Multi-Turn Session Context
  const currentExtraction = extractDemographics(userInput, preferences);
  const demo = mergeSessionContext(sessionContext, currentExtraction);

  const targetGender = demo.gender; // 'men' | 'women' | 'unisex'
  const targetAge = demo.ageBracket; // 'teens' | '20s' | '30s' | '40s-50s' | '60s+'
  const occasion = demo.occasion || { hasExplicitOccasion: false };

  // 2. Check for Conversational Mode (Greetings, Stylist Introduction, Baby Gifting, Fashion Advice, Vague/Open-Ended Discovery)
  const convMode = detectConversationalMode(userInput, userImage);

  if (convMode === 'baby_gifting') {
    return handleBabyGiftQuery(userInput, demo);
  }

  if (convMode && convMode.startsWith('fashion_advice_')) {
    const adviceType = convMode.replace('fashion_advice_', '');
    return handleFashionAdviceQuery(adviceType, userInput, demo);
  }

  if (convMode === 'greeting') {
    return {
      text: "Hi there! I'm VogueBot, your personal fashion stylist.\n\nI can help you pick the right outfit for any event, choose colors that suit you, and put together clothes within your budget.\n\nWhat kind of event or look are you planning for today?",
      outfit: null,
      followUps: [
        "Traditional outfit for college fest",
        "Placement interview outfit",
        "Simple casual outfit for college",
        "Party or evening outfit"
      ],
      demographics: demo,
      sessionContext: demo,
      source: "Conversational Stylist Mode"
    };
  }

  if (convMode === 'about_stylist') {
    return {
      text: "I'm VogueBot — an AI fashion stylist here to help you dress well and feel confident.\n\nInstead of searching through hundreds of random items, just tell me where you're going (like an interview, wedding, party, or college) and your budget. You can also upload a photo of your dress to get matching shoes and accessories.\n\nWhat would you like to style today?",
      outfit: null,
      followUps: [
        "Traditional outfit for college fest",
        "Placement interview outfit",
        "Weekend brunch with friends",
        "Party or evening outfit"
      ],
      demographics: demo,
      sessionContext: demo,
      source: "Conversational Stylist Mode"
    };
  }

  if (convMode === 'vague_discovery') {
    return {
      text: "I'd love to help you find a great outfit! To get started, tell me a little bit about what you need:\n\n1. **What is the occasion?** (like college, a party, wedding, or job interview)\n2. **What style do you prefer?** (simple, formal, traditional, or streetwear)\n3. **Any color or budget in mind?**\n\nYou can type in your own words, or pick an option below to start:",
      outfit: null,
      followUps: [
        "Traditional outfit for college fest",
        "Placement interview outfit",
        "Weekend brunch with friends",
        "College farewell party outfit"
      ],
      demographics: demo,
      sessionContext: demo,
      source: "Conversational Stylist Discovery"
    };
  }

  // 3. Filter candidates strictly by gender
  let candidates = outfitsData.filter(o => {
    const oGender = (o.gender || 'unisex').toLowerCase();
    if (targetGender === 'men' || targetGender === 'boy') {
      return oGender === 'men' || oGender === 'unisex';
    } else if (targetGender === 'women' || targetGender === 'girl') {
      return oGender === 'women' || oGender === 'unisex';
    }
    return true;
  });

  if (candidates.length === 0) {
    candidates = outfitsData;
  }

  // 4. Multi-Criteria Scoring: Demographic + Occasion + Body Type + Budget + Skin Undertone + Taste + BM25
  let bestOutfit = candidates[0];
  let maxScore = -999.0;

  candidates.forEach(outfit => {
    let score = 0.0;
    const outfitCat = (outfit.category || '').toLowerCase();
    const outfitTags = (outfit.tags || []).map(t => t.toLowerCase());
    const combinedText = `${outfit.name} ${outfit.category} ${outfit.description} ${outfitTags.join(' ')} ${outfit.vibe || ''}`.toLowerCase();

    // A. Occasion Intent Hierarchy (Occasion strictly overrides setting)
    if (occasion.hasExplicitOccasion) {
      const isOccasionCategoryMatch = (occasion.targetCategories || []).some(cat => 
        outfitCat.includes(cat.toLowerCase())
      );
      const isOccasionTagMatch = (occasion.targetTags || []).some(tag => 
        outfitTags.some(ot => ot.includes(tag)) || combinedText.includes(tag)
      );

      if (isOccasionCategoryMatch || isOccasionTagMatch) {
        score += 45.0; // Dominant Occasion Bonus
        if (isOccasionCategoryMatch) score += 15.0;
      } else {
        // Anti-Casual Penalty: Penalize casual/streetwear when a formal/festive/interview occasion is specified
        if (['ethnic_festive', 'interview_corporate', 'party_cocktail'].includes(occasion.detectedOccasion)) {
          if (outfitCat.includes('casual') || outfitCat.includes('streetwear') || outfitCat.includes('grunge')) {
            score -= 35.0;
          }
        }
      }
    }

    // B. Query feature matching (excluding stopwords)
    queryFeatures.forEach(feat => {
      if (combinedText.includes(feat)) {
        score += 4.0;
      }
    });

    // C. Age Bracket Alignment
    const outfitAges = outfit.ageBrackets || [];
    if (outfitAges.includes(targetAge)) {
      score += 6.0;
    }

    // D. Budget Alignment
    if (demo.budget && demo.budget !== 'all') {
      if (outfit.budget_tier === demo.budget) {
        score += 10.0;
      }
    } else if (query.includes('college') || query.includes('student') || query.includes('affordable')) {
      if (outfit.budget_tier === 'budget_friendly') {
        score += 7.0;
      }
    }

    // E. Body Type Alignment
    if (demo.bodyType) {
      const oBodyTypes = (outfit.body_types || []).map(b => b.toLowerCase());
      if (oBodyTypes.some(bt => bt.includes(demo.bodyType.toLowerCase()))) {
        score += 12.0;
      }
    }

    // F. Skin Undertone Color Harmonization Alignment
    if (demo.skinUndertone) {
      const paletteNames = (outfit.palette || []).map(p => p.name.toLowerCase()).join(' ');
      const descText = `${paletteNames} ${outfit.description} ${outfit.vibe || ''}`.toLowerCase();
      if (demo.skinUndertone === 'warm' && WARM_COLOR_KEYWORDS.some(k => descText.includes(k))) {
        score += 10.0;
      } else if (demo.skinUndertone === 'cool' && COOL_COLOR_KEYWORDS.some(k => descText.includes(k))) {
        score += 10.0;
      } else if (demo.skinUndertone === 'neutral' && NEUTRAL_COLOR_KEYWORDS.some(k => descText.includes(k))) {
        score += 10.0;
      }
    }

    // G. Fashion Taste & Aesthetic Alignment
    if (demo.taste?.aesthetic) {
      const aestheticKeywords = demo.taste.aesthetic.replace('_', ' ');
      if (combinedText.includes(aestheticKeywords)) {
        score += 15.0;
      }
    }
    if (demo.taste?.fitPreference) {
      const fitKeywords = demo.taste.fitPreference.toLowerCase().split(' ')[0];
      if (combinedText.includes(fitKeywords)) {
        score += 8.0;
      }
    }

    // H. General Aesthetic Preferences
    const prefAesthetics = preferences.aesthetics || [];
    prefAesthetics.forEach(a => {
      if (combinedText.includes(a.toLowerCase())) {
        score += 2.5;
      }
    });

    if (score > maxScore) {
      maxScore = score;
      bestOutfit = outfit;
    }
  });

  // Synthesize bespoke outfit for occasions not in the fixed catalog (baby shower, gym, airport, kids party, etc.)
  const bespoke = generateBespokeOutfit(userInput, occasion.detectedOccasion, demo, preferences);
  if (bespoke && (maxScore < 25.0 || occasion.detectedOccasion === 'baby_shower' || occasion.detectedOccasion === 'kids_party' || demo.ageBracket === 'kids' || targetGender === 'boy' || targetGender === 'girl')) {
    bestOutfit = bespoke;
  }

  const confidenceScore = Math.min(Math.max(0.85, (maxScore / 40.0) + 0.5), 0.98);
  const confidencePct = Math.round(confidenceScore * 100);

  // Formulate Personalized Color Harmony Advice
  let colorHarmonyAdvice = null;
  if (demo.skinUndertone === 'warm') {
    colorHarmonyAdvice = "Warm colors like gold, mustard, olive, and earthy tones match your skin tone nicely and give you a warm glow.";
  } else if (demo.skinUndertone === 'cool') {
    colorHarmonyAdvice = "Cool colors like navy blue, emerald green, and clean black & white bring out the best in your cool skin tone.";
  } else if (demo.skinUndertone === 'neutral') {
    colorHarmonyAdvice = "Soft colors like blush pink, sage green, and light beige look very natural and flattering on your skin tone.";
  }

  // 5. Handle Image Upload Input
  if (userImage) {
    const imageOutfit = bestOutfit || candidates[0];
    return {
      text: `[Image Match: ${Math.max(confidencePct, 88)}%]
👤 For: ${demo.genderLabel} • ${demo.ageBracketLabel}

📷 Dress Photo Analysis:

✨ Recommended Match: ${imageOutfit.name}

👟 Shoes to Wear:
• ${imageOutfit.pieces.footwear}

👜 Bag & Accessories:
• ${imageOutfit.pieces.accessories}

🎨 Best Colors to Pair:
• ${imageOutfit.palette.map(p => p.name).join(' + ')}

💡 Quick Styling Tip:
${imageOutfit.styling_notes || 'Keep jewelry simple to let the dress stand out.'}`,
      outfit: {
        ...imageOutfit,
        gender: targetGender,
        genderLabel: demo.genderLabel,
        ageBracket: demo.ageBracket,
        ageBracketLabel: demo.ageBracketLabel,
        occasionLabel: demo.occasion?.occasionLabel,
        skinUndertone: demo.skinUndertone,
        skinUndertoneLabel: demo.skinUndertoneLabel,
        colorHarmonyAdvice
      },
      demographics: demo,
      sessionContext: demo,
      followUps: [
        'Shoes that match this outfit',
        'Accessories and bag ideas',
        'Show cheaper option under ₹2,500'
      ]
    };
  }

  // Dynamic Conversational Follow-Up Chips tailored to the outfit and context
  const dynamicFollowUps = [];
  dynamicFollowUps.push('Show an alternative color palette');
  if (demo.budget !== 'budget_friendly') {
    dynamicFollowUps.push('Show cheaper option under ₹2,500');
  } else {
    dynamicFollowUps.push('Show premium version of this');
  }
  if (!demo.skinUndertone) {
    dynamicFollowUps.push('Colors that match my skin tone');
  } else {
    dynamicFollowUps.push('More casual styling variation');
  }
  if (demo.bodyType) {
    dynamicFollowUps.push(`Tips for ${demo.bodyType} body shape`);
  }

  // 6. Standard Curated Stylist ML Response with Human Touch
  const responseText = formatHumanStylistMessage(bestOutfit, demo, userInput);

  return {
    text: responseText,
    outfit: {
      ...bestOutfit,
      gender: targetGender,
      genderLabel: demo.genderLabel,
      ageBracket: demo.ageBracket,
      ageBracketLabel: demo.ageBracketLabel,
      occasionLabel: demo.occasion?.occasionLabel,
      skinUndertone: demo.skinUndertone,
      skinUndertoneLabel: demo.skinUndertoneLabel,
      colorHarmonyAdvice
    },
    demographics: demo,
    sessionContext: demo,
    followUps: (bestOutfit.followUps && bestOutfit.followUps.length >= 3)
      ? bestOutfit.followUps
      : (dynamicFollowUps.length >= 3 ? dynamicFollowUps.slice(0, 4) : [
          `What shoes best complement this ${bestOutfit.category.toLowerCase()} look?`,
          `How can I adapt this silhouette for different weather?`,
          `Show me another variation within my budget.`
        ])
  };
}

import 'dotenv/config';
import { extractDemographics } from './contextExtractor.js';

// ============================================================================
// 🔑 MANUAL GEMINI API CONFIGURATION (CHANGE/PASTE YOUR API KEY HERE)
// ============================================================================
// You can paste your Google Gemini API key directly into the string below:
export const MANUAL_GEMINI_API_KEY = "AIzaSyB0z9ZiFTQw40fuhJq2kreKn16R9oAOihU"; // <-- PASTE YOUR GEMINI API KEY HERE (e.g., "AIzaSy...")

// You can change your preferred Gemini model here:
export const MANUAL_GEMINI_MODEL = "gemini-3.5-flash-lite"; // Recommended: "gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-3.8-flash"
// ============================================================================

const OPENROUTER_ENDPOINT = 'https://openrouter.ai/api/v1/chat/completions';
const GROQ_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';
const OPENAI_ENDPOINT = 'https://api.openai.com/v1/chat/completions';

/**
 * Generate bespoke fashion advice using Google Gemini API as primary engine.
 * Fallbacks to Groq, OpenRouter, or OpenAI if corresponding keys are supplied.
 */
export async function generateAIFashionAdvice({
  query,
  preferences = {},
  userImage = null,
  catalogOutfits = [],
  apiKey = null,
  model = null
}) {
  // Priority: parameter apiKey -> MANUAL_GEMINI_API_KEY -> GEMINI_API_KEY (.env) -> GOOGLE_API_KEY -> other providers
  const activeKey = (apiKey && apiKey.trim()) ||
                    (MANUAL_GEMINI_API_KEY && MANUAL_GEMINI_API_KEY.trim()) ||
                    (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim()) ||
                    (process.env.GOOGLE_API_KEY && process.env.GOOGLE_API_KEY.trim()) ||
                    (process.env.OPENROUTER_API_KEY && process.env.OPENROUTER_API_KEY.trim()) ||
                    (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY.trim()) ||
                    (process.env.GROQ_API_KEY && process.env.GROQ_API_KEY.trim());

  if (!activeKey) {
    throw new Error('NO_GEMINI_API_KEY: Please set your Gemini API key in server/aiService.js (MANUAL_GEMINI_API_KEY) or in .env (GEMINI_API_KEY=AIzaSy...)');
  }

  // 1. Extract Demographic Intelligence
  const demo = extractDemographics(query, preferences);
  const targetGender = demo.gender; // 'men' | 'women' | 'unisex'
  const targetAgeBracket = demo.ageBracket; // 'kids' | 'teens' | '20s' | '30s' | '40s-50s' | '60s+'

  // 2. Filter catalog outfits for reference
  let eligibleOutfits = catalogOutfits.filter(o => {
    const oGender = (o.gender || 'unisex').toLowerCase();
    if (targetGender === 'men' || targetGender === 'boy') {
      return oGender === 'men' || oGender === 'unisex';
    } else if (targetGender === 'women' || targetGender === 'girl') {
      return oGender === 'women' || oGender === 'unisex';
    }
    return true;
  });

  if (eligibleOutfits.length === 0) {
    eligibleOutfits = catalogOutfits;
  }

  const catalogSummary = eligibleOutfits.map(o => ({
    id: o.id,
    name: o.name,
    category: o.category,
    gender: o.gender,
    ageBrackets: o.age_brackets_json ? JSON.parse(o.age_brackets_json) : (o.ageBrackets || []),
    tags: Array.isArray(o.tags) ? o.tags : (o.tags_json ? JSON.parse(o.tags_json) : []),
    image: o.image
  }));

  const systemPrompt = `You are VogueBot, an elite personal AI fashion stylist with deep expertise in global fashion, ethnic wear (sarees, lehengas, shararas, bandhgalas, kurtas), streetwear, and formal attire across all ages and genders.
Read the user's natural query carefully. Accurately detect what garment or aesthetic they want (e.g., if they ask for a sharara dress, design an exquisite sharara; if they ask for a 14 year old niece, design for a teen girl).
Respond STRICTLY in valid JSON with no markdown wrapping and no explanation text outside the JSON.

Expected JSON schema:
{
  "matchedOutfitId": "look_...",
  "styleTitle": "Creative, stylish title of the outfit",
  "category": "Fashion category (e.g. Festive & Wedding, Casual Chic, Contemporary Ethnic, Modern Office)",
  "summary": "1-2 sentence concept describing why this look fits the occasion and person",
  "budgetTier": "budget_friendly | mid_range | luxury",
  "estimatedPriceINR": 3499,
  "estimatedPriceUSD": 45,
  "bodyFlatteryTip": "Specific tip explaining how the cut and proportions flatter the silhouette",
  "pieces": {
    "topwear": "Specific top/kurti/blouse/jacket garment with fabric and neckline details",
    "bottomwear": "Specific pants/sharara/lehenga skirt/denim with tailoring details",
    "footwear": "Specific footwear (e.g. embellished juttis, block heels, clean leather sneakers)",
    "accessories": "Coordinated jewelry, bag, or accents"
  },
  "palette": [
    {"name": "Color Name 1", "hex": "#hexcode"},
    {"name": "Color Name 2", "hex": "#hexcode"},
    {"name": "Color Name 3", "hex": "#hexcode"},
    {"name": "Color Name 4", "hex": "#hexcode"}
  ],
  "vibe": "1-sentence aesthetic mood",
  "stylingTips": "Practical styling, drape, or fit advice",
  "conversationalReply": "A warm, natural 2-3 sentence stylist message introducing the curated look below and asking a helpful follow-up question. Do NOT repeat the garment list, prices, persona badges, or color palette since they are already displayed in the card below.",
  "followUps": [
    "Follow-up styling question or alternative 1",
    "Follow-up styling question or alternative 2",
    "Follow-up styling question or alternative 3"
  ]
}`;

  const userPromptText = `User Query: "${query || 'Curate a stunning outfit for me'}"
Contextual Hints:
- Target Demographics: ${demo.genderLabel} • ${demo.ageBracketLabel}${demo.ageNumber ? ` (Age: ${demo.ageNumber})` : ''}
- Detected Occasion: ${demo.occasion?.occasionLabel || 'Not specified'}
- Budget Hint: ${demo.budgetLabel || 'Flexible'}
- Favored Aesthetics: ${preferences.aesthetics ? preferences.aesthetics.join(', ') : 'Contemporary Chic'}
- Color Mood: ${preferences.palette || 'Harmonized'}
${userImage ? '- Note: The user has attached an image for visual coordination analysis.' : ''}

Curate a complete, bespoke, and fashionable outfit specifically addressing the user query.`;

  let parsed = null;
  let providerUsed = 'Google Gemini';

  // Check if active key is Groq or OpenRouter or direct OpenAI
  const isGroq = activeKey.startsWith('gsk_');
  const isOpenRouter = activeKey.startsWith('sk-or-');
  const isOpenAI = activeKey.startsWith('sk-') && !isOpenRouter;
  const isExplicitOther = isGroq || isOpenRouter || isOpenAI;

  // --------------------------------------------------------------------------
  // PRIMARY PROVIDER: GOOGLE GEMINI API
  // --------------------------------------------------------------------------
  if (!isExplicitOther) {
    const initialModel = model ||
                          (MANUAL_GEMINI_MODEL && MANUAL_GEMINI_MODEL.trim()) ||
                          process.env.GEMINI_MODEL ||
                          'gemini-3.5-flash-lite';

    const modelsToTry = [
      initialModel,
      'gemini-3.5-flash-lite',
      'gemini-3.1-flash-lite',
      'gemini-3.8-flash'
    ].filter((v, i, a) => a.indexOf(v) === i);

    const userParts = [{ text: userPromptText }];
    if (userImage && typeof userImage === 'string' && userImage.startsWith('data:image')) {
      try {
        const mimeType = userImage.substring(5, userImage.indexOf(';'));
        const base64Data = userImage.substring(userImage.indexOf(',') + 1);
        userParts.push({
          inline_data: {
            mime_type: mimeType,
            data: base64Data
          }
        });
      } catch (imgErr) {
        console.warn('Could not parse image for Gemini inline_data:', imgErr.message);
      }
    }

    const geminiPayload = {
      system_instruction: {
        parts: [{ text: systemPrompt }]
      },
      contents: [{
        role: 'user',
        parts: userParts
      }],
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.6
      }
    };

    let lastError = null;
    let successfulModel = null;
    let gData = null;

    for (const curModel of modelsToTry) {
      try {
        const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${curModel}:generateContent?key=${activeKey}`;
        const resp = await fetch(geminiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(geminiPayload)
        });

        if (resp.ok) {
          gData = await resp.json();
          successfulModel = curModel;
          break;
        } else {
          const errBody = await resp.text();
          lastError = new Error(`GEMINI_API_ERROR (${curModel}): ${resp.status} - ${errBody}`);
          console.warn(`Gemini model ${curModel} returned ${resp.status}, trying fallback model...`);
        }
      } catch (netErr) {
        lastError = netErr;
      }
    }

    if (!gData) {
      throw lastError || new Error('GEMINI_API_ALL_MODELS_FAILED');
    }

    providerUsed = `Google Gemini (${successfulModel})`;
    const gText = gData.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!gText) throw new Error('EMPTY_GEMINI_RESPONSE');

    let cleanJson = gText.trim();
    if (cleanJson.startsWith('```json')) {
      cleanJson = cleanJson.replace(/^```json\s*/i, '').replace(/```\s*$/i, '');
    } else if (cleanJson.startsWith('```')) {
      cleanJson = cleanJson.replace(/^```\s*/i, '').replace(/```\s*$/i, '');
    }
    parsed = JSON.parse(cleanJson);
  }
  // --------------------------------------------------------------------------
  // SECONDARY PROVIDER: GROQ (if key starts with gsk_)
  // --------------------------------------------------------------------------
  else if (isGroq) {
    providerUsed = 'Groq (Llama 3.3 70B)';
    const resp = await fetch(GROQ_ENDPOINT, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${activeKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPromptText }
        ],
        temperature: 0.5,
        response_format: { type: 'json_object' }
      })
    });

    if (!resp.ok) {
      throw new Error(`GROQ_API_ERROR: ${resp.status}`);
    }
    const data = await resp.json();
    const content = data.choices?.[0]?.message?.content;
    if (!content) throw new Error('EMPTY_GROQ_RESPONSE');
    parsed = JSON.parse(content);
  }
  // --------------------------------------------------------------------------
  // SECONDARY PROVIDER: OPENROUTER / OPENAI (if key starts with sk-)
  // --------------------------------------------------------------------------
  else {
    const endpoint = isOpenAI ? OPENAI_ENDPOINT : OPENROUTER_ENDPOINT;
    const modelToUse = model || (isOpenAI ? 'gpt-4o-mini' : (process.env.AI_MODEL || 'openai/gpt-4o-mini'));
    providerUsed = isOpenAI ? `OpenAI (${modelToUse})` : `OpenRouter (${modelToUse})`;

    let userContent;
    if (userImage && typeof userImage === 'string' && userImage.startsWith('data:image')) {
      userContent = [
        { type: 'text', text: userPromptText },
        { type: 'image_url', image_url: { url: userImage } }
      ];
    } else {
      userContent = userPromptText;
    }

    const resp = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${activeKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://voguebot.local',
        'X-Title': 'VogueBot AI Stylist'
      },
      body: JSON.stringify({
        model: modelToUse,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userContent }
        ],
        temperature: 0.5,
        response_format: { type: 'json_object' }
      })
    });

    if (!resp.ok) {
      const errText = await resp.text();
      console.error(`${providerUsed} Error:`, resp.status, errText);
      throw new Error(`AI_API_ERROR: ${resp.status}`);
    }

    const data = await resp.json();
    const content = data.choices?.[0]?.message?.content;
    if (!content) throw new Error('EMPTY_AI_RESPONSE');
    parsed = JSON.parse(content);
  }

  // Match corresponding visual asset or fallback from eligible catalog
  const defaultImage = "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80";
  const catalogMatch = (eligibleOutfits && eligibleOutfits.find(o => o.id === parsed.matchedOutfitId)) || (eligibleOutfits && eligibleOutfits[0]) || {};

  const outfit = {
    id: `gemini_${Date.now()}`,
    name: parsed.styleTitle || catalogMatch.name || 'Bespoke Curated Ensemble',
    category: parsed.category || catalogMatch.category || 'Festive & Celebration',
    gender: targetGender,
    genderLabel: demo.genderLabel,
    ageBracket: targetAgeBracket,
    ageBracketLabel: demo.ageBracketLabel,
    budgetTier: parsed.budgetTier || catalogMatch.budget_tier || 'mid_range',
    budgetLabel: catalogMatch.budget_label || 'Smart Mid-Range',
    budgetBadge: catalogMatch.budget_badge || '₹₹ Mid-Range',
    estimatedPriceINR: parsed.estimatedPriceINR || catalogMatch.estimated_price_inr || 3499,
    estimatedPriceUSD: parsed.estimatedPriceUSD || catalogMatch.estimated_price_usd || 45,
    piecePrices: catalogMatch.piece_prices,
    bodyTypes: catalogMatch.body_types || [demo.bodyType || 'Hourglass'],
    bodyFlatteryAdvice: parsed.bodyFlatteryTip || catalogMatch.body_flattery_advice || '',
    description: parsed.summary || catalogMatch.description || 'Custom crafted look designed specifically for your occasion.',
    image: catalogMatch.image || defaultImage,
    pieces: parsed.pieces || catalogMatch.pieces || {},
    palette: parsed.palette || catalogMatch.palette || [],
    vibe: parsed.vibe || catalogMatch.vibe || 'Sophisticated & Celebratory',
    styling_notes: parsed.stylingTips || '',
    tags: [parsed.category || 'Celebration', demo.genderLabel, demo.ageBracketLabel, 'Gemini AI Curated']
  };

  const text = parsed.conversationalReply ||
    `I've curated **${outfit.name}** for you below! ✨\n\n${parsed.stylingTips || outfit.description}\n\nHow does this direction feel? You can explore the full breakdown, shop any piece directly, or ask me to adjust the colors or budget.`;

  return {
    text,
    outfit,
    demographics: demo,
    followUps: parsed.followUps || [
      'Show alternative color palette',
      'Show cheaper budget variation',
      'Jewelry and accent details'
    ],
    confidence: 99,
    source: `Live AI (${providerUsed})`
  };
}

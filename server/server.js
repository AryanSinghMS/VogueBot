import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import { initializeDatabase, runQuery, getOne, getAll } from './db.js';
import { generateAIFashionAdvice } from './aiService.js';
import { extractDemographics, mergeSessionContext, detectConversationalMode } from './contextExtractor.js';
import { 
  normalizeFashionQuery, 
  handleBabyGiftQuery, 
  handleFashionAdviceQuery, 
  generateBespokeOutfit, 
  formatHumanStylistMessage 
} from './conversationalEngine.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: '*' }));
app.use(express.json({ limit: '15mb' }));

// Root route: Guide user to frontend or health API
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>VogueBot API Server</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #0f172a; color: #f8fafc; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; }
          .card { background: #1e293b; padding: 2.5rem; border-radius: 16px; border: 1px solid #334155; text-align: center; max-width: 480px; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.5); }
          h1 { color: #f43f5e; margin-bottom: 0.5rem; font-size: 1.75rem; }
          p { color: #94a3b8; line-height: 1.6; margin-bottom: 1.5rem; }
          .btn { display: inline-block; background: linear-gradient(135deg, #e11d48, #be123c); color: white; text-decoration: none; padding: 0.75rem 1.5rem; border-radius: 9999px; font-weight: 600; font-size: 1rem; transition: transform 0.2s; }
          .btn:hover { transform: scale(1.05); }
          .badge { display: inline-block; background: #064e3b; color: #34d399; padding: 0.25rem 0.75rem; border-radius: 9999px; font-size: 0.85rem; font-weight: 500; margin-bottom: 1rem; }
          .api-link { display: block; margin-top: 1rem; color: #64748b; font-size: 0.85rem; text-decoration: none; }
          .api-link:hover { color: #cbd5e1; }
        </style>
      </head>
      <body>
        <div class="card">
          <div class="badge">● Backend Server Online</div>
          <h1>VogueBot REST API</h1>
          <p>You have accessed the backend API server. To use the VogueBot AI Fashion Stylist interface, open the frontend application:</p>
          <a href="http://localhost:5173" class="btn">✨ Open VogueBot Web App</a>
          <a href="/api/health" class="api-link">View /api/health Diagnostics &rarr;</a>
        </div>
      </body>
    </html>
  `);
});

// 1. Health check & system diagnostics
app.get('/api/health', async (req, res) => {
  try {
    const sessionCount = await getOne(`SELECT COUNT(*) as count FROM sessions`);
    const wardrobeCount = await getOne(`SELECT COUNT(*) as count FROM wardrobe`);
    const outfitCount = await getOne(`SELECT COUNT(*) as count FROM outfits`);


    res.json({
      status: 'online',
      service: 'VogueBot Express Backend',
      database: 'SQLite 3 (voguebot.db)',
      aiEngine: {
        configured: Boolean(process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || process.env.OPENROUTER_API_KEY),
        model: process.env.GEMINI_MODEL || 'gemini-2.0-flash',
        provider: 'Google Gemini'
      },
      timestamp: new Date().toISOString(),
      stats: {
        totalSessions: sessionCount?.count || 0,
        savedWardrobe: wardrobeCount?.count || 0,
        catalogOutfits: outfitCount?.count || 0
      }
    });
  } catch (error) {
    res.status(500).json({ status: 'error', error: error.message });
  }
});

// 2. Outfits Catalog Endpoints
app.get('/api/outfits', async (req, res) => {
  try {
    const { category, tag, search } = req.query;
    let sql = `SELECT * FROM outfits`;
    const params = [];

    if (category && category !== 'all') {
      sql += ` WHERE category = ?`;
      params.push(category);
    }

    const rows = await getAll(sql, params);
    
    // Parse JSON fields
    let outfits = rows.map(r => ({
      ...r,
      pieces: JSON.parse(r.pieces_json || '{}'),
      palette: JSON.parse(r.palette_json || '[]'),
      tags: JSON.parse(r.tags_json || '[]')
    }));

    if (tag && tag !== 'all') {
      outfits = outfits.filter(o => o.tags.includes(tag));
    }

    if (search) {
      const q = search.toLowerCase();
      outfits = outfits.filter(o => 
        o.name.toLowerCase().includes(q) ||
        o.category.toLowerCase().includes(q) ||
        o.description.toLowerCase().includes(q)
      );
    }

    res.json(outfits);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/outfits/:id', async (req, res) => {
  try {
    const row = await getOne(`SELECT * FROM outfits WHERE id = ?`, [req.params.id]);
    if (!row) return res.status(404).json({ error: 'Outfit not found' });


    res.json({
      ...row,
      pieces: JSON.parse(row.pieces_json || '{}'),
      palette: JSON.parse(row.palette_json || '[]'),
      tags: JSON.parse(row.tags_json || '[]')
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 3. Styling Sessions Endpoints
app.get('/api/sessions', async (req, res) => {
  try {
    const sessions = await getAll(`SELECT * FROM sessions ORDER BY created_at DESC`);
    
    // For each session, fetch its messages
    const fullSessions = await Promise.all(sessions.map(async s => {
      const msgRows = await getAll(
        `SELECT * FROM messages WHERE session_id = ? ORDER BY created_at ASC`,
        [s.id]
      );
      const messages = msgRows.map(m => ({
        id: m.id,
        sender: m.sender,
        text: m.text,
        userImage: m.user_image,
        outfit: m.outfit_json ? JSON.parse(m.outfit_json) : null,
        followUps: m.follow_ups_json ? JSON.parse(m.follow_ups_json) : [],
        timestamp: new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }));
      return {
        id: s.id,
        title: s.title,
        createdAt: s.created_at,
        context: s.context_json ? JSON.parse(s.context_json) : {},
        messages
      };
    }));

    res.json(fullSessions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/sessions', async (req, res) => {
  try {
    const { id, title, initialMessage } = req.body;
    const sessionId = id || `session_${Date.now()}`;
    const sessionTitle = title || 'Current Styling Session';

    await runQuery(
      `INSERT INTO sessions (id, title) VALUES (?, ?)`,
      [sessionId, sessionTitle]
    );

    if (initialMessage) {
      await runQuery(
        `INSERT INTO messages (id, session_id, sender, text, follow_ups_json) VALUES (?, ?, ?, ?, ?)`,
        [
          initialMessage.id || `msg_${Date.now()}`,
          sessionId,
          initialMessage.sender || 'bot',
          initialMessage.text || 'Welcome to VogueBot.',
          JSON.stringify(initialMessage.followUps || [])
        ]
      );
    }

    res.status(201).json({ id: sessionId, title: sessionTitle, success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/sessions/:id/messages', async (req, res) => {
  try {
    const sessionId = req.params.id;
    const { id, sender, text, userImage, outfit, followUps, newTitle } = req.body;

    const msgId = id || `msg_${Date.now()}`;
    await runQuery(
      `INSERT INTO messages (id, session_id, sender, text, user_image, outfit_json, follow_ups_json)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        msgId,
        sessionId,
        sender || 'user',
        text || '',
        userImage || null,
        outfit ? JSON.stringify(outfit) : null,
        followUps ? JSON.stringify(followUps) : null
      ]
    );

    // Update title if provided
    if (newTitle) {
      await runQuery(`UPDATE sessions SET title = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [newTitle, sessionId]);
    }

    res.status(201).json({ success: true, id: msgId });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/sessions/:id', async (req, res) => {
  try {
    await runQuery(`DELETE FROM messages WHERE session_id = ?`, [req.params.id]);
    await runQuery(`DELETE FROM sessions WHERE id = ?`, [req.params.id]);

    res.json({ success: true, message: 'Session deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 4. Saved Wardrobe Wishlist Endpoints
app.get('/api/wardrobe', async (req, res) => {
  try {
    const rows = await getAll(`SELECT * FROM wardrobe ORDER BY created_at DESC`);
    const items = rows.map(r => ({
      id: r.id,
      name: r.name,
      category: r.category,
      description: r.description,
      image: r.image,
      pieces: JSON.parse(r.pieces_json || '{}'),
      palette: JSON.parse(r.palette_json || '[]'),
      tags: JSON.parse(r.tags_json || '[]'),
      vibe: r.vibe
    }));
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/wardrobe', async (req, res) => {
  try {
    const outfit = req.body;
    if (!outfit || !outfit.id) {
      return res.status(400).json({ error: 'Valid outfit required' });
    }

    // Upsert outfit into wardrobe
    await runQuery(
      `INSERT OR REPLACE INTO wardrobe (id, name, category, description, image, pieces_json, palette_json, tags_json, vibe)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        outfit.id,
        outfit.name,
        outfit.category || 'General',
        outfit.description || '',
        outfit.image || '',
        JSON.stringify(outfit.pieces || {}),
        JSON.stringify(outfit.palette || []),
        JSON.stringify(outfit.tags || []),
        outfit.vibe || ''
      ]
    );

    res.status(201).json({ success: true, id: outfit.id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/wardrobe/:id', async (req, res) => {
  try {
    await runQuery(`DELETE FROM wardrobe WHERE id = ?`, [req.params.id]);

    res.json({ success: true, id: req.params.id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 5. User Style Preferences Endpoints
// 5. User Style Preferences Endpoints
app.get('/api/preferences', async (req, res) => {
  try {
    const pref = await getOne(`SELECT * FROM preferences WHERE id = 'default'`);
    if (!pref) {
      return res.json({
        gender: 'Fluid / All',
        ageBracket: '20s Young Adult / College (20–29)',
        aesthetics: ['Old Money / Quiet Luxury', 'Nordic Minimalist'],
        palette: 'Monochrome (Black, White, Charcoal)'
      });
    }


    res.json({
      gender: pref.gender || 'Fluid / All',
      ageBracket: pref.age_bracket || '20s Young Adult / College (20–29)',
      aesthetics: JSON.parse(pref.aesthetics_json || '[]'),
      palette: pref.palette
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/preferences', async (req, res) => {
  try {
    const { gender, ageBracket, aesthetics, palette } = req.body;
    await runQuery(
      `INSERT OR REPLACE INTO preferences (id, gender, age_bracket, aesthetics_json, palette, updated_at)
       VALUES ('default', ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
      [
        gender || 'Fluid / All',
        ageBracket || '20s Young Adult / College (20–29)',
        JSON.stringify(aesthetics || []),
        palette || 'Monochrome (Black, White, Charcoal)'
      ]
    );

    res.json({ success: true, preferences: req.body });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 6. Conversational AI Fashion Stylist Recommendation Endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { message, preferences = {}, userImage = null, apiKey = null, model = null, sessionId = null, sessionContext = {} } = req.body;
    const query = message || '';

    // Query all catalog outfits with gender and age brackets
    const rows = await getAll(`SELECT * FROM outfits`);
    const outfits = rows.map(r => ({
      ...r,
      gender: r.gender || 'unisex',
      ageBrackets: r.age_brackets_json ? JSON.parse(r.age_brackets_json) : ['teens', '20s', '30s', '40s-50s', '60s+'],
      pieces: JSON.parse(r.pieces_json || '{}'),
      palette: JSON.parse(r.palette_json || '[]'),
      tags: JSON.parse(r.tags_json || '[]')
    }));

    // Extract demographics and merge with multi-turn session context
    const currentExtraction = extractDemographics(query, preferences);
    const demo = mergeSessionContext(sessionContext, currentExtraction);

    // Conversational Stylist Routing
    const convMode = detectConversationalMode(query, userImage);

    if (convMode === 'baby_gifting') {
      if (sessionId) {
        try {
          await runQuery('UPDATE sessions SET context_json = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [JSON.stringify(demo), sessionId]);
        } catch (e) {}
      }
      return res.json(handleBabyGiftQuery(query, demo));
    }

    if (convMode && convMode.startsWith('fashion_advice_')) {
      const adviceType = convMode.replace('fashion_advice_', '');
      if (sessionId) {
        try {
          await runQuery('UPDATE sessions SET context_json = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [JSON.stringify(demo), sessionId]);
        } catch (e) {}
      }
      return res.json(handleFashionAdviceQuery(adviceType, query, demo));
    }

    if (convMode === 'greeting') {
      if (sessionId) {
        try {
          await runQuery('UPDATE sessions SET context_json = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [JSON.stringify(demo), sessionId]);
        } catch (e) {}
      }
      return res.json({
        text: "Hi there! I'm VogueBot, your personal fashion stylist.\n\nI can help you pick the right outfit for any event, choose colors that suit you, and put together clothes within your budget.\n\nWhat kind of event or look are you planning for today?",
        outfit: null,
        demographics: demo,
        sessionContext: demo,
        followUps: [
          "Traditional outfit for college fest",
          "Placement interview outfit",
          "Simple casual outfit for college",
          "Party or evening outfit"
        ],
        confidence: 95,
        source: "Conversational Stylist Mode"
      });
    }

    if (convMode === 'about_stylist') {
      if (sessionId) {
        try {
          await runQuery('UPDATE sessions SET context_json = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [JSON.stringify(demo), sessionId]);
        } catch (e) {}
      }
      return res.json({
        text: "I'm VogueBot — an AI fashion stylist here to help you dress well and feel confident.\n\nTell me where you're going (like an interview, wedding, party, or college) and your budget. You can also upload a photo of your dress to get matching shoes and accessories.\n\nWhat would you like to style today?",
        outfit: null,
        demographics: demo,
        sessionContext: demo,
        followUps: [
          "Traditional outfit for college fest",
          "Placement interview outfit",
          "Weekend brunch with friends",
          "Party or evening outfit"
        ],
        confidence: 95,
        source: "Conversational Stylist Mode"
      });
    }

    if (convMode === 'vague_discovery') {
      if (sessionId) {
        try {
          await runQuery('UPDATE sessions SET context_json = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [JSON.stringify(demo), sessionId]);
        } catch (e) {}
      }
      return res.json({
        text: "I'd love to help you find a great outfit! To get started, tell me a little bit about what you need:\n\n1. **What is the occasion?** (like college, a party, wedding, or job interview)\n2. **What style do you prefer?** (simple, formal, traditional, or streetwear)\n3. **Any color or budget in mind?**\n\nYou can type in your own words, or pick an option below to start:",
        outfit: null,
        demographics: demo,
        sessionContext: demo,
        followUps: [
          "Traditional outfit for college fest",
          "Placement interview outfit",
          "Weekend brunch with friends",
          "College farewell party outfit"
        ],
        confidence: 90,
        source: "Conversational Stylist Discovery"
      });
    }

    // 1. Try Live Generative AI (Google Gemini API)
    try {
      const aiResult = await generateAIFashionAdvice({
        query,
        preferences,
        userImage,
        catalogOutfits: outfits,
        apiKey: process.env.GEMINI_API_KEY || apiKey,
        model: process.env.GEMINI_MODEL || model
      });
      console.log(`✨ Generated live Gemini AI styling advice (${aiResult.source}) for query: "${query.substring(0, 30)}..." [${demo.genderLabel} • ${demo.ageBracketLabel}]`);
      return res.json(aiResult);
    } catch (aiErr) {
      console.warn('⚠️ Live Gemini AI fell back to internal catalog engine:', aiErr.message);
    }

    // 2. Fallback: Internal Curated Catalog with Strict Demographic & Occasion Grounding
    const lowerQuery = query.toLowerCase();
    const targetGender = demo.gender;
    const occasion = demo.occasion || { hasExplicitOccasion: false };

    const STOP_WORDS = new Set([
      'a', 'an', 'the', 'in', 'on', 'at', 'to', 'for', 'with', 'and', 'or', 'is', 'are',
      'was', 'were', 'my', 'your', 'i', 'me', 'what', 'should', 'wear', 'how', 'style',
      'look', 'outfit', 'clothes', 'dress', 'please', 'give', 'suggest', 'recommend',
      'show', 'some', 'from', 'can', 'you', 'want', 'need', 'day', 'days', 'event', 'events'
    ]);

    const queryWords = lowerQuery.split(/\s+/).filter(w => !STOP_WORDS.has(w) && w.length > 2);

    // Filter candidates by gender compatibility
    let candidates = outfits.filter(o => {
      const g = (o.gender || 'unisex').toLowerCase();
      if (targetGender === 'men' || targetGender === 'boy') return g === 'men' || g === 'unisex';
      if (targetGender === 'women' || targetGender === 'girl') return g === 'women' || g === 'unisex';
      return true;
    });

    if (candidates.length === 0) candidates = outfits;

    let bestOutfit = candidates[0];
    let maxScore = -999;

    for (const o of candidates) {
      let score = 0;
      const outfitCat = (o.category || '').toLowerCase();
      const outfitTags = (o.tags || []).map(t => String(t).toLowerCase());
      const combinedText = `${o.name} ${o.category} ${o.description} ${outfitTags.join(' ')} ${o.vibe || ''}`.toLowerCase();

      // A. Occasion Intent Hierarchy (Occasion strictly overrides location/setting)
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
          // Anti-Casual Conflict Penalty
          if (['ethnic_festive', 'interview_corporate', 'party_cocktail'].includes(occasion.detectedOccasion)) {
            if (outfitCat.includes('casual') || outfitCat.includes('streetwear') || outfitCat.includes('grunge')) {
              score -= 35.0;
            }
          }
        }
      }

      // B. Keyword matches (excluding stopwords)
      queryWords.forEach(word => {
        if (combinedText.includes(word)) {
          score += 4.0;
        }
      });

      // C. Age bracket bonus
      if (o.ageBrackets && o.ageBrackets.includes(demo.ageBracket)) {
        score += 6.0;
      }

      // D. Budget alignment
      if (demo.budget && demo.budget !== 'all') {
        if (o.budget_tier === demo.budget) {
          score += 8.5;
        }
      } else if (lowerQuery.includes('college') || lowerQuery.includes('student') || lowerQuery.includes('budget')) {
        if (o.budget_tier === 'budget_friendly' || (o.tags && o.tags.includes('₹ Budget Pick'))) {
          score += 7.0;
        }
      }

      // E. Body Type alignment
      if (demo.bodyType) {
        const oBodyTypes = (o.body_types_json ? JSON.parse(o.body_types_json) : (o.body_types || [])).map(b => String(b).toLowerCase());
        if (oBodyTypes.some(bt => bt.includes(demo.bodyType.toLowerCase())) || combinedText.includes(demo.bodyType.toLowerCase())) {
          score += 12.0;
        }
      }

      // F. Skin Undertone Color Harmonization
      if (demo.skinUndertone) {
        const WARM_COLOR_KEYWORDS = ['gold', 'amber', 'mustard', 'olive', 'camel', 'rust', 'terracotta', 'oatmeal', 'cream', 'peach', 'tan', 'cognac', 'bronze', 'warm', 'brown', 'khaki', 'earth', 'emerald'];
        const COOL_COLOR_KEYWORDS = ['sapphire', 'navy', 'cobalt', 'ruby', 'silver', 'grey', 'gray', 'charcoal', 'black', 'plum', 'lavender', 'ice', 'white', 'crisp', 'rose', 'burgundy', 'maroon', 'cool', 'velvet'];
        const NEUTRAL_COLOR_KEYWORDS = ['blush', 'sage', 'teal', 'taupe', 'dusty', 'champagne', 'mauve', 'ivory', 'pewter', 'jade', 'neutral', 'monochrome'];

        const paletteNames = (o.palette || []).map(p => p.name.toLowerCase()).join(' ');
        const descText = `${paletteNames} ${o.description} ${o.vibe || ''}`.toLowerCase();
        if (demo.skinUndertone === 'warm' && WARM_COLOR_KEYWORDS.some(k => descText.includes(k))) {
          score += 10.0;
        } else if (demo.skinUndertone === 'cool' && COOL_COLOR_KEYWORDS.some(k => descText.includes(k))) {
          score += 10.0;
        } else if (demo.skinUndertone === 'neutral' && NEUTRAL_COLOR_KEYWORDS.some(k => descText.includes(k))) {
          score += 10.0;
        }
      }

      // G. Aesthetic matching
      if (preferences.aesthetics && Array.isArray(preferences.aesthetics)) {
        preferences.aesthetics.forEach(a => {
          if (combinedText.includes(a.toLowerCase())) score += 2.5;
        });
      }

      if (score > maxScore) {
        maxScore = score;
        bestOutfit = o;
      }
    }

    // Synthesize bespoke outfit for occasions not in the fixed catalog (baby shower, gym, airport, kids party, etc.)
    const bespoke = generateBespokeOutfit(query, occasion.detectedOccasion, demo, preferences);
    if (bespoke && (maxScore < 25.0 || occasion.detectedOccasion === 'baby_shower' || occasion.detectedOccasion === 'kids_party' || demo.ageBracket === 'kids' || targetGender === 'boy' || targetGender === 'girl')) {
      bestOutfit = bespoke;
    }

    const confidence = Math.min(99, Math.max(85, 88 + Math.round(maxScore)));
    const paletteNames = bestOutfit.palette ? bestOutfit.palette.map(p => p.name).join(', ') : 'Neutral colors';

    let colorHarmonyAdvice = null;
    if (demo.skinUndertone === 'warm') {
      colorHarmonyAdvice = "Warm colors like gold, mustard, olive, and earthy tones match your skin tone nicely and give you a warm glow.";
    } else if (demo.skinUndertone === 'cool') {
      colorHarmonyAdvice = "Cool colors like navy blue, emerald green, and clean black & white bring out the best in your cool skin tone.";
    } else if (demo.skinUndertone === 'neutral') {
      colorHarmonyAdvice = "Soft colors like blush pink, sage green, and light beige look very natural and flattering on your skin tone.";
    }

    const occasionText = demo.occasion?.occasionLabel ? `🎯 Event: ${demo.occasion.occasionLabel}\n` : '';
    const undertoneText = demo.skinUndertoneLabel ? `☀️ Skin Tone Match: ${demo.skinUndertoneLabel}\n` : '';

    const responseText = formatHumanStylistMessage(bestOutfit, demo, query);

    if (sessionId) {
      try {
        await runQuery('UPDATE sessions SET context_json = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [JSON.stringify(demo), sessionId]);
      } catch (e) {}
    }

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

    const followUpsToReturn = (bestOutfit.followUps && bestOutfit.followUps.length >= 3)
      ? bestOutfit.followUps
      : (dynamicFollowUps.length >= 3 ? dynamicFollowUps.slice(0, 4) : [
          `Show footwear alternatives for ${bestOutfit.name}`,
          `Accessories pairing in gold`,
          `Alternative casual styling`
        ]);

    res.json({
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
      followUps: followUpsToReturn,
      confidence,
      source: 'Curated Knowledge Base Engine'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Start Express Server
async function startServer() {
  await initializeDatabase();
  app.listen(PORT, () => {
    console.log(`\n======================================================`);
    console.log(`🚀 VogueBot Full-Stack REST API Server`);
    console.log(`📡 URL: http://localhost:${PORT}`);
    console.log(`📦 Database: SQLite (server/voguebot.db)`);
    console.log(`⚡ Endpoints: /api/health, /api/outfits, /api/sessions, /api/wardrobe, /api/chat`);
    console.log(`======================================================\n`);
  });
}

startServer();

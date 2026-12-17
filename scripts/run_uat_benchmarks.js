/**
 * VogueBot Automated User Acceptance Testing (UAT) Suite
 * =======================================================
 * Academic Evaluation Benchmark: 26 Multi-Criteria Fashion Styling Prompts
 * Tests:
 * 1. Semantic Occasion Intent Classification & Typo Tolerance
 * 2. Demographic Alignment (Gender Silhouettes & Age Brackets)
 * 3. Budget Tier Compliance (< ₹2,500, ₹2,500–₹5,999, ₹6,000+)
 * 4. Anatomical Body Silhouette Flattery (Hourglass, Pear, Petite, etc.)
 * 5. Skin Undertone Color Harmonization (Warm, Cool, Neutral)
 * 6. Multi-Turn Conversational Session Memory Persistence
 */

import { runMLInference } from '../src/utils/voguebotMLEngine.js';

const UAT_BENCHMARKS = [
  // --- Group 1: Occasion Intent & Typo Tolerance ---
  {
    id: 'UAT-01',
    category: 'Occasion & Setting Disambiguation',
    prompt: 'college wear for culture event',
    validate: (res) => {
      const isOccasionCorrect = res.demographics.occasion?.detectedOccasion === 'ethnic_festive';
      const isNotCasual = !res.outfit.category.toLowerCase().includes('campus casual');
      return isOccasionCorrect && isNotCasual;
    },
    expected: 'Cultural / Ethnic Festive wear (Occasion overrides College setting)'
  },
  {
    id: 'UAT-02',
    category: 'Occasion & Typo Tolerance',
    prompt: 'cuture college wear',
    validate: (res) => res.demographics.occasion?.detectedOccasion === 'ethnic_festive',
    expected: 'Maps typo "cuture" to Cultural/Festive intent'
  },
  {
    id: 'UAT-03',
    category: 'Occasion & Demographic Alignment',
    prompt: 'campus placement interview outfit for men',
    validate: (res) => {
      return res.demographics.occasion?.detectedOccasion === 'interview_corporate' &&
             res.outfit.gender === 'men';
    },
    expected: 'Corporate Interview / Office suit for Men'
  },
  {
    id: 'UAT-04',
    category: 'Occasion & Demographic Alignment',
    prompt: 'college placement interview outfit for women',
    validate: (res) => {
      return res.demographics.occasion?.detectedOccasion === 'interview_corporate' &&
             res.outfit.gender === 'women';
    },
    expected: 'Corporate Interview / Office set for Women'
  },
  {
    id: 'UAT-05',
    category: 'Everyday Setting Context',
    prompt: 'regular daily college classes casual denim',
    validate: (res) => res.outfit.category.toLowerCase().includes('college') || res.outfit.category.toLowerCase().includes('casual'),
    expected: 'College / Campus Casual'
  },
  {
    id: 'UAT-06',
    category: 'Nightlife & Evening Occasion',
    prompt: 'college farewell party glam outfit',
    validate: (res) => res.demographics.occasion?.detectedOccasion === 'party_cocktail',
    expected: 'Evening Party & Cocktail Glamour'
  },
  {
    id: 'UAT-07',
    category: 'Cultural Celebration',
    prompt: 'traditional day outfit in university campus',
    validate: (res) => res.demographics.occasion?.detectedOccasion === 'ethnic_festive',
    expected: 'Cultural & Traditional Festive Event'
  },
  {
    id: 'UAT-08',
    category: 'Daytime Leisure Occasion',
    prompt: 'outdoor sunday brunch aesthetic with friends',
    validate: (res) => res.outfit.category.toLowerCase().includes('brunch') || res.outfit.category.toLowerCase().includes('casual chic'),
    expected: 'Casual Chic / Brunch'
  },
  {
    id: 'UAT-09',
    category: 'Vacation & Travel Occasion',
    prompt: 'amalfi coast summer holiday beach vacation',
    validate: (res) => res.outfit.category.toLowerCase().includes('resort') || res.outfit.category.toLowerCase().includes('vacation'),
    expected: 'Resort & Vacation Linen'
  },
  {
    id: 'UAT-10',
    category: 'Executive Corporate',
    prompt: 'formal corporate boardroom presentation for executive',
    validate: (res) => res.outfit.category.toLowerCase().includes('corporate') || res.outfit.category.toLowerCase().includes('executive'),
    expected: 'Modern Office / Corporate Tailoring'
  },

  // --- Group 2: Budget Constraint Compliance ---
  {
    id: 'UAT-11',
    category: 'Budget Constraint (< ₹2,500)',
    prompt: 'budget friendly student outfit under 2000',
    validate: (res) => {
      return res.demographics.budget === 'budget_friendly' &&
             (res.outfit.budget_tier === 'budget_friendly' || (res.outfit.estimated_price_inr && res.outfit.estimated_price_inr <= 2500));
    },
    expected: 'Budget-Friendly Tier (< ₹2,500 INR)'
  },
  {
    id: 'UAT-12',
    category: 'Budget Constraint (Luxury ₹6,000+)',
    prompt: 'luxury designer black tie gala tuxedo over 6000',
    validate: (res) => res.demographics.budget === 'luxury',
    expected: 'Premium Luxury Tier (₹6,000+ INR)'
  },
  {
    id: 'UAT-13',
    category: 'Budget Constraint (Mid-Range ₹2,500–₹5,999)',
    prompt: 'smart mid range date night outfit around 3500',
    validate: (res) => res.demographics.budget === 'mid_range',
    expected: 'Smart Mid-Range Tier (₹2,500 – ₹5,999 INR)'
  },
  {
    id: 'UAT-14',
    category: 'Budget & Occasion Pairing',
    prompt: 'affordable interview outfit for college student',
    validate: (res) => {
      const isInterview = res.demographics.occasion?.detectedOccasion === 'interview_corporate';
      const isAffordable = res.outfit.budget_tier === 'budget_friendly' || res.outfit.tags.includes('₹ Budget Pick');
      return isInterview && isAffordable;
    },
    expected: 'Affordable / Budget Interview Set'
  },
  {
    id: 'UAT-15',
    category: 'Budget & Occasion Pairing',
    prompt: 'pocket friendly wedding guest kurta under 2500',
    validate: (res) => {
      return (res.demographics.occasion?.detectedOccasion === 'ethnic_festive' || res.demographics.occasion?.detectedOccasion === 'wedding_reception') &&
             res.outfit.estimated_price_inr <= 2500;
    },
    expected: 'Subtle Royal Nehru Vest & Chino Set (₹2,299 Budget Pick)'
  },

  // --- Group 3: Body Silhouette Flattery ---
  {
    id: 'UAT-16',
    category: 'Body Type Flattery',
    prompt: 'evening cocktail party look for hourglass body type',
    validate: (res) => {
      return res.demographics.bodyType === 'Hourglass' &&
             (res.outfit.body_types || []).includes('Hourglass');
    },
    expected: 'Hourglass Balanced Curves Flattery'
  },
  {
    id: 'UAT-17',
    category: 'Body Type Flattery',
    prompt: 'flattering outfit for pear shape triangle hips',
    validate: (res) => {
      return res.demographics.bodyType === 'Pear' &&
             (res.outfit.body_types || []).includes('Pear');
    },
    expected: 'Pear / Triangle Silhouette Balancing'
  },
  {
    id: 'UAT-18',
    category: 'Body Type Flattery',
    prompt: 'interview formal outfit for petite small frame 5 feet',
    validate: (res) => {
      return res.demographics.bodyType === 'Petite' &&
             (res.outfit.body_types || []).includes('Petite');
    },
    expected: 'Petite Monochromatic Elongation'
  },
  {
    id: 'UAT-19',
    category: 'Body Type Flattery',
    prompt: 'streetwear look for inverted triangle broad athletic shoulders',
    validate: (res) => {
      return res.demographics.bodyType === 'Inverted Triangle' &&
             (res.outfit.body_types || []).includes('Inverted Triangle');
    },
    expected: 'Inverted Triangle Shoulder Softening'
  },
  {
    id: 'UAT-20',
    category: 'Body Type Flattery',
    prompt: 'vintage academia outfit for rectangle slender silhouette',
    validate: (res) => {
      return res.demographics.bodyType === 'Rectangle' &&
             (res.outfit.body_types || []).includes('Rectangle');
    },
    expected: 'Rectangle Textured Layering & Dimension'
  },
  {
    id: 'UAT-21',
    category: 'Body Type Flattery',
    prompt: 'festive ethnic celebration outfit for plus size curvy frame',
    validate: (res) => {
      return res.demographics.bodyType === 'Plus-Size' &&
             (res.outfit.body_types || []).includes('Plus-Size');
    },
    expected: 'Plus-Size Fluid Draping & Tonal Columns'
  },

  // --- Group 4: Skin Undertone Color Harmonization ---
  {
    id: 'UAT-22',
    category: 'Skin Undertone Harmonization',
    prompt: 'festive outfit for warm skin undertone with golden palette',
    validate: (res) => {
      return res.demographics.skinUndertone === 'warm' &&
             Boolean(res.outfit.colorHarmonyAdvice);
    },
    expected: 'Warm Undertone Golden & Earthy Tone Match'
  },
  {
    id: 'UAT-23',
    category: 'Skin Undertone Harmonization',
    prompt: 'evening cocktail party for cool skin undertone jewel tones',
    validate: (res) => {
      return res.demographics.skinUndertone === 'cool' &&
             Boolean(res.outfit.colorHarmonyAdvice);
    },
    expected: 'Cool Undertone Jewel & Contrast Match'
  },
  {
    id: 'UAT-24',
    category: 'Skin Undertone Harmonization',
    prompt: 'minimalist brunch look for neutral skin undertone complexion',
    validate: (res) => {
      return res.demographics.skinUndertone === 'neutral' &&
             Boolean(res.outfit.colorHarmonyAdvice);
    },
    expected: 'Neutral Undertone Balanced Pastel Match'
  },

  // --- Group 5: Multi-Turn Conversational Memory ---
  {
    id: 'UAT-25',
    category: 'Multi-Turn Session Memory',
    isMultiTurn: true,
    turns: [
      { prompt: 'I need an outfit for college cultural festival' },
      { prompt: 'Can you recommend something for an hourglass body type?' }
    ],
    validate: (res) => {
      // Must retain Turn 1 occasion AND gain Turn 2 bodyType
      const hasOccasion = res.demographics.occasion?.detectedOccasion === 'ethnic_festive';
      const hasBodyType = res.demographics.bodyType === 'Hourglass';
      return hasOccasion && hasBodyType;
    },
    expected: 'Retains Cultural Fest occasion + adds Hourglass body type flattery'
  },
  {
    id: 'UAT-26',
    category: 'Multi-Turn Session Memory',
    isMultiTurn: true,
    turns: [
      { prompt: 'Formal campus placement job interview' },
      { prompt: 'Keep it budget friendly under 2500' }
    ],
    validate: (res) => {
      // Must retain Turn 1 occasion (interview) AND gain Turn 2 budget (budget_friendly)
      const hasInterview = res.demographics.occasion?.detectedOccasion === 'interview_corporate';
      const hasBudget = res.demographics.budget === 'budget_friendly';
      return hasInterview && hasBudget;
    },
    expected: 'Retains Placement Interview occasion + adds Budget-Friendly constraint'
  },
  {
    id: 'UAT-27',
    category: 'Children & Kids Party Disambiguation',
    prompt: 'Going attending a kid birth day party what should dress my boy for thst',
    validate: (res) => {
      const isKidParty = res.demographics.occasion?.detectedOccasion === 'kids_party';
      const isBoy = res.demographics.gender === 'boy';
      const isNotTuxedo = !res.outfit.name.toLowerCase().includes('tuxedo');
      const isKidsCategory = res.outfit.category.toLowerCase().includes('kids') || res.outfit.category.toLowerCase().includes('boys');
      return isKidParty && isBoy && isNotTuxedo && isKidsCategory;
    },
    expected: "Kids' Birthday Party & Play celebration (never an adult evening tuxedo)"
  },
  {
    id: 'UAT-28',
    category: 'Kinship & Mature Age Disambiguation (Father / Dad)',
    prompt: 'suggest wedding dress for my dad',
    validate: (res) => {
      const isWedding = res.demographics.occasion?.detectedOccasion === 'wedding_reception';
      const isMen = res.demographics.gender === 'men';
      const isMature = res.demographics.ageBracket === '40s-50s' || res.demographics.ageBracket === '60s+';
      const isNotTeen = !res.outfit.name.toLowerCase().includes('campus');
      return isWedding && isMen && isMature && isNotTeen;
    },
    expected: "Distinguished Wedding wear for Dad (Men, 40s–50s, dignified mature styling)"
  },
  {
    id: 'UAT-29',
    category: 'Kinship & Festive Occasion Disambiguation (Mother / Housewarming Puja)',
    prompt: 'what should my mom wear for griha pravesh puja',
    validate: (res) => {
      const isPuja = res.demographics.occasion?.detectedOccasion === 'family_puja_housewarming';
      const isWomen = res.demographics.gender === 'women';
      const isMature = res.demographics.ageBracket === '40s-50s';
      return isPuja && isWomen && isMature;
    },
    expected: "Traditional Puja attire for Mom (Women, 40s–50s, Auspicious Silk Saree)"
  },
  {
    id: 'UAT-30',
    category: 'Baby Shower & Infant Gift Intent Disambiguation',
    prompt: 'what should i can gift to the baby as cloths',
    validate: (res) => {
      const isBabyAdvice = res.source?.includes('Baby Gifting Advice') || (res.text && (res.text.includes('organic cotton') || res.text.includes('onesie')));
      const givesPracticalTips = res.text?.includes('Cotton') || res.text?.includes('3–6M') || res.text?.includes('swaddle');
      return isBabyAdvice && givesPracticalTips;
    },
    expected: "Expert Baby Gifting Advice (Organic cotton sleepsuits, 3-6M sizing guidance, muslin swaddles)"
  }
];

export function executeAllBenchmarks() {
  console.log('\n========================================================================');
  console.log(`🧪 VOGUEBOT USER ACCEPTANCE TESTING (UAT) BENCHMARK SUITE (${UAT_BENCHMARKS.length} TESTS)`);
  console.log('========================================================================\n');

  let passedCount = 0;
  const results = [];

  const startTime = Date.now();

  UAT_BENCHMARKS.forEach((test, index) => {
    let finalRes = null;
    let turnCount = 1;

    if (test.isMultiTurn) {
      let cumulativeContext = {};
      test.turns.forEach(turn => {
        finalRes = runMLInference(turn.prompt, {}, null, cumulativeContext);
        cumulativeContext = finalRes.sessionContext || {};
      });
      turnCount = test.turns.length;
    } else {
      finalRes = runMLInference(test.prompt, {});
    }

    const passed = test.validate(finalRes);
    if (passed) passedCount++;

    results.push({
      id: test.id,
      category: test.category,
      prompt: test.isMultiTurn ? test.turns.map(t => t.prompt).join(' → ') : test.prompt,
      expected: test.expected,
      matchedOutfit: finalRes.outfit ? finalRes.outfit.name : (finalRes.source || 'Conversational Stylist Advice'),
      matchedCategory: finalRes.outfit ? finalRes.outfit.category : 'Fashion Advice',
      passed
    });

    const statusSymbol = passed ? '✅ PASS' : '❌ FAIL';
    const outfitName = finalRes.outfit ? finalRes.outfit.name : (finalRes.source || 'Conversational Stylist Advice');
    const outfitCategory = finalRes.outfit ? finalRes.outfit.category : 'Expert Advice';
    console.log(`[${test.id}] ${statusSymbol} | ${test.category}`);
    console.log(`       Prompt:   "${test.isMultiTurn ? test.turns.map(t => t.prompt).join(' → ') : test.prompt}"`);
    console.log(`       Outcome:  "${outfitName}" (${outfitCategory})`);
    console.log(`       Expected: ${test.expected}\n`);
  });

  const totalTime = Date.now() - startTime;
  const passRate = ((passedCount / UAT_BENCHMARKS.length) * 100).toFixed(1);

  console.log('========================================================================');
  console.log(`📊 UAT BENCHMARK SUMMARY:`);
  console.log(`   Total Tests Executed:  ${UAT_BENCHMARKS.length}`);
  console.log(`   Passed:                ${passedCount}`);
  console.log(`   Failed:                ${UAT_BENCHMARKS.length - passedCount}`);
  console.log(`   Pass Rate:             ${passRate}%`);
  console.log(`   Total Suite Latency:   ${totalTime}ms (Avg: ${(totalTime / UAT_BENCHMARKS.length).toFixed(1)}ms / test)`);
  console.log('========================================================================\n');

  return {
    total: UAT_BENCHMARKS.length,
    passed: passedCount,
    failed: UAT_BENCHMARKS.length - passedCount,
    passRate: `${passRate}%`,
    totalTimeMs: totalTime,
    results
  };
}

// Auto-run if executed directly via node
if (process.argv[1] && process.argv[1].endsWith('run_uat_benchmarks.js')) {
  executeAllBenchmarks();
}


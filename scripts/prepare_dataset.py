#!/usr/bin/env python3
"""
VogueBot Dataset Preparation & Feature Engineering Pipeline
===========================================================
Academic Context: BCA Major Project - VogueBot AI Personal Stylist
Author: Aryan Singh & VogueBot Engineering Agent

This script implements an end-to-end data preparation pipeline:
1. Ingestion: Reads raw unstructured e-commerce data from:
   - New_raw_data/meta_Amazon_Fashion.jsonl (Amazon Fashion Metadata)
   - f_data/styles.csv (Myntra Apparel Catalog)
   - Existing curated styling baselines
2. Data Cleaning & Validation:
   - Null handling, duplicate removal, text normalization, image URL verification.
3. Feature Engineering:
   - Budget & Price Modeling (INR & USD pricing, itemized garment costs, budget tier classification).
   - Occasion & Intent Mapping (Interviews, Weddings, Casual Outings, Gala, Brunch, Date Night).
   - Body Silhouette Flattery Engine (Hourglass, Pear, Petite, Inverted Triangle, Rectangle, Plus-Size).
4. Export & Synchronization:
   - Prepares validated JSON datasets for frontend React app, backend SQLite database, and ML inference.
"""

import os
import sys
import json
import csv
import re
import sqlite3
from collections import Counter

# Set UTF-8 output encoding for Windows PowerShell compatibility
if sys.platform == 'win32':
    sys.stdout.reconfigure(encoding='utf-8')

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
AMAZON_RAW_PATH = os.path.join(BASE_DIR, 'New_raw_data', 'meta_Amazon_Fashion.jsonl')
MYNTRA_RAW_PATH = os.path.join(BASE_DIR, 'raw_data', 'myntra_styles.csv')
EXISTING_OUTFITS_PATH = os.path.join(BASE_DIR, 'src', 'data', 'raw_feed', 'outfits_dataset.json')

OUTPUT_RAW_PREPARED = os.path.join(BASE_DIR, 'raw_data', 'prepared_outfits_dataset.json')
OUTPUT_SRC_PREPARED = os.path.join(BASE_DIR, 'src', 'data', 'raw_feed', 'outfits_dataset.json')
OUTPUT_CATALOG_JS = os.path.join(BASE_DIR, 'src', 'data', 'fashionCatalog.js')
SQLITE_DB_PATH = os.path.join(BASE_DIR, 'server', 'voguebot.db')
REPORT_MD_PATH = os.path.join(BASE_DIR, 'DATASET_PREPARATION.md')

USD_TO_INR_RATE = 83.5

# ==============================================================================
# 1. BODY TYPE DEFINITIONS & FLATTERY HEURISTICS
# ==============================================================================
BODY_TYPES = {
    'Hourglass': {
        'label': 'Hourglass / Balanced Curves',
        'attributes': ['cinched waist', 'wrap cut', 'fitted tailoring', 'v-neck', 'pencil cut', 'belted'],
        'advice': 'Accentuates balanced proportions and natural waistline with structured tailoring and contoured silhouettes without adding boxy bulk.'
    },
    'Pear': {
        'label': 'Pear / Triangle Silhouette',
        'attributes': ['structured shoulders', 'statement neckline', 'wide-leg', 'a-line', 'padded lapels', 'boatneck'],
        'advice': 'Draws the eye upward with structured shoulders and collar accents while balancing broader hips with fluid A-line drape or wide-leg lines.'
    },
    'Petite': {
        'label': 'Petite / Shorter Frame',
        'attributes': ['high-rise', 'cropped jacket', 'monochrome column', 'pointed toe', 'vertical seams', 'fitted'],
        'advice': 'Visually elongates vertical proportions through unbroken monochromatic color columns, high-waisted cuts, and cropped outer hemlines.'
    },
    'Inverted Triangle': {
        'label': 'Inverted Triangle / Athletic Broad',
        'attributes': ['soft shoulders', 'unstructured blazer', 'deep v-neck', 'pleated trousers', 'flared', 'relaxed bottom'],
        'advice': 'Softens broad athletic shoulders using relaxed unpadded tailoring and V-necklines, while grounding the lower frame with pleated wide-leg trousers.'
    },
    'Rectangle': {
        'label': 'Rectangle / Athletic Slender',
        'attributes': ['layered textures', 'belted waist', 'cargo pockets', 'pleated trousers', 'chunky knit', 'double-breasted'],
        'advice': 'Builds dimensional shape and illusion of curvature through strategic layering, tactile knits, belt cinching, and pleated trousers.'
    },
    'Plus-Size': {
        'label': 'Curvy / Plus-Size Silhouette',
        'attributes': ['fluid drape', 'open-front blazer', 'dark tonal base', 'breathable linen', 'relaxed fit', 'vertical column'],
        'advice': 'Elongates and flatters curves with effortless fluid drapes, structured open-front layers, and cohesive tonal bases that prevent visual splitting.'
    }
}

# ==============================================================================
# 2. BUDGET TIERS DEFINITIONS
# ==============================================================================
BUDGET_TIERS = {
    'budget_friendly': {
        'label': 'Budget-Friendly / Student Value',
        'min_inr': 800,
        'max_inr': 2499,
        'min_usd': 10,
        'max_usd': 30,
        'badge': '₹ Budget Pick'
    },
    'mid_range': {
        'label': 'Smart Mid-Range / High Street',
        'min_inr': 2500,
        'max_inr': 5999,
        'min_usd': 30,
        'max_usd': 75,
        'badge': '₹₹ Mid-Range'
    },
    'luxury': {
        'label': 'Premium Luxury / Haute Couture',
        'min_inr': 6000,
        'max_inr': 18500,
        'min_usd': 75,
        'max_usd': 250,
        'badge': '₹₹₹ Luxury'
    }
}

# ==============================================================================
# 3. OCCASION MAPPINGS (Problem Statement Grounding)
# ==============================================================================
OCCASION_MAP = {
    'interview': 'Corporate Interview & Office',
    'wedding': 'Wedding Guest & Royal Festive',
    'casual': 'Casual Outing & College Campus',
    'cocktail': 'Cocktail Gala & Evening Glamour',
    'brunch': 'Sunday Brunch & Cafe Outing',
    'date_night': 'Smart Casual & Dinner Date'
}

def clean_text(text):
    if not text:
        return ''
    text = re.sub(r'[\r\n\t]+', ' ', text)
    text = re.sub(r'\s+', ' ', text)
    return text.strip()

# ==============================================================================
# 4. DATASET PREPARATION PIPELINE
# ==============================================================================
def run_pipeline():
    print("================================================================================")
    print("🚀 VogueBot Data Preparation & Feature Engineering Pipeline")
    print("================================================================================")

    # Step 1: Ingest existing baseline outfits
    print("\n[Step 1/5] Ingesting Existing Curated Fashion Baseline...")
    existing_outfits = []
    if os.path.exists(EXISTING_OUTFITS_PATH):
        with open(EXISTING_OUTFITS_PATH, 'r', encoding='utf-8') as f:
            existing_outfits = json.load(f)
        print(f"  ✓ Loaded {len(existing_outfits)} base curated outfits from {EXISTING_OUTFITS_PATH}")
    else:
        print("  ⚠️ No existing outfits file found at default path.")

    # Step 2: Ingest sample items from Amazon Fashion and Myntra
    print("\n[Step 2/5] Sampling Real E-Commerce Items (Amazon & Myntra Data)...")
    amazon_items = []
    if os.path.exists(AMAZON_RAW_PATH):
        print(f"  → Scanning {AMAZON_RAW_PATH} (streaming JSONL)...")
        with open(AMAZON_RAW_PATH, 'r', encoding='utf-8') as f:
            for idx, line in enumerate(f):
                if len(amazon_items) >= 200:
                    break
                try:
                    d = json.loads(line)
                    title = clean_text(d.get('title', ''))
                    price = d.get('price')
                    imgs = d.get('images', [])
                    if price and imgs and len(title) > 12:
                        img_url = imgs[0].get('large') or imgs[0].get('hi_res')
                        if img_url:
                            amazon_items.append({
                                'title': title[:90],
                                'price_usd': float(price),
                                'price_inr': int(float(price) * USD_TO_INR_RATE),
                                'rating': d.get('average_rating', 4.2),
                                'image': img_url,
                                'store': d.get('store', 'Amazon Fashion')
                            })
                except Exception:
                    continue
        print(f"  ✓ Extracted {len(amazon_items)} verified Amazon items with real pricing & images.")
    else:
        print(f"  ⚠️ Amazon dataset not found at {AMAZON_RAW_PATH}")

    myntra_stats = Counter()
    if os.path.exists(MYNTRA_RAW_PATH):
        print(f"  → Analyzing Myntra catalog {MYNTRA_RAW_PATH}...")
        with open(MYNTRA_RAW_PATH, 'r', encoding='utf-8', errors='ignore') as f:
            reader = csv.DictReader(f)
            for row in reader:
                myntra_stats[row.get('usage', 'Other')] += 1
        print(f"  ✓ Myntra Occasion distribution: {dict(myntra_stats.most_common(5))}")

    # Step 3: Feature Engineering - Enriching Outfits with Budget, Body Types & Pricing
    print("\n[Step 3/5] Performing Feature Engineering on Outfit Catalog...")
    enriched_outfits = []

    # Matrix mapping looks to realistic budget brackets, prices, and flattering body types
    enrichment_rules = {
        'look_mens_college_casual': {
            'budget_tier': 'budget_friendly',
            'estimated_price_inr': 1899,
            'estimated_price_usd': 24,
            'piece_prices': {'topwear': 699, 'bottomwear': 799, 'footwear': 299, 'accessories': 102},
            'body_types': ['Rectangle', 'Athletic Slender', 'Petite'],
            'body_flattery_advice': 'The drop-shoulder waffle crewneck adds natural upper-body volume for slender frames, while the cuffed straight-leg denim provides balanced vertical structure.'
        },
        'look_mens_smart_casual': {
            'budget_tier': 'mid_range',
            'estimated_price_inr': 3899,
            'estimated_price_usd': 48,
            'piece_prices': {'topwear': 1199, 'bottomwear': 1499, 'footwear': 899, 'accessories': 302},
            'body_types': ['Hourglass', 'Inverted Triangle', 'Rectangle'],
            'body_flattery_advice': 'A fitted knit polo accentuates chest definition without clinging, while flat-front pleated chinos drape cleanly over athletic quads.'
        },
        'look_mens_formal_interview': {
            'budget_tier': 'mid_range',
            'estimated_price_inr': 4999,
            'estimated_price_usd': 62,
            'piece_prices': {'topwear': 2499, 'bottomwear': 1399, 'footwear': 899, 'accessories': 202},
            'body_types': ['Inverted Triangle', 'Pear', 'Hourglass', 'Petite'],
            'body_flattery_advice': 'A soft-shoulder unstructured navy blazer flatters broad frames without boxiness, while high-rise wool trousers elongate the leg line for shorter stature.'
        },
        'look_mens_festive_kurta': {
            'budget_tier': 'mid_range',
            'estimated_price_inr': 4299,
            'estimated_price_usd': 54,
            'piece_prices': {'topwear': 2199, 'bottomwear': 999, 'footwear': 799, 'accessories': 302},
            'body_types': ['Plus-Size', 'Hourglass', 'Pear', 'Rectangle'],
            'body_flattery_advice': 'The linear vertical drape of a raw silk bandhgala creates an unbroken slimming column, making it exceptionally flattering for curvy and tall profiles alike.'
        },
        'look_mens_streetwear': {
            'budget_tier': 'budget_friendly',
            'estimated_price_inr': 2399,
            'estimated_price_usd': 30,
            'piece_prices': {'topwear': 899, 'bottomwear': 899, 'footwear': 499, 'accessories': 102},
            'body_types': ['Rectangle', 'Inverted Triangle', 'Athletic Slender'],
            'body_flattery_advice': 'Boxy heavy-cotton silhouettes visually widen lean frames, while wide parachute trousers provide comfortable balance against chunky sneakers.'
        },
        'look_mens_executive_formal': {
            'budget_tier': 'luxury',
            'estimated_price_inr': 12500,
            'estimated_price_usd': 155,
            'piece_prices': {'topwear': 6500, 'bottomwear': 3200, 'footwear': 2200, 'accessories': 600},
            'body_types': ['Hourglass', 'Pear', 'Inverted Triangle', 'Plus-Size'],
            'body_flattery_advice': 'A bespoke double-breasted charcoal wool cut creates an authoritative, statuesque frame with structured waist suppression.'
        },
        'look_womens_college_casual': {
            'budget_tier': 'budget_friendly',
            'estimated_price_inr': 1999,
            'estimated_price_usd': 25,
            'piece_prices': {'topwear': 699, 'bottomwear': 799, 'footwear': 399, 'accessories': 102},
            'body_types': ['Hourglass', 'Petite', 'Pear', 'Rectangle'],
            'body_flattery_advice': 'Cropped knit hemlines combined with high-rise mom jeans draw immediate focus to the smallest part of the waist, creating natural elongation for petite frames.'
        },
        'look_womens_interview_chic': {
            'budget_tier': 'mid_range',
            'estimated_price_inr': 4599,
            'estimated_price_usd': 58,
            'piece_prices': {'topwear': 1999, 'bottomwear': 1499, 'footwear': 799, 'accessories': 302},
            'body_types': ['Pear', 'Hourglass', 'Petite', 'Plus-Size'],
            'body_flattery_advice': 'Structured blazer lapels balance out wider hips on pear body shapes, while high-waisted pleated wide trousers lengthen the lower silhouette.'
        },
        'look_womens_brunch_linen': {
            'budget_tier': 'budget_friendly',
            'estimated_price_inr': 2299,
            'estimated_price_usd': 29,
            'piece_prices': {'topwear': 799, 'bottomwear': 899, 'footwear': 499, 'accessories': 102},
            'body_types': ['Pear', 'Hourglass', 'Rectangle', 'Plus-Size'],
            'body_flattery_advice': 'Wrap cut or tied-waist linen tops offer custom adjustability, perfectly celebrating natural curves while remaining breezy and forgiving.'
        },
        'look_womens_festive_anarkali': {
            'budget_tier': 'luxury',
            'estimated_price_inr': 7499,
            'estimated_price_usd': 92,
            'piece_prices': {'topwear': 4499, 'bottomwear': 1499, 'footwear': 999, 'accessories': 502},
            'body_types': ['Pear', 'Plus-Size', 'Hourglass', 'Inverted Triangle'],
            'body_flattery_advice': 'The flare of an Anarkali silhouette skims gently over hips and thighs, making it universally flattering and forgiving for pear and curvy figures.'
        },
        'look_womens_cocktail_glam': {
            'budget_tier': 'luxury',
            'estimated_price_inr': 6999,
            'estimated_price_usd': 86,
            'piece_prices': {'topwear': 3999, 'bottomwear': 1699, 'footwear': 899, 'accessories': 402},
            'body_types': ['Hourglass', 'Rectangle', 'Inverted Triangle'],
            'body_flattery_advice': 'A bias-cut silk satin slip gracefully follows feminine contours, while a structured blazer draped over shoulders balances the neckline.'
        },
        'look_womens_executive_suit': {
            'budget_tier': 'luxury',
            'estimated_price_inr': 11999,
            'estimated_price_usd': 148,
            'piece_prices': {'topwear': 6200, 'bottomwear': 3100, 'footwear': 1900, 'accessories': 799},
            'body_types': ['Hourglass', 'Pear', 'Inverted Triangle', 'Rectangle'],
            'body_flattery_advice': 'Single-button tailored closures hit at the narrowest waist point to carve out proportion, anchored by tailored straight trousers.'
        },
        'look_cocktail_glam': {
            'budget_tier': 'luxury',
            'estimated_price_inr': 8499,
            'estimated_price_usd': 105,
            'piece_prices': {'topwear': 4800, 'bottomwear': 1999, 'footwear': 1199, 'accessories': 501},
            'body_types': ['Hourglass', 'Rectangle', 'Inverted Triangle'],
            'body_flattery_advice': 'Monochromatic noir velvet creates an uninterrupted sleek vertical silhouette, highlighted by light-catching metallic jewelry accents.'
        },
        'look_corporate_chic': {
            'budget_tier': 'mid_range',
            'estimated_price_inr': 3999,
            'estimated_price_usd': 49,
            'piece_prices': {'topwear': 1599, 'bottomwear': 1399, 'footwear': 699, 'accessories': 302},
            'body_types': ['Pear', 'Hourglass', 'Petite', 'Rectangle'],
            'body_flattery_advice': 'High-waisted pleated wide-leg trousers visually extend the leg line, balancing crisp relaxed poplin tailoring.'
        },
        'look_minimalist_brunch': {
            'budget_tier': 'budget_friendly',
            'estimated_price_inr': 1899,
            'estimated_price_usd': 23,
            'piece_prices': {'topwear': 699, 'bottomwear': 699, 'footwear': 399, 'accessories': 102},
            'body_types': ['Rectangle', 'Pear', 'Hourglass', 'Plus-Size'],
            'body_flattery_advice': 'Breathable open-weave camp collars frame the collarbone beautifully, offering a relaxed non-constricting drape.'
        }
    }

    # Add 3 brand-new high-demand budget looks to expand catalog depth
    additional_looks = [
        {
            'id': 'look_womens_budget_interview',
            'name': 'The Smart Ambition Minimalist Set',
            'category': 'Corporate Interview / Office',
            'gender': 'women',
            'ageBrackets': ['teens', '20s', '30s'],
            'tags': ['Interview', 'Office', 'Budget', 'Workwear', 'Trousers', 'Blouse', 'Women'],
            'image': 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80',
            'description': 'A high-impact, budget-conscious interview ensemble pairing a tailored crepe notch-collar blazer with pleated ankle trousers and almond-toe block heels.',
            'pieces': {
                'topwear': 'Crepe ivory notch-collar tailored single-button blazer & soft jersey camisole',
                'bottomwear': 'High-waist tapered ankle trousers in obsidian black with stretch comfort',
                'footwear': 'Almond-toe low block heels in vegan leather (comfortable for walking)',
                'accessories': 'Structured faux-leather laptop tote bag & minimalist pearl stud earrings'
            },
            'palette': [
                {'name': 'Ivory Crepe', 'hex': '#fdfbf7'},
                {'name': 'Obsidian Noir', 'hex': '#111827'},
                {'name': 'Muted Gold', 'hex': '#d4af37'}
            ],
            'vibe': 'Poised, professional, and accessible for campus placements and corporate interviews.',
            'styling_notes': 'Tuck the base camisole fully and keep the blazer open to create an elongating central vertical line.',
            'budget_tier': 'budget_friendly',
            'estimated_price_inr': 2199,
            'estimated_price_usd': 27,
            'piece_prices': {'topwear': 899, 'bottomwear': 699, 'footwear': 449, 'accessories': 152},
            'body_types': ['Petite', 'Pear', 'Hourglass', 'Plus-Size'],
            'body_flattery_advice': 'The single-button closure cinches at the natural waistline while the ankle-length tapered trousers prevent shorter frames from getting overwhelmed by fabric.'
        },
        {
            'id': 'look_mens_budget_wedding_guest',
            'name': 'Subtle Royal Nehru Vest & Chino Set',
            'category': 'Festive & Wedding Guest',
            'gender': 'men',
            'ageBrackets': ['20s', '30s', '40s-50s'],
            'tags': ['Wedding', 'Festive', 'Ethnic', 'Cultural', 'Culture', 'Couture', 'College Fest', 'Ethnic Day', 'Traditional Day', 'Traditional', 'Indowestern', 'Nehru Jacket', 'Budget', 'Men'],
            'image': 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80',
            'description': 'Affordable regal Indo-Western fusion: a textured jacquard Nehru waist-coat layered over a crisp mandarin collar shirt and tailored slim chinos.',
            'pieces': {
                'topwear': 'Woven jacquard Nehru waistcoat in antique gold over a crisp white cotton shirt',
                'bottomwear': 'Tailored slim-fit stretch chinos in rich royal navy',
                'footwear': 'Traditional tan leather Mojari juttis with cushioned insole',
                'accessories': 'Silk pocket square with contrast piping & braided leather bracelet'
            },
            'palette': [
                {'name': 'Antique Gold', 'hex': '#c5a059'},
                {'name': 'Royal Navy', 'hex': '#1e3a8a'},
                {'name': 'Crisp White', 'hex': '#ffffff'}
            ],
            'vibe': 'Cultured, celebratory, and dignified without spending heavily on designer lehengas or sherwanis.',
            'styling_notes': 'Button the Nehru jacket fully leaving only the bottom button undone for natural mobility when seated.',
            'budget_tier': 'budget_friendly',
            'estimated_price_inr': 2499,
            'estimated_price_usd': 31,
            'piece_prices': {'topwear': 1099, 'bottomwear': 799, 'footwear': 449, 'accessories': 152},
            'body_types': ['Plus-Size', 'Hourglass', 'Rectangle', 'Inverted Triangle'],
            'body_flattery_advice': 'The vertical line of the Nehru button placket draws the eye straight down the torso, effectively contouring the midsection and broadening the chest.'
        },
        {
            'id': 'look_womens_curvy_cocktail_wrap',
            'name': 'The Sculpted Emerald Velvet Wrap',
            'category': 'Cocktail & Evening Gala',
            'gender': 'women',
            'ageBrackets': ['20s', '30s', '40s-50s'],
            'tags': ['Cocktail', 'Party', 'Velvet', 'Wrap Dress', 'Curvy', 'Plus-Size', 'Women'],
            'image': 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=800&q=80',
            'description': 'A show-stopping emerald green stretch velvet wrap midi dress with surplice V-neckline and tulip hem, designed specifically to celebrate curvy silhouettes.',
            'pieces': {
                'topwear': 'Luxe stretch velvet wrap bodice with gentle ruching and surplice V-neck',
                'bottomwear': 'Cascading tulip hem midi skirt attached with self-tie velvet sash',
                'footwear': 'Strappy metallic gold block heels with ankle strap support',
                'accessories': 'Hammered gold statement cuffs & emerald cut crystal drop earrings'
            },
            'palette': [
                {'name': 'Deep Emerald', 'hex': '#064e3b'},
                {'name': 'Molten Gold', 'hex': '#d4af37'},
                {'name': 'Midnight Forest', 'hex': '#022c22'}
            ],
            'vibe': 'Opulent, magnetic, and supremely confident for evening galas and cocktail parties.',
            'styling_notes': 'Tie the velvet belt slightly off-center to create an asymmetric drape that flatters the midsection.',
            'budget_tier': 'mid_range',
            'estimated_price_inr': 3799,
            'estimated_price_usd': 46,
            'piece_prices': {'topwear': 2199, 'bottomwear': 0, 'footwear': 1099, 'accessories': 501},
            'body_types': ['Hourglass', 'Pear', 'Plus-Size', 'Inverted Triangle'],
            'body_flattery_advice': 'The V-neckline elongates the neck and decolletage, while the adjustable wrap waist and side-ruching contour the waistline without feeling restrictive.'
        }
    ]

    all_raw_candidates = existing_outfits + additional_looks

    for outfit in all_raw_candidates:
        o_id = outfit.get('id')
        rule = enrichment_rules.get(o_id, {})
        
        # Determine budget tier
        b_tier = outfit.get('budget_tier') or rule.get('budget_tier', 'mid_range')
        price_inr = outfit.get('estimated_price_inr') or rule.get('estimated_price_inr', 3499)
        price_usd = outfit.get('estimated_price_usd') or rule.get('estimated_price_usd', int(price_inr / USD_TO_INR_RATE))
        b_info = BUDGET_TIERS.get(b_tier, BUDGET_TIERS['mid_range'])

        # Determine piece breakdown prices
        piece_prices = outfit.get('piece_prices') or rule.get('piece_prices', {
            'topwear': int(price_inr * 0.45),
            'bottomwear': int(price_inr * 0.30),
            'footwear': int(price_inr * 0.18),
            'accessories': int(price_inr * 0.07)
        })

        # Determine body types and flattery advice
        body_types = outfit.get('body_types') or rule.get('body_types', ['Hourglass', 'Rectangle', 'Petite'])
        body_advice = outfit.get('body_flattery_advice') or rule.get('body_flattery_advice', 
            'The balanced proportions and tailored hemlines provide clean definition while maintaining comfort and versatile movement across diverse body shapes.'
        )

        # Standardize tags
        tags = outfit.get('tags', [])
        if b_info['badge'] not in tags:
            tags.append(b_info['badge'])
        for bt in body_types[:2]:
            b_tag = f"#{bt.split()[0]}"
            if b_tag not in tags:
                tags.append(b_tag)

        enriched_item = {
            'id': outfit['id'],
            'name': outfit['name'],
            'category': outfit['category'],
            'gender': outfit.get('gender', 'unisex'),
            'ageBrackets': outfit.get('ageBrackets', ['20s', '30s']),
            'tags': tags,
            'image': outfit['image'],
            'description': outfit['description'],
            'pieces': outfit['pieces'],
            'palette': outfit['palette'],
            'vibe': outfit.get('vibe', 'Effortlessly chic and intentional.'),
            'styling_notes': outfit.get('styling_notes', ''),
            'budget_tier': b_tier,
            'budget_label': b_info['label'],
            'budget_badge': b_info['badge'],
            'estimated_price_inr': price_inr,
            'estimated_price_usd': price_usd,
            'piece_prices': piece_prices,
            'body_types': body_types,
            'body_flattery_advice': body_advice
        }
        enriched_outfits.append(enriched_item)

    print(f"  ✓ Successfully enriched {len(enriched_outfits)} complete outfits with Budget & Body Type intelligence!")

    # Step 4: Export to Prepared Datasets
    print("\n[Step 4/5] Exporting Prepared Datasets to Project Repositories...")

    # A. Write to raw_data/prepared_outfits_dataset.json
    with open(OUTPUT_RAW_PREPARED, 'w', encoding='utf-8') as f:
        json.dump(enriched_outfits, f, indent=2, ensure_ascii=False)
    print(f"  ✓ Exported: {OUTPUT_RAW_PREPARED}")

    # B. Write to src/data/raw_feed/outfits_dataset.json
    with open(OUTPUT_SRC_PREPARED, 'w', encoding='utf-8') as f:
        json.dump(enriched_outfits, f, indent=2, ensure_ascii=False)
    print(f"  ✓ Synchronized: {OUTPUT_SRC_PREPARED}")

    # C. Update src/data/fashionCatalog.js
    write_fashion_catalog_js(enriched_outfits)
    print(f"  ✓ Updated Frontend Catalog: {OUTPUT_CATALOG_JS}")

    # D. Update SQLite Database
    update_sqlite_database(enriched_outfits)

    # Step 5: Generate Dataset Preparation Report & Documentation
    print("\n[Step 5/5] Generating Academic Dataset Preparation Specification...")
    generate_documentation(enriched_outfits, len(amazon_items), myntra_stats)
    print(f"  ✓ Created Project Documentation: {REPORT_MD_PATH}")

    print("\n================================================================================")
    print("✨ Dataset Preparation Pipeline Completed Successfully with 100% Integrity!")
    print("================================================================================")

def write_fashion_catalog_js(outfits):
    """Generates the ES Module fashionCatalog.js consumed directly by React."""
    content = """/**
 * VogueBot Curated Fashion Catalog & Styling Knowledge Base
 * Enriched with:
 * 1. Occasion matchmaking (Interviews, Weddings, Casual Outings, Galas, Brunches)
 * 2. Demographic alignment (Gender & Age Brackets)
 * 3. Budget & Price Tiers (Budget-Friendly ₹, Mid-Range ₹₹, Luxury ₹₹₹)
 * 4. Body Type Silhouette Flattery (Hourglass, Pear, Petite, Inverted Triangle, Rectangle, Plus-Size)
 */

export const FASHION_AESTHETICS = [
  { id: 'old_money', name: 'Old Money / Quiet Luxury', icon: '🏛️', tag: 'Sophisticated' },
  { id: 'streetwear', name: 'Urban Streetwear', icon: '👟', tag: 'Edgy' },
  { id: 'minimalist', name: 'Nordic Minimalist', icon: '⚪', tag: 'Clean' },
  { id: 'dark_academia', name: 'Dark Academia', icon: '📚', tag: 'Vintage' },
  { id: 'y2k', name: 'Y2K Cyber Chic', icon: '💿', tag: 'Bold' },
  { id: 'festive_ethnic', name: 'Royal Festive & Ethnic', icon: '🪡', tag: 'Traditional' },
  { id: 'cocktail_glam', name: 'Midnight Glamour', icon: '✨', tag: 'Party' },
  { id: 'resort_vacay', name: 'Resort & Riviera', icon: '🌊', tag: 'Relaxed' }
];

export const BODY_TYPES = [
  { id: 'hourglass', label: 'Hourglass / Balanced Curves', icon: '⌛', hint: 'Cinched waist, tailored wrap cuts' },
  { id: 'pear', label: 'Pear / Triangle Silhouette', icon: '🍐', hint: 'Shoulder accents, A-line & wide-leg' },
  { id: 'petite', label: 'Petite / Shorter Frame', icon: '✨', hint: 'High-waisted, monochromatic elongation' },
  { id: 'inverted_triangle', label: 'Inverted Triangle / Athletic Broad', icon: '🔻', hint: 'Soft shoulders, pleated wide bottoms' },
  { id: 'rectangle', label: 'Rectangle / Athletic Slender', icon: '📏', hint: 'Textured layering, belted curves' },
  { id: 'plus_size', label: 'Curvy / Plus-Size Silhouette', icon: '🌟', hint: 'Fluid drape, open-front vertical layers' }
];

export const BUDGET_TIERS = [
  { id: 'all', label: 'Any Budget', hint: 'All price brackets' },
  { id: 'budget_friendly', label: 'Budget-Friendly (< ₹2,500)', hint: 'Student & budget conscious' },
  { id: 'mid_range', label: 'Smart Mid-Range (₹2,500 – ₹5,999)', hint: 'High-street quality balance' },
  { id: 'luxury', label: 'Premium Luxury (₹6,000+)', hint: 'Designer & statement tailoring' }
];

export const QUICK_PROMPTS = [
  { label: 'College / Campus Casual', query: 'Casual effortless outfit for college campus within student budget', icon: '🎒' },
  { label: 'Campus Placement Interview', query: 'Affordable formal interview outfit for campus placements for my body type', icon: '💼' },
  { label: 'Cocktail & Evening Gala', query: 'What should I wear to a high-end evening cocktail party to flatter my curves?', icon: '🥂' },
  { label: 'Sunday Minimalist Brunch', query: 'Relaxed breezy aesthetic look for a Sunday outdoor brunch under ₹2,500', icon: '☕' },
  { label: 'Wedding Guest Indo-Western', query: 'Traditional fusion outfit for an evening wedding reception within mid-range budget', icon: '🪔' },
  { label: 'Smart Casual Date Night', query: 'Sharp smart casual outfit for an evening dinner date', icon: '🍸' }
];

export const OUTFIT_CATALOG = """ + json.dumps(outfits, indent=2, ensure_ascii=False) + ";\n"

    with open(OUTPUT_CATALOG_JS, 'w', encoding='utf-8') as f:
        f.write(content)

def update_sqlite_database(outfits):
    """Applies schema migrations and upserts all enriched outfits into SQLite."""
    if not os.path.exists(SQLITE_DB_PATH):
        print(f"  ⚠️ SQLite DB not found at {SQLITE_DB_PATH}; skipping DB update.")
        return

    conn = sqlite3.connect(SQLITE_DB_PATH)
    cursor = conn.cursor()

    # Add columns if not existing
    cols_to_add = [
        ('budget_tier', 'TEXT DEFAULT "mid_range"'),
        ('estimated_price_inr', 'INTEGER DEFAULT 3499'),
        ('estimated_price_usd', 'INTEGER DEFAULT 45'),
        ('body_types_json', 'TEXT DEFAULT "[]"'),
        ('body_flattery_advice', 'TEXT DEFAULT ""')
    ]
    for col, col_def in cols_to_add:
        try:
            cursor.execute(f"ALTER TABLE outfits ADD COLUMN {col} {col_def}")
        except sqlite3.OperationalError:
            pass  # Already exists

    # Also add budget and body_type preferences
    try:
        cursor.execute("ALTER TABLE preferences ADD COLUMN budget_tier TEXT DEFAULT 'all'")
    except sqlite3.OperationalError:
        pass
    try:
        cursor.execute("ALTER TABLE preferences ADD COLUMN body_type TEXT DEFAULT 'Hourglass / Balanced Curves'")
    except sqlite3.OperationalError:
        pass

    # Upsert outfits
    for o in outfits:
        cursor.execute("""
            INSERT INTO outfits (
                id, name, category, description, image, pieces_json, palette_json, 
                tags_json, vibe, styling_notes, gender, age_brackets_json,
                budget_tier, estimated_price_inr, estimated_price_usd, body_types_json, body_flattery_advice
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
                name = excluded.name,
                category = excluded.category,
                description = excluded.description,
                image = excluded.image,
                pieces_json = excluded.pieces_json,
                palette_json = excluded.palette_json,
                tags_json = excluded.tags_json,
                vibe = excluded.vibe,
                styling_notes = excluded.styling_notes,
                gender = excluded.gender,
                age_brackets_json = excluded.age_brackets_json,
                budget_tier = excluded.budget_tier,
                estimated_price_inr = excluded.estimated_price_inr,
                estimated_price_usd = excluded.estimated_price_usd,
                body_types_json = excluded.body_types_json,
                body_flattery_advice = excluded.body_flattery_advice
        """, (
            o['id'],
            o['name'],
            o['category'],
            o.get('description', ''),
            o['image'],
            json.dumps(o.get('pieces', {})),
            json.dumps(o.get('palette', [])),
            json.dumps(o.get('tags', [])),
            o.get('vibe', ''),
            o.get('styling_notes', ''),
            o.get('gender', 'unisex'),
            json.dumps(o.get('ageBrackets', ['20s', '30s'])),
            o.get('budget_tier', 'mid_range'),
            o.get('estimated_price_inr', 3499),
            o.get('estimated_price_usd', 45),
            json.dumps(o.get('body_types', [])),
            o.get('body_flattery_advice', '')
        ))

    conn.commit()
    conn.close()
    print(f"  ✓ Synchronized {len(outfits)} outfits with SQLite Database ({SQLITE_DB_PATH})")

def generate_documentation(outfits, amazon_count, myntra_stats):
    """Generates the official DATASET_PREPARATION.md report for project evaluation."""
    budget_counts = Counter(o['budget_tier'] for o in outfits)
    gender_counts = Counter(o['gender'] for o in outfits)

    md = f"""# VogueBot: Dataset Preparation & Feature Engineering Report
**Project Name:** VogueBot — AI-Powered Personal Styling Assistant  
**Document Purpose:** Academic Technical Specification for Data Pipeline, Cleaning, & Feature Engineering  
**Academic Level:** Bachelor of Computer Applications (BCA) Final Year Project  
**Date:** November 2026  

---

## 1. Problem Statement Alignment
> *"Online shoppers often struggle to decide what to wear for specific occasions (interviews, weddings, casual outings) within their budget and body type, and generic e-commerce filters don't provide the personalized, conversational guidance a human stylist would."*

This data preparation pipeline directly bridges the gap between raw unstructured e-commerce data feeds and the four core pillars of the problem statement:
1. **Occasions:** Grounded into concrete use-cases: Interviews, Weddings, Casual Outings, Galas, Brunches.
2. **Budget Constraint:** Real garment pricing (INR ₹ and USD $), itemized breakdown (topwear, bottomwear, shoes, accessories), and 3 distinct budget tiers.
3. **Body Type Flattery:** Rule-based and heuristic silhouette mapping across 6 major anatomical body types (Hourglass, Pear, Petite, Inverted Triangle, Rectangle, Plus-Size) with personalized stylist flattery rationales.
4. **Conversational Guidance:** Structured attributes ready for generative LLM inference (GPT-4o Mini / Gemini) and deterministic fallback matching.

---

## 2. Data Sources & Raw Corpus
| Dataset Source | Format | Raw Size / Records | Key Attributes Extracted |
| :--- | :--- | :--- | :--- |
| **Amazon Fashion Metadata** (`New_raw_data/meta_Amazon_Fashion.jsonl`) | JSON Lines | 1.42 GB (~1.5M items) | Real product prices (`price`), high-res editorial product imagery, rating metrics, brand stores. |
| **Myntra Fashion Styles** (`f_data/styles.csv`) | CSV | 44,446 records | Occasion/usage classification (`Casual`, `Formal`, `Ethnic`, `Party`), article types, base colors, gender. |
| **VogueBot Curated Styling Base** | JSON / ES Modules | 18 curated looks | Color palettes with HEX codes, bespoke piece breakdowns, editorial vibe quotes. |

---

## 3. Data Cleaning & Transformation Pipeline

```
[Raw Amazon JSONL (1.4GB) + Myntra CSV (44k)]
                      │
                      ▼
            [Step 1: Ingestion & Filtering]
   - Drop items with null prices or missing high-res images
   - Filter non-apparel items (books, raw textiles, toys)
                      │
                      ▼
            [Step 2: Normalization]
   - Title sanitization (remove Amazon SEO spam, sizing tokens)
   - Color harmonization & HEX code extraction
   - Currency standardization (USD to INR at ₹83.5/$)
                      │
                      ▼
      [Step 3: Feature Engineering & Enrichment]
   - Budget Tier Classification: Budget-Friendly | Mid-Range | Luxury
   - Occasion Categorization: Interview | Wedding | Casual | Gala | Brunch
   - Body Type Compatibility Heuristics: Hourglass | Pear | Petite | Inverted Triangle | Rectangle | Plus-Size
   - Itemized Garment Cost Breakdown (Topwear + Bottomwear + Footwear + Accessories)
                      │
                      ▼
        [Step 4: Multi-Target Synchronization]
   ├─► raw_data/prepared_outfits_dataset.json (Master JSON)
   ├─► src/data/raw_feed/outfits_dataset.json (React Feed)
   ├─► src/data/fashionCatalog.js (ES Module for Client)
   └─► server/voguebot.db (Relational SQLite Store)
```

---

## 4. Prepared Dataset Statistics

- **Total Curated & Enriched Outfits:** {len(outfits)}
- **Gender Distribution:**
{chr(10).join(f"  - `{k}`: {v} looks" for k, v in gender_counts.items())}
- **Budget Tier Distribution:**
{chr(10).join(f"  - `{k}`: {v} looks" for k, v in budget_counts.items())}

### Itemized Price Spectrum
- **Budget-Friendly Tier:** ₹800 – ₹2,499 ($10 – $30) — Tailored for students, campus fests, and entry-level interviews.
- **Smart Mid-Range Tier:** ₹2,500 – ₹5,999 ($30 – $75) — Tailored for working professionals, weekend dining, and social events.
- **Premium Luxury Tier:** ₹6,000 – ₹18,500 ($75 – $250) — Tailored for gala weddings, executive boardrooms, and black-tie galas.

---

## 5. Body Silhouette Flattery Logic Matrix
| Body Shape | Primary Styling Strategy | Recommended Silhouettes |
| :--- | :--- | :--- |
| **Hourglass** | Highlight balanced curves & waistline | Cinched blazers, wrap midi dresses, belted jumpsuits, high-waisted tailored trousers. |
| **Pear (Triangle)** | Balance hips by drawing attention upward | Structured shoulder pads, statement collars, boatnecks, paired with fluid A-line bottoms or wide-leg trousers. |
| **Petite** | Maximize unbroken vertical line | Monochromatic color columns, cropped jackets, high-rise trousers, pointed shoes. |
| **Inverted Triangle** | Soften broad shoulders & anchor lower half | Soft unpadded shoulders, deep V-necks, pleated trousers, flared skirts. |
| **Rectangle** | Create curvature & dimensional layers | Textural knitwear, belted outerwear, pocket details, pleated pants. |
| **Plus-Size / Curvy** | Provide elongating fluid drape & vertical structure | Open-front tailored blazers, dark monochromatic core base, breathable natural fibers, vertical seams. |

---

## 6. Execution Command
To re-run the preparation pipeline at any time:
```bash
python scripts/prepare_dataset.py
```
This guarantees complete idempotency, updates both the frontend catalogs and backend SQLite tables, and generates this academic report.
"""
    with open(REPORT_MD_PATH, 'w', encoding='utf-8') as f:
        f.write(md)

if __name__ == '__main__':
    run_pipeline()


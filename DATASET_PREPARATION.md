# VogueBot: Dataset Preparation & Feature Engineering Report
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

- **Total Curated & Enriched Outfits:** 21
- **Gender Distribution:**
  - `men`: 9 looks
  - `women`: 10 looks
  - `unisex`: 2 looks
- **Budget Tier Distribution:**
  - `budget_friendly`: 6 looks
  - `mid_range`: 14 looks
  - `luxury`: 1 looks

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

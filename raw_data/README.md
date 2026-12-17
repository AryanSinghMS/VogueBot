# VogueBot Raw Data Feed Repository

This directory contains the essential raw data feeds, catalog JSON datasets, styling Q&A knowledge bases, and color harmony matrices for **VogueBot**.

## Dataset Structure

1. **`outfits_dataset.json`**: Complete curated outfit recommendations detailing outfit names, categories, tags, images, piece breakdowns (topwear, bottomwear, footwear, accessories), hex color palettes, and expert styling advice.
2. **`fashion_items_dataset.json`**: Individual apparel item catalog detailing garments, footwear, materials, fits, seasons, and aesthetic classification.
3. **`styling_qa_dataset.json`**: Conversational intent dataset powering offline rule-based fashion recommendations for user prompts across occasions, weather conditions, dress codes, and style preferences.
4. **`color_harmony_rules.json`**: Color theory guidelines, monochromatic formulas, contrast principles, and silhouette styling advice.

## Offline Feed Integration

VogueBot automatically reads from these datasets to provide instant, offline, deterministic fashion styling advice during demonstrations and production use without requiring paid external AI infrastructure.

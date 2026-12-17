/**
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

export const OUTFIT_CATALOG = [
  {
    "id": "look_mens_college_casual",
    "name": "Campus Relaxed Knit & Denim",
    "category": "College / Campus Casual",
    "gender": "men",
    "ageBrackets": [
      "teens",
      "20s"
    ],
    "tags": [
      "College",
      "Casual",
      "Campus",
      "Denim",
      "Sneakers",
      "Men",
      "₹ Budget Pick",
      "#Rectangle",
      "#Athletic"
    ],
    "image": "https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?auto=format&fit=crop&w=800&q=80",
    "description": "Clean, effortless campus aesthetic: washed cotton crewneck, straight-leg raw denim, and retro court sneakers.",
    "pieces": {
      "topwear": "Drop-shoulder waffle-knit crewneck in oatmeal or faded navy",
      "bottomwear": "Relaxed straight-leg selvedge denim with slight cuff",
      "footwear": "Minimalist white leather retro court sneakers",
      "accessories": "Heavyweight canvas tote bag, matte silver watch & baseball cap"
    },
    "palette": [
      {
        "name": "Oatmeal Knit",
        "hex": "#d6c7b2"
      },
      {
        "name": "Washed Indigo",
        "hex": "#2b4c7e"
      },
      {
        "name": "Chalk White",
        "hex": "#f8fafc"
      },
      {
        "name": "Cognac Leather",
        "hex": "#78350f"
      }
    ],
    "vibe": "Approachable, effortlessly well-dressed, and comfortable for campus life.",
    "styling_notes": "Cuff the denim once above the sneaker collar to showcase the shoe profile.",
    "budget_tier": "budget_friendly",
    "budget_label": "Budget-Friendly / Student Value",
    "budget_badge": "₹ Budget Pick",
    "estimated_price_inr": 1899,
    "estimated_price_usd": 24,
    "piece_prices": {
      "topwear": 699,
      "bottomwear": 799,
      "footwear": 299,
      "accessories": 102
    },
    "body_types": [
      "Rectangle",
      "Athletic Slender",
      "Petite"
    ],
    "body_flattery_advice": "The drop-shoulder waffle crewneck adds natural upper-body volume for slender frames, while the cuffed straight-leg denim provides balanced vertical structure."
  },
  {
    "id": "look_mens_smart_casual",
    "name": "Mayfair Textured Polo & Chinos",
    "category": "Smart Casual / Date Night",
    "gender": "men",
    "ageBrackets": [
      "20s",
      "30s",
      "40s-50s"
    ],
    "tags": [
      "Smart Casual",
      "Dinner",
      "Date Night",
      "Polo",
      "Loafers",
      "Men",
      "₹₹ Mid-Range",
      "#Hourglass",
      "#Inverted"
    ],
    "image": "https://images.unsplash.com/photo-1490578474895-699cd4e2cf59?auto=format&fit=crop&w=800&q=80",
    "description": "Elevated quiet luxury combining a fine merino knit polo with tailored flat-front pleated chinos and suede Chelsea boots.",
    "pieces": {
      "topwear": "Fine-gauge merino wool knit polo in rich espresso brown or charcoal",
      "bottomwear": "Tailored stretch cotton-twill chinos in stone grey or olive",
      "footwear": "Italian suede Chelsea boots or burnished penny loafers",
      "accessories": "Minimalist dress watch with leather strap, woven braided belt"
    },
    "palette": [
      {
        "name": "Espresso",
        "hex": "#38220f"
      },
      {
        "name": "Stone Grey",
        "hex": "#71717a"
      },
      {
        "name": "Cream Bone",
        "hex": "#fdfbf7"
      },
      {
        "name": "Burnished Suede",
        "hex": "#92400e"
      }
    ],
    "vibe": "Sophisticated modern masculinity with timeless charm.",
    "styling_notes": "Leave the polo top button undone for relaxed elegance.",
    "budget_tier": "mid_range",
    "budget_label": "Smart Mid-Range / High Street",
    "budget_badge": "₹₹ Mid-Range",
    "estimated_price_inr": 3899,
    "estimated_price_usd": 48,
    "piece_prices": {
      "topwear": 1199,
      "bottomwear": 1499,
      "footwear": 899,
      "accessories": 302
    },
    "body_types": [
      "Hourglass",
      "Inverted Triangle",
      "Rectangle"
    ],
    "body_flattery_advice": "A fitted knit polo accentuates chest definition without clinging, while flat-front pleated chinos drape cleanly over athletic quads."
  },
  {
    "id": "look_mens_corporate",
    "name": "Savile Row Tailored Navy Suit",
    "category": "Modern Office / Corporate",
    "gender": "men",
    "ageBrackets": [
      "20s",
      "30s",
      "40s-50s",
      "60s+"
    ],
    "tags": [
      "Corporate",
      "Workwear",
      "Suit",
      "Formal",
      "Tailored",
      "Men",
      "₹₹ Mid-Range",
      "#Hourglass",
      "#Rectangle"
    ],
    "image": "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=800&q=80",
    "description": "Precision deconstructed tailoring: two-button midnight navy wool suit paired with a crisp herringbone dress shirt.",
    "pieces": {
      "topwear": "Midnight navy two-button tailored wool blazer with notch lapels & white poplin shirt",
      "bottomwear": "Matching flat-front tailored wool trousers",
      "footwear": "Goodyear-welted black leather cap-toe Oxford shoes",
      "accessories": "Grenadine silk necktie in burgundy, silver cufflinks, slim leather briefcase"
    },
    "palette": [
      {
        "name": "Midnight Navy",
        "hex": "#0f172a"
      },
      {
        "name": "Crisp White",
        "hex": "#ffffff"
      },
      {
        "name": "Burgundy Silk",
        "hex": "#831843"
      },
      {
        "name": "Polished Onyx",
        "hex": "#09090b"
      }
    ],
    "vibe": "Commanding executive authority and razor-sharp elegance.",
    "styling_notes": "Show half an inch of shirt cuff beneath the blazer sleeve.",
    "budget_tier": "mid_range",
    "budget_label": "Smart Mid-Range / High Street",
    "budget_badge": "₹₹ Mid-Range",
    "estimated_price_inr": 3499,
    "estimated_price_usd": 41,
    "piece_prices": {
      "topwear": 1574,
      "bottomwear": 1049,
      "footwear": 629,
      "accessories": 244
    },
    "body_types": [
      "Hourglass",
      "Rectangle",
      "Petite"
    ],
    "body_flattery_advice": "The balanced proportions and tailored hemlines provide clean definition while maintaining comfort and versatile movement across diverse body shapes."
  },
  {
    "id": "look_mens_black_tie",
    "name": "Midnight Peak-Lapel Tuxedo",
    "category": "Party / Evening Glamour",
    "gender": "men",
    "ageBrackets": [
      "20s",
      "30s",
      "40s-50s",
      "60s+"
    ],
    "tags": [
      "Gala",
      "Black Tie",
      "Tuxedo",
      "Cocktail",
      "Evening",
      "Men",
      "₹₹ Mid-Range",
      "#Hourglass",
      "#Rectangle"
    ],
    "image": "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=800&q=80",
    "description": "Classic black-tie perfection: single-breasted wool tuxedo with grosgrain silk peak lapels and pleated bib shirt.",
    "pieces": {
      "topwear": "Single-breasted black wool tuxedo jacket with silk grosgrain peak lapels",
      "bottomwear": "Tailored tuxedo trousers with silk side braid",
      "footwear": "Patent leather wholecut oxfords with high-shine polish",
      "accessories": "Hand-tied black silk grosgrain bow tie, onyx stud set, white linen pocket square"
    },
    "palette": [
      {
        "name": "Obsidian Noir",
        "hex": "#0a0a0c"
      },
      {
        "name": "Grosgrain Silk",
        "hex": "#18181b"
      },
      {
        "name": "Starch White",
        "hex": "#fafafa"
      },
      {
        "name": "Polished Onyx",
        "hex": "#27272a"
      }
    ],
    "vibe": "Iconic red carpet and gala sophistication.",
    "styling_notes": "Never wear a belt with tuxedo trousers—use side adjusters for a flush waistline.",
    "budget_tier": "mid_range",
    "budget_label": "Smart Mid-Range / High Street",
    "budget_badge": "₹₹ Mid-Range",
    "estimated_price_inr": 3499,
    "estimated_price_usd": 41,
    "piece_prices": {
      "topwear": 1574,
      "bottomwear": 1049,
      "footwear": 629,
      "accessories": 244
    },
    "body_types": [
      "Hourglass",
      "Rectangle",
      "Petite"
    ],
    "body_flattery_advice": "The balanced proportions and tailored hemlines provide clean definition while maintaining comfort and versatile movement across diverse body shapes."
  },
  {
    "id": "look_mens_executive_mature",
    "name": "Cashmere Overcoat & Flannel Trousers",
    "category": "Executive / Mature Refinement",
    "gender": "men",
    "ageBrackets": [
      "40s-50s",
      "60s+"
    ],
    "tags": [
      "Executive",
      "Mature",
      "Overcoat",
      "Cashmere",
      "Timeless",
      "Men",
      "₹₹ Mid-Range",
      "#Hourglass",
      "#Rectangle"
    ],
    "image": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80",
    "description": "Distinguished tailored luxury for the mature gentleman: charcoal cashmere topcoat layered over fine knitwear and pleated flannel.",
    "pieces": {
      "topwear": "Single-breasted charcoal double-faced cashmere overcoat over mock-neck merino knit",
      "bottomwear": "Pleated worsted wool flannel trousers in heather grey",
      "footwear": "Burnished dark brown leather double monkstraps",
      "accessories": "Silk-cashmere scarf, tortoiseshell reading spectacles, leather portfolio"
    },
    "palette": [
      {
        "name": "Charcoal Cashmere",
        "hex": "#262626"
      },
      {
        "name": "Heather Grey",
        "hex": "#52525b"
      },
      {
        "name": "Burnished Walnut",
        "hex": "#451a03"
      },
      {
        "name": "Ivory Frost",
        "hex": "#f4f4f5"
      }
    ],
    "vibe": "Stately composure, distinguished maturity, and quiet confidence.",
    "styling_notes": "Structured shoulder lines flatter the posture and elevate the stature.",
    "budget_tier": "mid_range",
    "budget_label": "Smart Mid-Range / High Street",
    "budget_badge": "₹₹ Mid-Range",
    "estimated_price_inr": 3499,
    "estimated_price_usd": 41,
    "piece_prices": {
      "topwear": 1574,
      "bottomwear": 1049,
      "footwear": 629,
      "accessories": 244
    },
    "body_types": [
      "Hourglass",
      "Rectangle",
      "Petite"
    ],
    "body_flattery_advice": "The balanced proportions and tailored hemlines provide clean definition while maintaining comfort and versatile movement across diverse body shapes."
  },
  {
    "id": "look_mens_summer_resort",
    "name": "Amalfi Coast Riviera Linen",
    "category": "Resort & Vacation",
    "gender": "men",
    "ageBrackets": [
      "20s",
      "30s",
      "40s-50s"
    ],
    "tags": [
      "Summer",
      "Vacation",
      "Resort",
      "Breezy",
      "Linen",
      "Men",
      "₹₹ Mid-Range",
      "#Hourglass",
      "#Rectangle"
    ],
    "image": "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80",
    "description": "Camp collar textured open-weave knit shirt styled with breathable pleated linen shorts and driving moccasins.",
    "pieces": {
      "topwear": "Camp-collar textured knit shirt in terracotta and cream geometric stripes",
      "bottomwear": "Tailored 7-inch inseam linen-cotton shorts in sand stone",
      "footwear": "Italian suede driving moccasins or leather woven strap sandals",
      "accessories": "Straw Panama hat with black grosgrain band, woven leather bracelet, sunglasses"
    },
    "palette": [
      {
        "name": "Terracotta",
        "hex": "#9a3412"
      },
      {
        "name": "Sand Stone",
        "hex": "#e7e5e4"
      },
      {
        "name": "Aegean Blue",
        "hex": "#0284c7"
      },
      {
        "name": "Olive Leaf",
        "hex": "#65a30d"
      }
    ],
    "vibe": "Carefree Mediterranean charm basking under warm golden hour skies.",
    "styling_notes": "Wear unbuttoned over a ribbed white tank for an effortless coastal breeze.",
    "budget_tier": "mid_range",
    "budget_label": "Smart Mid-Range / High Street",
    "budget_badge": "₹₹ Mid-Range",
    "estimated_price_inr": 3499,
    "estimated_price_usd": 41,
    "piece_prices": {
      "topwear": 1574,
      "bottomwear": 1049,
      "footwear": 629,
      "accessories": 244
    },
    "body_types": [
      "Hourglass",
      "Rectangle",
      "Petite"
    ],
    "body_flattery_advice": "The balanced proportions and tailored hemlines provide clean definition while maintaining comfort and versatile movement across diverse body shapes."
  },
  {
    "id": "look_mens_festive_royal",
    "name": "Modern Royal Indowestern Bandhgala",
    "category": "Festive & Wedding",
    "gender": "men",
    "ageBrackets": [
      "20s",
      "30s",
      "40s-50s"
    ],
    "tags": [
      "Ethnic",
      "Royal",
      "Festive",
      "Cultural",
      "Culture",
      "Couture",
      "College Fest",
      "Ethnic Day",
      "Traditional Day",
      "Traditional",
      "Indowestern",
      "Embroidery",
      "Wedding",
      "Men",
      "₹₹ Mid-Range",
      "#Hourglass",
      "#Rectangle"
    ],
    "image": "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80",
    "description": "Contemporary Indo-Western ensemble featuring an asymmetrical structured bandhgala jacket with tonal embroidery.",
    "pieces": {
      "topwear": "Raw silk tailored asymmetric jacket kurta with subtle tone-on-tone embroidery",
      "bottomwear": "Tapered pleated churidar trousers in ivory raw silk",
      "footwear": "Handcrafted embroidered velvet juttis or burnished leather monkstraps",
      "accessories": "Antique gold brooch with emerald stone, silk pocket square"
    },
    "palette": [
      {
        "name": "Royal Emerald",
        "hex": "#064e3b"
      },
      {
        "name": "Antique Zari Gold",
        "hex": "#d4af37"
      },
      {
        "name": "Raw Silk Cream",
        "hex": "#fdfbf7"
      },
      {
        "name": "Midnight Maroon",
        "hex": "#581c87"
      }
    ],
    "vibe": "Majestic celebration blending cultural heritage with sleek modern tailoring.",
    "styling_notes": "Keep the collar buttons fastened for clean posture and regal silhouette.",
    "budget_tier": "mid_range",
    "budget_label": "Smart Mid-Range / High Street",
    "budget_badge": "₹₹ Mid-Range",
    "estimated_price_inr": 3499,
    "estimated_price_usd": 41,
    "piece_prices": {
      "topwear": 1574,
      "bottomwear": 1049,
      "footwear": 629,
      "accessories": 244
    },
    "body_types": [
      "Hourglass",
      "Rectangle",
      "Petite"
    ],
    "body_flattery_advice": "The balanced proportions and tailored hemlines provide clean definition while maintaining comfort and versatile movement across diverse body shapes."
  },
  {
    "id": "look_cocktail_glam",
    "name": "Midnight Velvet & Silk Slip",
    "category": "Party / Evening Glamour",
    "gender": "women",
    "ageBrackets": [
      "20s",
      "30s",
      "40s-50s"
    ],
    "tags": [
      "Evening",
      "Cocktail",
      "Luxury",
      "Monochrome",
      "Gala",
      "Women",
      "₹₹₹ Luxury",
      "#Hourglass",
      "#Rectangle"
    ],
    "image": "https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=800&q=80",
    "description": "An alluring blend of black silk satin slip dress draped under a tailored structured velvet tuxedo blazer.",
    "pieces": {
      "topwear": "Tailored black velvet single-breasted blazer with satin peak lapels",
      "bottomwear": "Bias-cut midi silk satin slip dress in deep midnight noir",
      "footwear": "Strappy 90mm pointed stiletto heels with crystal ankle buckles",
      "accessories": "Sculptural molten gold drop earrings & structured mini leather clutch"
    },
    "palette": [
      {
        "name": "Obsidian Black",
        "hex": "#0a0a0c"
      },
      {
        "name": "Champagne Gold",
        "hex": "#d4af37"
      },
      {
        "name": "Velvet Noir",
        "hex": "#1c1b22"
      },
      {
        "name": "Silver Mist",
        "hex": "#e2e8f0"
      }
    ],
    "vibe": "Refined elegance that commands the room without shouting.",
    "styling_notes": "Drape the blazer over the shoulders for high-fashion editorial poise.",
    "budget_tier": "luxury",
    "budget_label": "Premium Luxury / Haute Couture",
    "budget_badge": "₹₹₹ Luxury",
    "estimated_price_inr": 8499,
    "estimated_price_usd": 105,
    "piece_prices": {
      "topwear": 4800,
      "bottomwear": 1999,
      "footwear": 1199,
      "accessories": 501
    },
    "body_types": [
      "Hourglass",
      "Rectangle",
      "Inverted Triangle"
    ],
    "body_flattery_advice": "Monochromatic noir velvet creates an uninterrupted sleek vertical silhouette, highlighted by light-catching metallic jewelry accents."
  },
  {
    "id": "look_corporate_chic",
    "name": "The Modern Power Silhouette",
    "category": "Modern Office / Corporate",
    "gender": "women",
    "ageBrackets": [
      "20s",
      "30s",
      "40s-50s"
    ],
    "tags": [
      "Workwear",
      "Tailored",
      "Minimalist",
      "Smart",
      "Women",
      "₹₹ Mid-Range",
      "#Pear",
      "#Hourglass"
    ],
    "image": "https://images.unsplash.com/photo-1487222477894-8943e31ef7b2?auto=format&fit=crop&w=800&q=80",
    "description": "Deconstructed tailoring meeting contemporary ease: high-waisted wide-leg trousers balanced with a crisp poplin shirt.",
    "pieces": {
      "topwear": "Oversized organic cotton poplin button-up in French sky blue or ivory",
      "bottomwear": "Pleated wide-leg wool-blend trousers in charcoal melange",
      "footwear": "Polished calfskin almond-toe leather loafers with brass horsebit",
      "accessories": "Structured leather tote bag, minimalist gold watch & slim leather belt"
    },
    "palette": [
      {
        "name": "Charcoal",
        "hex": "#2d3748"
      },
      {
        "name": "Sky Poplin",
        "hex": "#dbeafe"
      },
      {
        "name": "Ivory Bone",
        "hex": "#f8fafc"
      },
      {
        "name": "Cognac Leather",
        "hex": "#78350f"
      }
    ],
    "vibe": "Authoritative yet effortless modern professional prowess.",
    "styling_notes": "French-tuck the front hem into trousers and roll sleeves twice to show a watch.",
    "budget_tier": "mid_range",
    "budget_label": "Smart Mid-Range / High Street",
    "budget_badge": "₹₹ Mid-Range",
    "estimated_price_inr": 3999,
    "estimated_price_usd": 49,
    "piece_prices": {
      "topwear": 1599,
      "bottomwear": 1399,
      "footwear": 699,
      "accessories": 302
    },
    "body_types": [
      "Pear",
      "Hourglass",
      "Petite",
      "Rectangle"
    ],
    "body_flattery_advice": "High-waisted pleated wide-leg trousers visually extend the leg line, balancing crisp relaxed poplin tailoring."
  },
  {
    "id": "look_womens_college_casual",
    "name": "Vintage Knit Cardigan & Wide Denim",
    "category": "College / Campus Casual",
    "gender": "women",
    "ageBrackets": [
      "teens",
      "20s"
    ],
    "tags": [
      "College",
      "Campus",
      "Casual",
      "Cardigan",
      "Denim",
      "Women",
      "₹ Budget Pick",
      "#Hourglass",
      "#Petite"
    ],
    "image": "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=800&q=80",
    "description": "Relaxed campus cool: chunky rib cardigan layered over a baby tee with high-rise wide-leg vintage wash jeans.",
    "pieces": {
      "topwear": "Chunky crop-knit cardigan in buttercream over a fitted cotton baby tee",
      "bottomwear": "High-waisted relaxed wide-leg denim in vintage light wash",
      "footwear": "Retro low-top leather sneakers (Gazelle / Samba / 550)",
      "accessories": "Corduroy tote bag, mini gold hoop earrings, claw clip"
    },
    "palette": [
      {
        "name": "Buttercream",
        "hex": "#fef3c7"
      },
      {
        "name": "Light Vintage Wash",
        "hex": "#93c5fd"
      },
      {
        "name": "Forest Green",
        "hex": "#166534"
      },
      {
        "name": "Cloud White",
        "hex": "#f8fafc"
      }
    ],
    "vibe": "Playful, comfortable, and trendy collegiate aesthetic.",
    "styling_notes": "Button only the middle two cardigan buttons for an effortless relaxed drape.",
    "budget_tier": "budget_friendly",
    "budget_label": "Budget-Friendly / Student Value",
    "budget_badge": "₹ Budget Pick",
    "estimated_price_inr": 1999,
    "estimated_price_usd": 25,
    "piece_prices": {
      "topwear": 699,
      "bottomwear": 799,
      "footwear": 399,
      "accessories": 102
    },
    "body_types": [
      "Hourglass",
      "Petite",
      "Pear",
      "Rectangle"
    ],
    "body_flattery_advice": "Cropped knit hemlines combined with high-rise mom jeans draw immediate focus to the smallest part of the waist, creating natural elongation for petite frames."
  },
  {
    "id": "look_brunch_minimal",
    "name": "Linen Riviera & Cashmere Knit",
    "category": "Casual Chic / Brunch",
    "gender": "women",
    "ageBrackets": [
      "20s",
      "30s",
      "40s-50s"
    ],
    "tags": [
      "Brunch",
      "Warm Weather",
      "Linen",
      "Old Money",
      "Women",
      "₹₹ Mid-Range",
      "#Hourglass",
      "#Rectangle"
    ],
    "image": "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80",
    "description": "Breezy ecru linen trousers paired with a relaxed lightweight knit sweater draped over the shoulders.",
    "pieces": {
      "topwear": "Relaxed boatneck rib-knit top in soft oatmeal, layered with draped sweater",
      "bottomwear": "High-rise tailored linen palazzo trousers in ecru",
      "footwear": "Minimalist leather slide sandals or woven espadrilles",
      "accessories": "Tortoiseshell acetate sunglasses, woven raffia tote, thin gold chain"
    },
    "palette": [
      {
        "name": "Ecru Linen",
        "hex": "#f5f0ea"
      },
      {
        "name": "Warm Oatmeal",
        "hex": "#d6c7b2"
      },
      {
        "name": "Espresso",
        "hex": "#38220f"
      },
      {
        "name": "Sunlit Gold",
        "hex": "#eab308"
      }
    ],
    "vibe": "Quiet luxury and sun-soaked relaxation with zero friction.",
    "styling_notes": "Keep jewelry delicate in yellow gold to harmonize with warm ecru tones.",
    "budget_tier": "mid_range",
    "budget_label": "Smart Mid-Range / High Street",
    "budget_badge": "₹₹ Mid-Range",
    "estimated_price_inr": 3499,
    "estimated_price_usd": 41,
    "piece_prices": {
      "topwear": 1574,
      "bottomwear": 1049,
      "footwear": 629,
      "accessories": 244
    },
    "body_types": [
      "Hourglass",
      "Rectangle",
      "Petite"
    ],
    "body_flattery_advice": "The balanced proportions and tailored hemlines provide clean definition while maintaining comfort and versatile movement across diverse body shapes."
  },
  {
    "id": "look_womens_mature_elegance",
    "name": "Bouclé Tailored Jacket & Crepe Midi",
    "category": "Executive / Mature Refinement",
    "gender": "women",
    "ageBrackets": [
      "40s-50s",
      "60s+"
    ],
    "tags": [
      "Executive",
      "Mature",
      "Elegance",
      "Bouclé",
      "Silk",
      "Women",
      "₹₹ Mid-Range",
      "#Hourglass",
      "#Rectangle"
    ],
    "image": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80",
    "description": "Distinguished elegance for the mature woman: textured cream bouclé collarless jacket over a fluid silk crepe midi skirt.",
    "pieces": {
      "topwear": "Collarless cream bouclé jacket with braided trim over a silk shell top",
      "bottomwear": "A-line fluid crepe midi skirt or tailored wide-leg trousers in taupe",
      "footwear": "Block-heel pointed leather pumps in nude or rich cognac",
      "accessories": "Natural pearl earrings, structured top-handle leather bag, silk scarf"
    },
    "palette": [
      {
        "name": "Cream Bouclé",
        "hex": "#fbf7ee"
      },
      {
        "name": "Warm Taupe",
        "hex": "#78716c"
      },
      {
        "name": "Rich Cognac",
        "hex": "#78350f"
      },
      {
        "name": "Lustrous Pearl",
        "hex": "#f4f4f5"
      }
    ],
    "vibe": "Timeless grace, sophisticated poise, and effortless prestige.",
    "styling_notes": "The collarless jacket frames the neckline gracefully while block heels provide comfort.",
    "budget_tier": "mid_range",
    "budget_label": "Smart Mid-Range / High Street",
    "budget_badge": "₹₹ Mid-Range",
    "estimated_price_inr": 3499,
    "estimated_price_usd": 41,
    "piece_prices": {
      "topwear": 1574,
      "bottomwear": 1049,
      "footwear": 629,
      "accessories": 244
    },
    "body_types": [
      "Hourglass",
      "Rectangle",
      "Petite"
    ],
    "body_flattery_advice": "The balanced proportions and tailored hemlines provide clean definition while maintaining comfort and versatile movement across diverse body shapes."
  },
  {
    "id": "look_womens_festive_royal",
    "name": "Royal Pastel Zari Lehenga & Cape",
    "category": "Festive & Wedding",
    "gender": "women",
    "ageBrackets": [
      "20s",
      "30s",
      "40s-50s"
    ],
    "tags": [
      "Ethnic",
      "Royal",
      "Festive",
      "Cultural",
      "Culture",
      "Couture",
      "College Fest",
      "Ethnic Day",
      "Traditional Day",
      "Traditional",
      "Lehenga",
      "Wedding",
      "Women",
      "₹₹ Mid-Range",
      "#Hourglass",
      "#Rectangle"
    ],
    "image": "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80",
    "description": "Contemporary bridal guest splendour: pastel blush organza lehenga paired with an intricately hand-embroidered bustier and cape.",
    "pieces": {
      "topwear": "Sweetheart neck embroidered bustier with an ethereal sheer cape dupatta",
      "bottomwear": "Flared organza lehenga skirt with delicate zari and sequin motifs",
      "footwear": "Embroidered metallic block heels or handcrafted mojris",
      "accessories": "Polki choker necklace, chandelier earrings, potli bag"
    },
    "palette": [
      {
        "name": "Blush Rose",
        "hex": "#fbcfe8"
      },
      {
        "name": "Antique Zari",
        "hex": "#d4af37"
      },
      {
        "name": "Ivory Frost",
        "hex": "#fafaf9"
      },
      {
        "name": "Champagne Shimmer",
        "hex": "#fef08a"
      }
    ],
    "vibe": "Ethereal celebration blending classic craftsmanship with contemporary lightness.",
    "styling_notes": "The sheer cape allows effortless hands-free movement while preserving royal drama.",
    "budget_tier": "mid_range",
    "budget_label": "Smart Mid-Range / High Street",
    "budget_badge": "₹₹ Mid-Range",
    "estimated_price_inr": 3499,
    "estimated_price_usd": 41,
    "piece_prices": {
      "topwear": 1574,
      "bottomwear": 1049,
      "footwear": 629,
      "accessories": 244
    },
    "body_types": [
      "Hourglass",
      "Rectangle",
      "Petite"
    ],
    "body_flattery_advice": "The balanced proportions and tailored hemlines provide clean definition while maintaining comfort and versatile movement across diverse body shapes."
  },
  {
    "id": "look_dark_academia",
    "name": "Oxford Scholar Heritage Wool",
    "category": "Dark Academia / Autumn",
    "gender": "unisex",
    "ageBrackets": [
      "teens",
      "20s",
      "30s"
    ],
    "tags": [
      "Dark Academia",
      "Vintage",
      "Tweed",
      "Wool",
      "Unisex",
      "₹₹ Mid-Range",
      "#Hourglass",
      "#Rectangle"
    ],
    "image": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80",
    "description": "Rich British tailoring inspired by literature halls: houndstooth wool blazer, fine turtleneck, and tailored pleated trousers.",
    "pieces": {
      "topwear": "Merino wool fine-gauge turtleneck sweater in deep forest green under houndstooth blazer",
      "bottomwear": "High-waisted tailored wool trousers in chocolate brown",
      "footwear": "Burnished oxblood brogues or Chelsea ankle boots in full-grain leather",
      "accessories": "Vintage leather satchel, gold signet ring, spectacles & wool scarf"
    },
    "palette": [
      {
        "name": "Deep Forest",
        "hex": "#1c3d2f"
      },
      {
        "name": "Houndstooth Tweed",
        "hex": "#443b35"
      },
      {
        "name": "Oxblood Red",
        "hex": "#4a0e17"
      },
      {
        "name": "Parchment",
        "hex": "#e8dcce"
      }
    ],
    "vibe": "Intellectual romance, stormy libraries, and timeless heritage wool.",
    "styling_notes": "Layer textures: combine matte wool with polished leather and rich knitwear.",
    "budget_tier": "mid_range",
    "budget_label": "Smart Mid-Range / High Street",
    "budget_badge": "₹₹ Mid-Range",
    "estimated_price_inr": 3499,
    "estimated_price_usd": 41,
    "piece_prices": {
      "topwear": 1574,
      "bottomwear": 1049,
      "footwear": 629,
      "accessories": 244
    },
    "body_types": [
      "Hourglass",
      "Rectangle",
      "Petite"
    ],
    "body_flattery_advice": "The balanced proportions and tailored hemlines provide clean definition while maintaining comfort and versatile movement across diverse body shapes."
  },
  {
    "id": "look_streetwear_90s",
    "name": "Neo-Tokyo Oversized Streetwear",
    "category": "Streetwear / Grunge",
    "gender": "unisex",
    "ageBrackets": [
      "teens",
      "20s"
    ],
    "tags": [
      "Streetwear",
      "Urban",
      "Oversized",
      "Sneakers",
      "Unisex",
      "₹₹ Mid-Range",
      "#Hourglass",
      "#Rectangle"
    ],
    "image": "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=800&q=80",
    "description": "Heavyweight boxy washed hoodie layered over a distressed vintage wash graphic tee and utilitarian parachute cargo pants.",
    "pieces": {
      "topwear": "450 GSM drop-shoulder boxy hoodie in vintage washed faded black",
      "bottomwear": "Wide-leg technical nylon parachute pants with toggle drawstrings",
      "footwear": "Chunky retro court sneakers (New Balance 550 / Jordan 1 OG)",
      "accessories": "Crossbody tactical nylon pouch & silver curb chain necklace"
    },
    "palette": [
      {
        "name": "Faded Black",
        "hex": "#1e1e24"
      },
      {
        "name": "Concrete Grey",
        "hex": "#64748b"
      },
      {
        "name": "Electric Cyan",
        "hex": "#06b6d4"
      },
      {
        "name": "Chalk White",
        "hex": "#f1f5f9"
      }
    ],
    "vibe": "Raw urban energy with functional streetwear flair.",
    "styling_notes": "Contrast tight toggle ankles with the oversized billowing silhouette above.",
    "budget_tier": "mid_range",
    "budget_label": "Smart Mid-Range / High Street",
    "budget_badge": "₹₹ Mid-Range",
    "estimated_price_inr": 3499,
    "estimated_price_usd": 41,
    "piece_prices": {
      "topwear": 1574,
      "bottomwear": 1049,
      "footwear": 629,
      "accessories": 244
    },
    "body_types": [
      "Hourglass",
      "Rectangle",
      "Petite",
      "Inverted Triangle"
    ],
    "body_flattery_advice": "The balanced proportions and tailored hemlines provide clean definition while maintaining comfort and versatile movement across diverse body shapes."
  },
  {
    "id": "look_womens_budget_interview",
    "name": "The Smart Ambition Minimalist Set",
    "category": "Corporate Interview / Office",
    "gender": "women",
    "ageBrackets": [
      "teens",
      "20s",
      "30s"
    ],
    "tags": [
      "Interview",
      "Office",
      "Budget",
      "Workwear",
      "Trousers",
      "Blouse",
      "Women",
      "₹ Budget Pick",
      "#Petite",
      "#Pear"
    ],
    "image": "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80",
    "description": "A high-impact, budget-conscious interview ensemble pairing a tailored crepe notch-collar blazer with pleated ankle trousers and almond-toe block heels.",
    "pieces": {
      "topwear": "Crepe ivory notch-collar tailored single-button blazer & soft jersey camisole",
      "bottomwear": "High-waist tapered ankle trousers in obsidian black with stretch comfort",
      "footwear": "Almond-toe low block heels in vegan leather (comfortable for walking)",
      "accessories": "Structured faux-leather laptop tote bag & minimalist pearl stud earrings"
    },
    "palette": [
      {
        "name": "Ivory Crepe",
        "hex": "#fdfbf7"
      },
      {
        "name": "Obsidian Noir",
        "hex": "#111827"
      },
      {
        "name": "Muted Gold",
        "hex": "#d4af37"
      }
    ],
    "vibe": "Poised, professional, and accessible for campus placements and corporate interviews.",
    "styling_notes": "Tuck the base camisole fully and keep the blazer open to create an elongating central vertical line.",
    "budget_tier": "budget_friendly",
    "budget_label": "Budget-Friendly / Student Value",
    "budget_badge": "₹ Budget Pick",
    "estimated_price_inr": 2199,
    "estimated_price_usd": 27,
    "piece_prices": {
      "topwear": 899,
      "bottomwear": 699,
      "footwear": 449,
      "accessories": 152
    },
    "body_types": [
      "Petite",
      "Pear",
      "Hourglass",
      "Plus-Size"
    ],
    "body_flattery_advice": "The single-button closure cinches at the natural waistline while the ankle-length tapered trousers prevent shorter frames from getting overwhelmed by fabric."
  },
  {
    "id": "look_mens_budget_wedding_guest",
    "name": "Subtle Royal Nehru Vest & Chino Set",
    "category": "Festive & Wedding Guest",
    "gender": "men",
    "ageBrackets": [
      "20s",
      "30s",
      "40s-50s"
    ],
    "tags": [
      "Wedding",
      "Festive",
      "Ethnic",
      "Cultural",
      "Culture",
      "Couture",
      "College Fest",
      "Ethnic Day",
      "Traditional Day",
      "Traditional",
      "Indowestern",
      "Nehru Jacket",
      "Budget",
      "Men",
      "₹ Budget Pick",
      "#Plus-Size",
      "#Hourglass"
    ],
    "image": "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80",
    "description": "Affordable regal Indo-Western fusion: a textured jacquard Nehru waist-coat layered over a crisp mandarin collar shirt and tailored slim chinos.",
    "pieces": {
      "topwear": "Woven jacquard Nehru waistcoat in antique gold over a crisp white cotton shirt",
      "bottomwear": "Tailored slim-fit stretch chinos in rich royal navy",
      "footwear": "Traditional tan leather Mojari juttis with cushioned insole",
      "accessories": "Silk pocket square with contrast piping & braided leather bracelet"
    },
    "palette": [
      {
        "name": "Antique Gold",
        "hex": "#c5a059"
      },
      {
        "name": "Royal Navy",
        "hex": "#1e3a8a"
      },
      {
        "name": "Crisp White",
        "hex": "#ffffff"
      }
    ],
    "vibe": "Cultured, celebratory, and dignified without spending heavily on designer lehengas or sherwanis.",
    "styling_notes": "Button the Nehru jacket fully leaving only the bottom button undone for natural mobility when seated.",
    "budget_tier": "budget_friendly",
    "budget_label": "Budget-Friendly / Student Value",
    "budget_badge": "₹ Budget Pick",
    "estimated_price_inr": 2499,
    "estimated_price_usd": 31,
    "piece_prices": {
      "topwear": 1099,
      "bottomwear": 799,
      "footwear": 449,
      "accessories": 152
    },
    "body_types": [
      "Plus-Size",
      "Hourglass",
      "Rectangle",
      "Inverted Triangle"
    ],
    "body_flattery_advice": "The vertical line of the Nehru button placket draws the eye straight down the torso, effectively contouring the midsection and broadening the chest."
  },
  {
    "id": "look_womens_curvy_cocktail_wrap",
    "name": "The Sculpted Emerald Velvet Wrap",
    "category": "Cocktail & Evening Gala",
    "gender": "women",
    "ageBrackets": [
      "20s",
      "30s",
      "40s-50s"
    ],
    "tags": [
      "Cocktail",
      "Party",
      "Velvet",
      "Wrap Dress",
      "Curvy",
      "Plus-Size",
      "Women",
      "₹₹ Mid-Range",
      "#Hourglass",
      "#Pear"
    ],
    "image": "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=800&q=80",
    "description": "A show-stopping emerald green stretch velvet wrap midi dress with surplice V-neckline and tulip hem, designed specifically to celebrate curvy silhouettes.",
    "pieces": {
      "topwear": "Luxe stretch velvet wrap bodice with gentle ruching and surplice V-neck",
      "bottomwear": "Cascading tulip hem midi skirt attached with self-tie velvet sash",
      "footwear": "Strappy metallic gold block heels with ankle strap support",
      "accessories": "Hammered gold statement cuffs & emerald cut crystal drop earrings"
    },
    "palette": [
      {
        "name": "Deep Emerald",
        "hex": "#064e3b"
      },
      {
        "name": "Molten Gold",
        "hex": "#d4af37"
      },
      {
        "name": "Midnight Forest",
        "hex": "#022c22"
      }
    ],
    "vibe": "Opulent, magnetic, and supremely confident for evening galas and cocktail parties.",
    "styling_notes": "Tie the velvet belt slightly off-center to create an asymmetric drape that flatters the midsection.",
    "budget_tier": "mid_range",
    "budget_label": "Smart Mid-Range / High Street",
    "budget_badge": "₹₹ Mid-Range",
    "estimated_price_inr": 3799,
    "estimated_price_usd": 46,
    "piece_prices": {
      "topwear": 2199,
      "bottomwear": 0,
      "footwear": 1099,
      "accessories": 501
    },
    "body_types": [
      "Hourglass",
      "Pear",
      "Plus-Size",
      "Inverted Triangle"
    ],
    "body_flattery_advice": "The V-neckline elongates the neck and decolletage, while the adjustable wrap waist and side-ruching contour the waistline without feeling restrictive."
  },
  {
    "id": "look_womens_budget_interview",
    "name": "The Smart Ambition Minimalist Set",
    "category": "Corporate Interview / Office",
    "gender": "women",
    "ageBrackets": [
      "teens",
      "20s",
      "30s"
    ],
    "tags": [
      "Interview",
      "Office",
      "Budget",
      "Workwear",
      "Trousers",
      "Blouse",
      "Women",
      "₹ Budget Pick",
      "#Petite",
      "#Pear"
    ],
    "image": "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80",
    "description": "A high-impact, budget-conscious interview ensemble pairing a tailored crepe notch-collar blazer with pleated ankle trousers and almond-toe block heels.",
    "pieces": {
      "topwear": "Crepe ivory notch-collar tailored single-button blazer & soft jersey camisole",
      "bottomwear": "High-waist tapered ankle trousers in obsidian black with stretch comfort",
      "footwear": "Almond-toe low block heels in vegan leather (comfortable for walking)",
      "accessories": "Structured faux-leather laptop tote bag & minimalist pearl stud earrings"
    },
    "palette": [
      {
        "name": "Ivory Crepe",
        "hex": "#fdfbf7"
      },
      {
        "name": "Obsidian Noir",
        "hex": "#111827"
      },
      {
        "name": "Muted Gold",
        "hex": "#d4af37"
      }
    ],
    "vibe": "Poised, professional, and accessible for campus placements and corporate interviews.",
    "styling_notes": "Tuck the base camisole fully and keep the blazer open to create an elongating central vertical line.",
    "budget_tier": "budget_friendly",
    "budget_label": "Budget-Friendly / Student Value",
    "budget_badge": "₹ Budget Pick",
    "estimated_price_inr": 2199,
    "estimated_price_usd": 27,
    "piece_prices": {
      "topwear": 899,
      "bottomwear": 699,
      "footwear": 449,
      "accessories": 152
    },
    "body_types": [
      "Petite",
      "Pear",
      "Hourglass",
      "Plus-Size"
    ],
    "body_flattery_advice": "The single-button closure cinches at the natural waistline while the ankle-length tapered trousers prevent shorter frames from getting overwhelmed by fabric."
  },
  {
    "id": "look_mens_budget_wedding_guest",
    "name": "Subtle Royal Nehru Vest & Chino Set",
    "category": "Festive & Wedding Guest",
    "gender": "men",
    "ageBrackets": [
      "20s",
      "30s",
      "40s-50s"
    ],
    "tags": [
      "Wedding",
      "Festive",
      "Ethnic",
      "Cultural",
      "Culture",
      "Couture",
      "College Fest",
      "Ethnic Day",
      "Traditional Day",
      "Traditional",
      "Indowestern",
      "Nehru Jacket",
      "Budget",
      "Men",
      "₹ Budget Pick",
      "#Plus-Size",
      "#Hourglass"
    ],
    "image": "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80",
    "description": "Affordable regal Indo-Western fusion: a textured jacquard Nehru waist-coat layered over a crisp mandarin collar shirt and tailored slim chinos.",
    "pieces": {
      "topwear": "Woven jacquard Nehru waistcoat in antique gold over a crisp white cotton shirt",
      "bottomwear": "Tailored slim-fit stretch chinos in rich royal navy",
      "footwear": "Traditional tan leather Mojari juttis with cushioned insole",
      "accessories": "Silk pocket square with contrast piping & braided leather bracelet"
    },
    "palette": [
      {
        "name": "Antique Gold",
        "hex": "#c5a059"
      },
      {
        "name": "Royal Navy",
        "hex": "#1e3a8a"
      },
      {
        "name": "Crisp White",
        "hex": "#ffffff"
      }
    ],
    "vibe": "Cultured, celebratory, and dignified without spending heavily on designer lehengas or sherwanis.",
    "styling_notes": "Button the Nehru jacket fully leaving only the bottom button undone for natural mobility when seated.",
    "budget_tier": "budget_friendly",
    "budget_label": "Budget-Friendly / Student Value",
    "budget_badge": "₹ Budget Pick",
    "estimated_price_inr": 2499,
    "estimated_price_usd": 31,
    "piece_prices": {
      "topwear": 1099,
      "bottomwear": 799,
      "footwear": 449,
      "accessories": 152
    },
    "body_types": [
      "Plus-Size",
      "Hourglass",
      "Rectangle",
      "Inverted Triangle"
    ],
    "body_flattery_advice": "The vertical line of the Nehru button placket draws the eye straight down the torso, effectively contouring the midsection and broadening the chest."
  },
  {
    "id": "look_womens_curvy_cocktail_wrap",
    "name": "The Sculpted Emerald Velvet Wrap",
    "category": "Cocktail & Evening Gala",
    "gender": "women",
    "ageBrackets": [
      "20s",
      "30s",
      "40s-50s"
    ],
    "tags": [
      "Cocktail",
      "Party",
      "Velvet",
      "Wrap Dress",
      "Curvy",
      "Plus-Size",
      "Women",
      "₹₹ Mid-Range",
      "#Hourglass",
      "#Pear"
    ],
    "image": "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=800&q=80",
    "description": "A show-stopping emerald green stretch velvet wrap midi dress with surplice V-neckline and tulip hem, designed specifically to celebrate curvy silhouettes.",
    "pieces": {
      "topwear": "Luxe stretch velvet wrap bodice with gentle ruching and surplice V-neck",
      "bottomwear": "Cascading tulip hem midi skirt attached with self-tie velvet sash",
      "footwear": "Strappy metallic gold block heels with ankle strap support",
      "accessories": "Hammered gold statement cuffs & emerald cut crystal drop earrings"
    },
    "palette": [
      {
        "name": "Deep Emerald",
        "hex": "#064e3b"
      },
      {
        "name": "Molten Gold",
        "hex": "#d4af37"
      },
      {
        "name": "Midnight Forest",
        "hex": "#022c22"
      }
    ],
    "vibe": "Opulent, magnetic, and supremely confident for evening galas and cocktail parties.",
    "styling_notes": "Tie the velvet belt slightly off-center to create an asymmetric drape that flatters the midsection.",
    "budget_tier": "mid_range",
    "budget_label": "Smart Mid-Range / High Street",
    "budget_badge": "₹₹ Mid-Range",
    "estimated_price_inr": 3799,
    "estimated_price_usd": 46,
    "piece_prices": {
      "topwear": 2199,
      "bottomwear": 0,
      "footwear": 1099,
      "accessories": 501
    },
    "body_types": [
      "Hourglass",
      "Pear",
      "Plus-Size",
      "Inverted Triangle"
    ],
    "body_flattery_advice": "The V-neckline elongates the neck and decolletage, while the adjustable wrap waist and side-ruching contour the waistline without feeling restrictive."
  }
];

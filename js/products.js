/*
  PRODUCT CATALOGUE: Atomy Essence Nepal
  ------------------------------------------------------------
  - Prices are MRP in NPR. Write numbers without commas (5200, not 5,200).
  - type: "set"    = full set plus single items (first option is the full set)
          "shade"  = colour choices with swatches
          "choice" = sizes or versions
          "single" = one option only
  - image: file name in images/products/ (without .webp).
    Each photo needs two files: name.webp (800px) and name-400.webp (400px).
  - bestSeller: true shows the product in "Best sellers" on the home page.
  - code: the product code from the price list. It goes into the WhatsApp order.
*/

window.CATEGORIES = [
  { id: "skin-care", name: "Skin Care", line: "Complete routines and everyday essentials.", image: "aqua-cream" },
  { id: "sun-base", name: "Sun & Base", line: "Sun protection, cushions and bases.", image: "gold-collagen-cushion" },
  { id: "health", name: "Health", line: "Daily supplements for everyday wellbeing.", image: "alaska-omega-3" },
  { id: "hair-body", name: "Hair & Body", line: "Nourishing care for hair and body.", image: "hair-essential-oil" }
];

window.PRODUCTS = [
  /* ---------------- Skin Care ---------------- */
  {
    id: "absolute-set",
    name: "Absolute Set",
    category: "skin-care",
    type: "set",
    bestSeller: true,
    image: "absolute-set",
    line: "The complete six-step Absolute routine for nourished, refined-looking skin.",
    about: "Cell Active Toner, Ampoule, Absolute Serum, Cell Active Lotion, Eye Complex and Nutrition Cream, made to be layered morning and night. Take the full set, or choose just the steps you need.",
    options: [
      { id: "full-set", name: "Full set", detail: "6 items", price: 30500,
        includes: ["cell-active-toner", "ampoule", "absolute-serum", "cell-active-lotion", "eye-complex", "nutrition-cream"] },
      { id: "cell-active-toner", name: "Cell Active Toner", detail: "150 ml", price: 5200, code: "000217" },
      { id: "ampoule", name: "Ampoule", detail: "40 ml", price: 5700, code: "000227" },
      { id: "absolute-serum", name: "Absolute Serum", detail: "50 ml", price: 5300, code: "000237" },
      { id: "cell-active-lotion", name: "Cell Active Lotion", detail: "135 ml", price: 5200, code: "000247" },
      { id: "eye-complex", name: "Eye Complex", detail: "40 ml", price: 5200, code: "000257" },
      { id: "nutrition-cream", name: "Nutrition Cream", detail: "50 ml", price: 4950, code: "000267" }
    ]
  },
  {
    id: "absolute-snow-set",
    name: "Absolute Snow Set",
    category: "skin-care",
    type: "set",
    image: "absolute-snow-set",
    line: "A five-step routine for a clearer, more even-looking tone.",
    about: "Snow Toner, Dark Spot Corrector, Snow Serum, Day Cream and Night Cream make up the full set. The Snow Facial Mask and Tone-Up Essence Sun complete the line and can be added on their own.",
    options: [
      { id: "full-set", name: "Full set", detail: "5 items", price: 22000,
        includes: ["snow-toner", "dark-spot-corrector", "snow-serum", "day-cream", "night-cream"] },
      { id: "snow-toner", name: "Snow Toner", detail: "150 ml", price: 4500, code: "001525" },
      { id: "dark-spot-corrector", name: "Dark Spot Corrector", detail: "9.5 ml", price: 3000, code: "001526" },
      { id: "snow-serum", name: "Snow Serum", detail: "50 ml", price: 5000, code: "001527" },
      { id: "day-cream", name: "Day Cream", detail: "50 ml", price: 4900, code: "001528" },
      { id: "night-cream", name: "Night Cream", detail: "40 ml", price: 5000, code: "001529" },
      { id: "snow-facial-mask", name: "Snow Facial Mask", detail: "20 g × 5 sheets", price: 3000, code: "001530" },
      { id: "tone-up-essence-sun", name: "Tone-Up Essence Sun", detail: "50 ml", price: 3000, code: "001531" }
    ]
  },
  {
    id: "the-fame-set",
    name: "The Fame Set",
    category: "skin-care",
    type: "set",
    image: "the-fame-set",
    line: "A refined four-step routine of toner, serum, lotion and barrier cream.",
    about: "Treatment Toner, Face & Eye Serum, Balancing Lotion and Barrier Cream: a simple, elegant routine for skin that feels cared for every day.",
    options: [
      { id: "full-set", name: "Full set", detail: "4 items", price: 18500,
        includes: ["treatment-toner", "face-eye-serum", "balancing-lotion", "barrier-cream"] },
      { id: "treatment-toner", name: "Treatment Toner", detail: "", price: 4100, code: "000190" },
      { id: "face-eye-serum", name: "Face & Eye Serum", detail: "", price: 4100, code: "000192" },
      { id: "balancing-lotion", name: "Balancing Lotion", detail: "", price: 3950, code: "000194" },
      { id: "barrier-cream", name: "Barrier Cream", detail: "55 ml", price: 3950, code: "000196" }
    ]
  },
  {
    id: "hydra-brightening-set",
    name: "Hydra Brightening Care Set",
    category: "skin-care",
    type: "set",
    image: "hydra-brightening-set",
    line: "Capsule essence and cream for hydrated, brighter-looking skin.",
    about: "A lightweight Capsule Essence followed by the Hydra Brightening Cream: two steps for skin that feels hydrated and looks brighter.",
    options: [
      { id: "full-set", name: "Full set", detail: "2 items", price: 6890,
        includes: ["capsule-essence", "hydra-brightening-cream"] },
      { id: "capsule-essence", name: "Capsule Essence", detail: "130 ml", price: 3800, code: "000755" },
      { id: "hydra-brightening-cream", name: "Hydra Brightening Cream", detail: "120 ml", price: 3500, code: "000756" }
    ]
  },
  {
    id: "acne-set",
    name: "Acne Set",
    category: "skin-care",
    type: "set",
    image: "acne-set",
    line: "A gentle four-step routine for oily, blemish-prone skin.",
    about: "Foam Cleanser, Toner, Spot Solution and Serum help oily, blemish-prone skin feel clean, calm and balanced.",
    options: [
      { id: "full-set", name: "Full set", detail: "4 items", price: 12000,
        includes: ["foam-cleanser", "toner", "spot-solution", "serum"] },
      { id: "foam-cleanser", name: "Foam Cleanser", detail: "150 ml", price: 2700, code: "000765" },
      { id: "toner", name: "Toner", detail: "120 ml", price: 3200, code: "000766" },
      { id: "spot-solution", name: "Spot Solution", detail: "40 ml", price: 3200, code: "000769" },
      { id: "serum", name: "Serum", detail: "40 ml", price: 3300, code: "000767" }
    ]
  },
  {
    id: "evening-set",
    name: "Evening Set",
    category: "skin-care",
    type: "set",
    image: "evening-set",
    line: "Four cleansing steps to end the day feeling fresh.",
    about: "Double cleanse with Deep Cleanser and Foam Cleanser, then use Peeling Gel and Peel-Off Mask for a smoother-feeling weekly reset.",
    options: [
      { id: "full-set", name: "Full set", detail: "4 items", price: 7500,
        includes: ["deep-cleanser", "foam-cleanser", "peeling-gel", "peel-off-mask"] },
      { id: "deep-cleanser", name: "Deep Cleanser", detail: "150 ml", price: 2000, code: "000320" },
      { id: "foam-cleanser", name: "Foam Cleanser", detail: "150 ml", price: 2000, code: "000300" },
      { id: "peeling-gel", name: "Peeling Gel", detail: "120 ml", price: 1900, code: "000314" },
      { id: "peel-off-mask", name: "Peel-Off Mask", detail: "120 ml", price: 1900, code: "000334" }
    ]
  },
  {
    id: "aqua-cream",
    name: "Aqua Cream",
    category: "skin-care",
    type: "single",
    image: "aqua-cream",
    line: "A light, refreshing moisturiser for everyday hydration.",
    about: "A light cream with refreshing moisture that sinks in without feeling heavy. An easy everyday step, morning and night.",
    options: [
      { id: "80-ml", name: "Aqua Cream", detail: "80 ml", price: 3000 }
    ]
  },

  /* ---------------- Sun & Base ---------------- */
  {
    id: "gold-collagen-cushion",
    name: "Gold Collagen Ampoule Cushion",
    category: "sun-base",
    type: "shade",
    bestSeller: true,
    image: "gold-collagen-cushion",
    line: "A dewy, even finish with light, buildable coverage.",
    about: "The New Gold Collagen Ampoule Cushion comes in a gold-trimmed compact with its own puff, for a fresh, dewy finish you can build up. Choose from five shades, from light Peach Vanilla to warm Caramel.",
    options: [
      { id: "01-peach-vanilla", name: "01 Peach Vanilla", price: 5700, swatch: "#f4d6c3" },
      { id: "02-natural-vanilla", name: "02 Natural Vanilla", price: 5700, swatch: "#efd1b1" },
      { id: "03-cream-beige", name: "03 Cream Beige", price: 5700, swatch: "#e6c29e" },
      { id: "04-sand", name: "04 Sand", price: 5700, swatch: "#d6aa80" },
      { id: "05-caramel", name: "05 Caramel", price: 5700, swatch: "#b98153" }
    ]
  },
  {
    id: "sun-stick",
    name: "Sun Stick",
    category: "sun-base",
    type: "choice",
    optionLabel: "Type",
    bestSeller: true,
    image: "sun-stick",
    line: "Swipe-on SPF50+ protection that goes wherever you do.",
    about: "The Sun Stick is easy to carry and quick to reapply through the day. The Derma Calming Sun Stick is made to soothe delicate skin.",
    options: [
      { id: "sun-stick", name: "Sun Stick", detail: "15 g", price: 2200, code: "000400" },
      { id: "derma-calming", name: "Derma Calming Sun Stick", detail: "16 g", price: 2500 }
    ]
  },
  {
    id: "sunscreen",
    name: "Sunscreen",
    category: "sun-base",
    type: "choice",
    optionLabel: "Type",
    image: "sunscreen",
    line: "Everyday SPF50+ sun protection, in three versions.",
    about: "Absolute Sunscreen is a light, essence-type sun protector. Atomy Sunscreen comes in Beige and White, 60 ml each.",
    options: [
      { id: "absolute", name: "Absolute Sunscreen", detail: "40 ml", price: 2200, code: "000276" },
      { id: "beige", name: "Sunscreen Beige", detail: "60 ml", price: 2000, code: "000280" },
      { id: "white", name: "Sunscreen White", detail: "60 ml", price: 2000, code: "000270" }
    ]
  },
  {
    id: "absolute-bb",
    name: "Absolute BB",
    category: "sun-base",
    type: "shade",
    image: "absolute-bb",
    line: "A light, natural finish in two shades.",
    about: "Absolute BB evens out the look of skin with a light, natural finish. No.21 suits lighter skin tones and No.23 suits natural to medium tones.",
    options: [
      { id: "no-21", name: "No.21", price: 3000, swatch: "#eecba9" },
      { id: "no-23", name: "No.23", price: 3000, swatch: "#dcaf89" }
    ]
  },
  {
    id: "healthy-glow-base",
    name: "Healthy Glow Base",
    category: "sun-base",
    type: "single",
    image: "healthy-glow-base",
    line: "A rosy, radiant base with SPF30 PA++.",
    about: "Made with rose pearls for a radiant, glowing finish. Wear it on its own, or under foundation for extra glow.",
    options: [
      { id: "33-ml", name: "Healthy Glow Base", detail: "33 ml · SPF30 PA++", price: 2650, code: "000266" }
    ]
  },

  /* ---------------- Health ---------------- */
  {
    id: "hemo-him",
    name: "Hemo Him",
    category: "health",
    type: "choice",
    optionLabel: "Pack size",
    defaultOption: "60-packs",
    bestSeller: true,
    image: "hemo-him",
    line: "A daily herbal drink in easy single-serve packs.",
    about: "A herbal extract drink made with Angelica root, in single-serve 20 ml packs. Choose a supply from 15 days to four months.",
    options: [
      { id: "30-packs", name: "30 packs", detail: "15 days", price: 14000, code: "000014" },
      { id: "60-packs", name: "60 packs", detail: "1 month", price: 18000, code: "000011" },
      { id: "120-packs", name: "120 packs", detail: "2 months", price: 30000, code: "000013" },
      { id: "benefit", name: "Benefit pack", detail: "4 × 60 packs · 4 months", price: 57000, code: "000012" }
    ]
  },
  {
    id: "vitamin-c",
    name: "Vitamin C",
    category: "health",
    type: "choice",
    optionLabel: "Option",
    image: "vitamin-c",
    line: "Daily vitamin C, in the strength and supply you prefer.",
    about: "Atomy vitamin C for your daily routine. Choose a one-month or two-month supply.",
    options: [
      { id: "120-capsules", name: "120 capsules", detail: "2 months", price: 6500, code: "004078" },
      { id: "500mg-90", name: "500 mg · 90 capsules", detail: "1 month", price: 4500 },
      { id: "2000mg-90", name: "2000 mg · 90 capsules", detail: "1 month", price: 5500 }
    ]
  },
  {
    id: "alaska-omega-3",
    name: "Alaska E-Omega 3",
    category: "health",
    type: "single",
    image: "alaska-omega-3",
    line: "Omega-3 capsules with EPA, DHA and vitamin E.",
    about: "Omega-3 oil with EPA and DHA, plus vitamin E, in an easy daily capsule. 180 capsules per bottle.",
    options: [
      { id: "180-capsules", name: "Alaska E-Omega 3", detail: "180 capsules", price: 5200, code: "000460" }
    ]
  },
  {
    id: "pro-packed-tamin",
    name: "Pro Packed-Tamin",
    category: "health",
    type: "single",
    image: "pro-packed-tamin",
    line: "A daily multivitamin with 13 vitamins and 8 minerals.",
    about: "Thirteen vitamins and eight minerals together in one supplement. 120 capsules per bottle.",
    options: [
      { id: "120-capsules", name: "Pro Packed-Tamin", detail: "120 capsules", price: 6200, code: "000260" }
    ]
  },

  /* ---------------- Hair & Body ---------------- */
  {
    id: "hair-essential-oil",
    name: "Hair Essential Oil",
    category: "hair-body",
    type: "single",
    image: "hair-essential-oil",
    line: "A lightweight oil for smooth, nourished-looking hair.",
    about: "A lightweight hair oil infused with essential oils, bringing nourishing moisture to dry, brittle hair without weighing it down.",
    options: [
      { id: "100-ml", name: "Hair Essential Oil", detail: "100 ml", price: 2950, code: "000681" }
    ]
  }
];

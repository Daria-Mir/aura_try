// Fallback/Seed database for clothing and haircare items.
// Since these aren't easily searchable via simple free public APIs, we seed a premium database.
// Makeup items will be pulled live from the open Makeup API and filtered.

export const FASHION_PRODUCTS = [
  // WINTER (Cool & Dark/Bright)
  {
    id: "f_win_1",
    name: "Classic Cashmere Crewneck Sweater",
    brand: "Nordstrom Signature",
    category: "fashion",
    subcategory: "sweater",
    season: "winter",
    colorName: "Royal Sapphire Blue",
    hex: "#002fa7",
    image: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=400&h=400&q=80",
    searchUrl: "https://www.google.com/search?tbm=shop&q=Royal+Blue+Cashmere+Sweater"
  },
  {
    id: "f_win_2",
    name: "Tailored Double-Breasted Wool Coat",
    brand: "Zara",
    category: "fashion",
    subcategory: "jacket",
    season: "winter",
    colorName: "Emerald Onyx",
    hex: "#004b49",
    image: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=400&h=400&q=80",
    searchUrl: "https://www.google.com/search?tbm=shop&q=Emerald+Green+Wool+Coat"
  },
  {
    id: "f_win_3",
    name: "Ribbed Midi Knit Dress",
    brand: "Mango",
    category: "fashion",
    subcategory: "dress",
    season: "winter",
    colorName: "Sleek Magenta",
    hex: "#ca1f7b",
    image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=400&h=400&q=80",
    searchUrl: "https://www.google.com/search?tbm=shop&q=Magenta+Knit+Dress"
  },
  {
    id: "f_win_4",
    name: "Essential Cotton Crew Tee",
    brand: "Everlane",
    category: "fashion",
    subcategory: "t-shirt",
    season: "winter",
    colorName: "Pure White",
    hex: "#ffffff",
    image: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=400&h=400&q=80",
    searchUrl: "https://www.google.com/search?tbm=shop&q=Everlane+Pure+White+Tshirt"
  },

  // AUTUMN (Warm & Muted/Dark)
  {
    id: "f_aut_1",
    name: "Oversized Corduroy Shacket",
    brand: "H&M",
    category: "fashion",
    subcategory: "jacket",
    season: "autumn",
    colorName: "Warm Terracotta",
    hex: "#c35237",
    image: "https://images.unsplash.com/photo-1611312449412-6cefac5dc3e4?auto=format&fit=crop&w=400&h=400&q=80",
    searchUrl: "https://www.google.com/search?tbm=shop&q=Terracotta+Corduroy+Jacket"
  },
  {
    id: "f_aut_2",
    name: "Cable-Knit Turtleneck Dress",
    brand: "Abercrombie & Fitch",
    category: "fashion",
    subcategory: "dress",
    season: "autumn",
    colorName: "Golden Olive",
    hex: "#556b2f",
    image: "https://images.unsplash.com/photo-1583846783214-7229a91b20ed?auto=format&fit=crop&w=400&h=400&q=80",
    searchUrl: "https://www.google.com/search?tbm=shop&q=Olive+Green+Knit+Dress"
  },
  {
    id: "f_aut_3",
    name: "Relaxed Linen Tee",
    brand: "Cuyana",
    category: "fashion",
    subcategory: "t-shirt",
    season: "autumn",
    colorName: "Mustard Gold",
    hex: "#e1ad01",
    image: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=400&h=400&q=80",
    searchUrl: "https://www.google.com/search?tbm=shop&q=Mustard+Yellow+Tshirt"
  },
  {
    id: "f_aut_4",
    name: "Cozy Chunky Cardigan",
    brand: "Madewell",
    category: "fashion",
    subcategory: "sweater",
    season: "autumn",
    colorName: "Spiced Cinnamon",
    hex: "#8e4a23",
    image: "https://images.unsplash.com/photo-1516762689617-e1cffcef479d?auto=format&fit=crop&w=400&h=400&q=80",
    searchUrl: "https://www.google.com/search?tbm=shop&q=Brown+Cinnamon+Cardigan+Sweater"
  },

  // SPRING (Warm & Light/Bright)
  {
    id: "f_spr_1",
    name: "Flowy Tiered Linen Sundress",
    brand: "Reformation",
    category: "fashion",
    subcategory: "dress",
    season: "spring",
    colorName: "Warm Apricot Peach",
    hex: "#fca381",
    image: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=400&h=400&q=80",
    searchUrl: "https://www.google.com/search?tbm=shop&q=Peach+Linen+Sundress"
  },
  {
    id: "f_spr_2",
    name: "Cropped Denim Utility Jacket",
    brand: "Levi's",
    category: "fashion",
    subcategory: "jacket",
    season: "spring",
    colorName: "Bright Daffodil Yellow",
    hex: "#fff07a",
    image: "https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=400&h=400&q=80",
    searchUrl: "https://www.google.com/search?tbm=shop&q=Yellow+Denim+Jacket"
  },
  {
    id: "f_spr_3",
    name: "Lightweight V-Neck Sweater",
    brand: "J.Crew",
    category: "fashion",
    subcategory: "sweater",
    season: "spring",
    colorName: "Fresh Mint Green",
    hex: "#98ff98",
    image: "https://images.unsplash.com/photo-1614975058789-41316d0e2e9c?auto=format&fit=crop&w=400&h=400&q=80",
    searchUrl: "https://www.google.com/search?tbm=shop&q=Mint+Green+Vneck+Sweater"
  },
  {
    id: "f_spr_4",
    name: "Supima Soft Cotton Pocket Tee",
    brand: "Uniqlo",
    category: "fashion",
    subcategory: "t-shirt",
    season: "spring",
    colorName: "Vibrant Coral Reef",
    hex: "#ff7f50",
    image: "https://images.unsplash.com/photo-1581655353564-df123a1eb820?auto=format&fit=crop&w=400&h=400&q=80",
    searchUrl: "https://www.google.com/search?tbm=shop&q=Coral+Orange+Tshirt"
  },

  // SUMMER (Cool & Light/Muted)
  {
    id: "f_sum_1",
    name: "Silk Button-Down Blouse",
    brand: "Equipment",
    category: "fashion",
    subcategory: "t-shirt",
    season: "summer",
    colorName: "Dusty Lavender",
    hex: "#b57edc",
    image: "https://images.unsplash.com/photo-1548624149-f9b1859aa7d0?auto=format&fit=crop&w=400&h=400&q=80",
    searchUrl: "https://www.google.com/search?tbm=shop&q=Lavender+Silk+Blouse"
  },
  {
    id: "f_sum_2",
    name: "Pastel Slip Dress",
    brand: "Aritzia",
    category: "fashion",
    subcategory: "dress",
    season: "summer",
    colorName: "Soft Powder Rose",
    hex: "#ffcbdb",
    image: "https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=400&h=400&q=80",
    searchUrl: "https://www.google.com/search?tbm=shop&q=Powder+Pink+Slip+Dress"
  },
  {
    id: "f_sum_3",
    name: "Fine Knit Summer Cardigan",
    brand: "Oak + Fort",
    category: "fashion",
    subcategory: "sweater",
    season: "summer",
    colorName: "Slate Mist Blue",
    hex: "#708090",
    image: "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=400&h=400&q=80",
    searchUrl: "https://www.google.com/search?tbm=shop&q=Slate+Blue+Knit+Cardigan"
  },
  {
    id: "f_sum_4",
    name: "Suede Trucker Jacket",
    brand: "AllSaints",
    category: "fashion",
    subcategory: "jacket",
    season: "summer",
    colorName: "Sage Herb Green",
    hex: "#8f9779",
    image: "https://images.unsplash.com/photo-1485462537746-965f33f7f6a7?auto=format&fit=crop&w=400&h=400&q=80",
    searchUrl: "https://www.google.com/search?tbm=shop&q=Sage+Green+Suede+Jacket"
  }
];

export const HAIR_PRODUCTS = [
  // FINE / STRAIGHT HAIR
  {
    id: "h_str_1",
    name: "Volume Injection Shampoo",
    brand: "Redken",
    category: "haircare",
    hairType: "straight",
    benefit: "Volumizing & Bodifying",
    description: "Lightweight shampoo formulated with Filloxane to provide instant volume to fine, flat, or straight hair.",
    image: "https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?auto=format&fit=crop&w=400&h=400&q=80",
    searchUrl: "https://www.sephora.com/search?keyword=Redken+Volume+Shampoo"
  },
  {
    id: "h_str_2",
    name: "Full Dry Volume & Texture Spray",
    brand: "Living Proof",
    category: "haircare",
    hairType: "straight",
    benefit: "Texture & Lift",
    description: "A versatile styling spray that delivers instant, long-lasting volume and messy texture for straight locks.",
    image: "https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&w=400&h=400&q=80",
    searchUrl: "https://www.sephora.com/search?keyword=Living+Proof+Dry+Volume+Spray"
  },

  // WAVY HAIR
  {
    id: "h_wav_1",
    name: "Wave Spray",
    brand: "OUAI",
    category: "haircare",
    hairType: "wavy",
    benefit: "Effortless Beachy Waves",
    description: "Rice protein-infused spray that creates beautiful, weightless waves with high shine and zero crunch.",
    image: "https://images.unsplash.com/photo-1526947425960-945c6e72858f?auto=format&fit=crop&w=400&h=400&q=80",
    searchUrl: "https://www.sephora.com/search?keyword=OUAI+Wave+Spray"
  },
  {
    id: "h_wav_2",
    name: "Be Curly Advanced Co-Wash",
    brand: "Aveda",
    category: "haircare",
    hairType: "wavy",
    benefit: "Frizz Control & Definition",
    description: "Sulfate-free conditioning wash that gently cleanses and moisturizes waves, enhancing their natural pattern.",
    image: "https://images.unsplash.com/photo-1556229174-5e42a09e45af?auto=format&fit=crop&w=400&h=400&q=80",
    searchUrl: "https://www.sephora.com/search?keyword=Aveda+Be+Curly+Wash"
  },

  // CURLY HAIR
  {
    id: "h_cur_1",
    name: "Curl Charisma Rice Amino + Avocado Leave-In",
    brand: "Briogeo",
    category: "haircare",
    hairType: "curly",
    benefit: "Moisture & Soft Definition",
    description: "Creamy leave-in conditioner that seals out frizz, locks in rich hydration, and shapes ringlets beautifully.",
    image: "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?auto=format&fit=crop&w=400&h=400&q=80",
    searchUrl: "https://www.sephora.com/search?keyword=Briogeo+Curl+Charisma+Leave-In"
  },
  {
    id: "h_cur_2",
    name: "Advanced Climate Control Heat & Humidity Gel",
    brand: "Ouidad",
    category: "haircare",
    hairType: "curly",
    benefit: "Strong Hold & Anti-Humidity",
    description: "Locks in moisture and defines curls with a flexible hold that shields against frizz in any climate.",
    image: "https://images.unsplash.com/photo-1601049676099-e7ed07d825b0?auto=format&fit=crop&w=400&h=400&q=80",
    searchUrl: "https://www.sephora.com/search?keyword=Ouidad+Climate+Control+Gel"
  },

  // COILY / KINKY HAIR
  {
    id: "h_coi_1",
    name: "Hydrating Leave-In Conditioner",
    brand: "PATTERN by Tracee Ellis Ross",
    category: "haircare",
    hairType: "coily",
    benefit: "Deep Moisture & detangling",
    description: "Richly moisturizing formula containing honey and jojoba oil to lock in slip and seal moisture for tight textures.",
    image: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=400&h=400&q=80",
    searchUrl: "https://www.sephora.com/search?keyword=Pattern+Leave+In+Conditioner"
  },
  {
    id: "h_coi_2",
    name: "Pomegranate & Honey Coil Sculpting Custard",
    brand: "Mielle Organics",
    category: "haircare",
    hairType: "coily",
    benefit: "Intense Shine & Definition",
    description: "Designed for Type 4 hair, this heavy custard defines coils, adds brilliant shine, and eliminates shrinkage.",
    image: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=400&h=400&q=80",
    searchUrl: "https://www.google.com/search?q=Mielle+Pomegranate+Honey+Coil+Custard"
  }
];

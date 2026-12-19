import { CATEGORIES, UNITS } from "./constants";
import { daysFromNow } from "./dates";

// ---------- Recipes (used when no AI key is configured or the AI call fails) ----------
export function fallbackRecipes(ingredients, servings = 2) {
  const list = ingredients.slice(0, 6);
  const main = list.join(", ");
  return [
    {
      title: "Everything stir-fry",
      minutes: 20,
      uses: list,
      extra: ["oil", "garlic", "soy sauce or spices"],
      steps: [
        "Chop everything into similar-sized pieces.",
        "Heat oil in a wide pan and add garlic.",
        `Cook the harder items first, then add the rest (${main}).`,
        "Season, toss on high heat for a few minutes and serve.",
      ],
      tip: `Scale quantities for ${servings} serving${servings > 1 ? "s" : ""}.`,
    },
    {
      title: "Clear-the-fridge soup",
      minutes: 30,
      uses: list,
      extra: ["water or stock", "salt", "pepper"],
      steps: [
        "Saute chopped onion or garlic in a pot.",
        "Add your ingredients and cover with water or stock.",
        "Simmer for 15 to 20 minutes until soft.",
        "Blend or mash lightly, then season.",
      ],
      tip: "Soup is the most forgiving way to use up soft vegetables.",
    },
    {
      title: "Loaded omelette or scramble",
      minutes: 10,
      uses: list.slice(0, 4),
      extra: ["eggs", "salt"],
      steps: [
        "Dice the ingredients small.",
        "Cook them briefly in a hot pan.",
        "Pour in beaten eggs and cook until just set.",
      ],
      tip: "Works for dairy and vegetables that are one day from expiry.",
    },
  ];
}

// ---------- Smart add (natural language to item fields) ----------
const CATEGORY_HINTS = {
  Dairy: ["milk", "curd", "yogurt", "yoghurt", "paneer", "cheese", "butter", "egg", "cream", "ghee"],
  Vegetables: ["tomato", "onion", "potato", "spinach", "carrot", "cabbage", "capsicum", "beans", "palak", "okra"],
  Fruits: ["banana", "apple", "mango", "orange", "grape", "papaya", "berry", "berries"],
  "Grains & bread": ["bread", "rice", "atta", "flour", "oats", "pasta", "roti"],
  "Meat & fish": ["chicken", "fish", "mutton", "prawn", "meat"],
  Drinks: ["juice", "soda", "coffee", "tea"],
};
const UNIT_MAP = {
  kg: "kg", g: "g", gram: "g", grams: "g", l: "L", litre: "L", litres: "L", liter: "L",
  liters: "L", ml: "ml", pack: "packs", packs: "packs", pcs: "pcs", piece: "pcs", pieces: "pcs",
};

export function fallbackParse(input) {
  let text = String(input).trim().replace(/\bhalf\b/gi, "0.5").replace(/\bquarter\b/gi, "0.25");
  let offset = null;

  const iso = text.match(/\d{4}-\d{2}-\d{2}/);
  let expiryDate = null;
  if (iso) {
    expiryDate = iso[0];
    text = text.replace(iso[0], " ");
  }
  const rel = text.match(/(\d+)\s*(day|week)s?/i);
  if (!expiryDate && rel) {
    offset = Number(rel[1]) * (rel[2].toLowerCase() === "week" ? 7 : 1);
    text = text.replace(rel[0], " ");
  } else if (/tomorrow/i.test(text)) {
    offset = 1;
    text = text.replace(/tomorrow/gi, " ");
  } else if (/today/i.test(text)) {
    offset = 0;
    text = text.replace(/today/gi, " ");
  }

  let quantity = 1;
  let unit = "pcs";
  const qty = text.match(/(\d+(?:\.\d+)?)\s*([a-zA-Z]+)?/);
  if (qty) {
    quantity = Number(qty[1]);
    const mapped = qty[2] && UNIT_MAP[qty[2].toLowerCase()];
    if (mapped) unit = mapped;
    text = text.replace(qty[0], mapped ? " " : ` ${qty[2] || ""} `);
  }

  const name = text
    .replace(/\b(expires?|expiring|expiry|in|on|bought|got|of|use|by|within|from|the|a|an|and|has|have|buy)\b/gi, " ")
    .replace(/[^\p{L}\p{N}\s&-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
  const finalName = name ? name.charAt(0).toUpperCase() + name.slice(1) : "New item";

  const lower = finalName.toLowerCase();
  const category =
    Object.keys(CATEGORY_HINTS).find((c) => CATEGORY_HINTS[c].some((w) => lower.includes(w))) || "Other";

  return {
    name: finalName.slice(0, 60),
    quantity: quantity > 0 ? quantity : 1,
    unit: UNITS.includes(unit) ? unit : "pcs",
    category: CATEGORIES.includes(category) ? category : "Other",
    expiryDate: expiryDate || daysFromNow(offset ?? 5),
    notes: "",
  };
}

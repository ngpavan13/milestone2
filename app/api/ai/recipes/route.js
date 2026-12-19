import { NextResponse } from "next/server";
import { aiConfigured, generateJSON, providerLabel } from "@/lib/ai";
import { fallbackRecipes } from "@/lib/fallback";
import { DIETS } from "@/lib/constants";

export const dynamic = "force-dynamic";

const SYSTEM =
  "You are a practical home-cooking assistant that helps people use food before it expires. " +
  "Reply with a single JSON object and nothing else.";

const text = (v, max) => String(v ?? "").trim().slice(0, max);
const list = (v, max, len) => (Array.isArray(v) ? v.map((s) => text(s, len)).filter(Boolean).slice(0, max) : []);

function sanitize(recipes) {
  if (!Array.isArray(recipes)) return [];
  return recipes
    .slice(0, 3)
    .map((r) => ({
      title: text(r?.title, 80),
      minutes: Math.min(Math.max(Number(r?.minutes) || 20, 5), 240),
      uses: list(r?.uses, 10, 40),
      extra: list(r?.extra, 6, 40),
      steps: list(r?.steps, 8, 240),
      tip: text(r?.tip, 200),
    }))
    .filter((r) => r.title && r.steps.length > 0);
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be JSON." }, { status: 400 });
  }

  const ingredients = list(body.ingredients, 15, 60);
  if (ingredients.length === 0) {
    return NextResponse.json({ error: "Select at least one ingredient." }, { status: 422 });
  }
  const diet = DIETS.includes(body.diet) ? body.diet : "No preference";
  const servings = Math.min(Math.max(Math.round(Number(body.servings)) || 2, 1), 8);

  if (!aiConfigured()) {
    return NextResponse.json({
      recipes: fallbackRecipes(ingredients, servings),
      source: "offline",
      notice: "No AI key is set, so these are basic ideas. Add a key in .env.local for tailored recipes.",
    });
  }

  const prompt =
    `Ingredients that will expire soon: ${ingredients.join(", ")}.\n` +
    `Dietary preference: ${diet}. Servings: ${servings}.\n` +
    "Suggest 3 different recipes that use as many of these ingredients as possible. " +
    "Assume the cook already has salt, oil, water and common spices. " +
    'Return JSON shaped exactly like {"recipes":[{"title":string,"minutes":number,' +
    '"uses":string[] (only items from the list above),"extra":string[] (other things needed, max 4),' +
    '"steps":string[] (3 to 6 short steps),"tip":string (one sentence on storage or substitutions)}]}.';

  try {
    const data = await generateJSON({ system: SYSTEM, prompt });
    const recipes = sanitize(data.recipes);
    if (recipes.length === 0) throw new Error("No usable recipes returned.");
    return NextResponse.json({ recipes, source: providerLabel() });
  } catch (err) {
    console.error("Recipe AI error:", err.message);
    return NextResponse.json({
      recipes: fallbackRecipes(ingredients, servings),
      source: "offline",
      notice: `${providerLabel()} could not be reached, so these are basic ideas. Try again in a moment.`,
    });
  }
}

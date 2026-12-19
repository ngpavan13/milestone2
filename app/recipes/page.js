"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { usePantry } from "@/context/PantryContext";
import { api } from "@/lib/api";
import { DIETS } from "@/lib/constants";
import { daysUntil, getStatus } from "@/lib/dates";
import RecipeCard from "@/components/RecipeCard";
import { EmptyState, ErrorBanner, Spinner } from "@/components/Feedback";

const TONE = { fresh: "border-leaf", soon: "border-sun", expired: "border-stamp" };

export default function RecipesPage() {
  const { items, loading: pantryLoading, error: pantryError, refresh } = usePantry();

  const [selected, setSelected] = useState([]);
  const [diet, setDiet] = useState(DIETS[0]);
  const [servings, setServings] = useState(2);
  const [result, setResult] = useState(null); // { recipes, source, notice }
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState(null);
  const preselected = useRef(false);

  const sorted = useMemo(
    () => [...items].sort((a, b) => daysUntil(a.expiryDate) - daysUntil(b.expiryDate)),
    [items]
  );

  // Pre-tick whatever expires soonest, once the pantry has loaded.
  useEffect(() => {
    if (preselected.current || sorted.length === 0) return;
    preselected.current = true;
    const urgent = sorted.filter((i) => daysUntil(i.expiryDate) <= 3).slice(0, 6);
    setSelected((urgent.length > 0 ? urgent : sorted.slice(0, 3)).map((i) => i.id));
  }, [sorted]);

  const toggle = (id) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const generate = async () => {
    setGenerating(true);
    setError(null);
    try {
      const ingredients = sorted.filter((i) => selected.includes(i.id)).map((i) => i.name);
      setResult(await api.suggestRecipes({ ingredients, diet, servings }));
    } catch (err) {
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Recipes from your shelves</h1>
        <p className="mt-1 max-w-xl text-ink-soft">Pick the ingredients to use up and get three recipes built around them.</p>
      </div>

      {pantryLoading && <Spinner label="Loading your pantry" />}
      {pantryError && <ErrorBanner message={pantryError} onRetry={refresh} />}

      {!pantryLoading && !pantryError && sorted.length === 0 && (
        <EmptyState
          title="Nothing to cook with yet"
          action={
            <Link href="/pantry" className="btn btn-primary">
              Add items to your pantry
            </Link>
          }
        >
          Recipes are built from the items in your pantry.
        </EmptyState>
      )}

      {sorted.length > 0 && (
        <section className="space-y-5 rounded-md border border-line bg-white p-5">
          <fieldset>
            <legend className="label">Ingredients to use up ({selected.length} selected)</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {sorted.map((item) => {
                const on = selected.includes(item.id);
                const days = daysUntil(item.expiryDate);
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggle(item.id)}
                    className={`rounded-full border-2 px-3 py-1 text-sm transition-colors ${TONE[getStatus(days)]} ${
                      on ? "bg-ink text-white !border-ink" : "bg-white hover:bg-fridge-deep"
                    }`}
                  >
                    {item.name}
                    <span className={on ? "ml-1.5 text-white/70" : "ml-1.5 text-ink-soft"}>
                      {days < 0 ? "expired" : days === 0 ? "today" : `${days}d`}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label htmlFor="diet" className="label">
                Diet
              </label>
              <select id="diet" value={diet} onChange={(e) => setDiet(e.target.value)} className="field">
                {DIETS.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="servings" className="label">
                Servings
              </label>
              <input
                id="servings"
                type="number"
                min={1}
                max={8}
                value={servings}
                onChange={(e) => setServings(Number(e.target.value))}
                className="field"
              />
            </div>
          </div>

          <button onClick={generate} disabled={generating || selected.length === 0} className="btn btn-primary">
            {generating ? "Cooking up ideas..." : "Get recipes"}
          </button>
        </section>
      )}

      {error && <ErrorBanner message={error} onRetry={generate} />}
      {generating && <Spinner label="Asking the AI for recipes" />}

      {!generating && result && (
        <section className="space-y-4" aria-live="polite">
          <p className="text-sm text-ink-soft">
            {result.source === "offline" ? result.notice : `Recipes written by ${result.source} for your ingredients.`}
          </p>
          {result.recipes.map((recipe, i) => (
            <RecipeCard key={`${recipe.title}-${i}`} recipe={recipe} />
          ))}
        </section>
      )}
    </div>
  );
}

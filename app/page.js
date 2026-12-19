"use client";

import Link from "next/link";
import { useMemo } from "react";
import { usePantry } from "@/context/PantryContext";
import { daysUntil } from "@/lib/dates";
import ItemList from "@/components/ItemList";
import { ErrorBanner, Spinner } from "@/components/Feedback";

const SEGMENTS = [
  { key: "expired", label: "expired", bar: "bg-stamp" },
  { key: "soon", label: "expiring soon", bar: "bg-sun" },
  { key: "fresh", label: "fresh", bar: "bg-leaf" },
];

export default function HomePage() {
  const { items, loading, error, stats, refresh } = usePantry();

  const useFirst = useMemo(
    () =>
      items
        .filter((item) => daysUntil(item.expiryDate) <= 3)
        .sort((a, b) => daysUntil(a.expiryDate) - daysUntil(b.expiryDate)),
    [items]
  );
  const waiting = stats.soon + stats.expired;

  let headline = "Checking your shelves...";
  if (!loading && !error) {
    headline =
      waiting === 0
        ? "Nothing is about to expire."
        : `${waiting} ${waiting === 1 ? "item needs" : "items need"} your attention in the next 3 days.`;
  }

  return (
    <div className="space-y-10">
      <section>
        <h1 className="max-w-2xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl">{headline}</h1>
        <p className="mt-3 max-w-xl text-ink-soft">
          Food waste starts with forgetting. PantryPal keeps the dates in one place and turns whatever is running out into dinner.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/recipes" className="btn btn-primary">
            Cook with what is expiring
          </Link>
          <Link href="/pantry" className="btn btn-ghost">
            Open pantry
          </Link>
        </div>
      </section>

      {error && <ErrorBanner message={error} onRetry={refresh} />}
      {loading && <Spinner label="Loading your pantry" />}

      {!loading && !error && (
        <>
          <section aria-label="Pantry summary">
            <p className="mb-2 text-sm text-ink-soft">
              {stats.total} {stats.total === 1 ? "item" : "items"} on your shelves
            </p>
            {stats.total > 0 && (
              <div className="flex h-3 overflow-hidden rounded-full bg-line" role="img" aria-label={`${stats.fresh} fresh, ${stats.soon} expiring soon, ${stats.expired} expired`}>
                {SEGMENTS.map(({ key, bar }) =>
                  stats[key] > 0 ? <div key={key} className={bar} style={{ width: `${(stats[key] / stats.total) * 100}%` }} /> : null
                )}
              </div>
            )}
            <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
              {SEGMENTS.map(({ key, label, bar }) => (
                <li key={key} className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${bar}`} />
                  {stats[key]} {label}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="mb-3 text-2xl font-semibold">Use these first</h2>
            {useFirst.length > 0 ? (
              <ItemList items={useFirst} />
            ) : (
              <p className="rounded-md border border-dashed border-line bg-white p-6 text-sm text-ink-soft">
                Everything has more than 3 days left. Add new groceries in the pantry as you buy them.
              </p>
            )}
          </section>
        </>
      )}
    </div>
  );
}

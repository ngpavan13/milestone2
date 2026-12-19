"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { usePantry } from "@/context/PantryContext";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/pantry", label: "Pantry" },
  { href: "/recipes", label: "Recipes" },
];

export default function Navbar() {
  const pathname = usePathname();
  const { stats } = usePantry();
  const urgent = stats.soon + stats.expired;

  return (
    <header className="border-b border-line bg-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3">
        <Link href="/" className="text-xl font-bold tracking-tight">
          PantryPal
        </Link>
        <nav aria-label="Main" className="flex gap-1">
          {LINKS.map(({ href, label }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                  active ? "bg-ink text-white" : "text-ink hover:bg-fridge-deep"
                }`}
              >
                {label}
                {href === "/pantry" && urgent > 0 && (
                  <span className="rounded-full bg-stamp px-1.5 text-xs font-semibold text-white">{urgent}</span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

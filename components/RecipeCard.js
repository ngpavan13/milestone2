export default function RecipeCard({ recipe }) {
  const { title, minutes, uses, extra, steps, tip } = recipe;
  return (
    <article className="rounded-md border border-line bg-white p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-xl font-semibold">{title}</h3>
        <span className="text-sm text-ink-soft">{minutes} min</span>
      </div>

      <p className="mt-3 text-sm">
        <span className="font-semibold">Uses up:</span> {uses.join(", ")}
      </p>
      {extra.length > 0 && (
        <p className="mt-1 text-sm text-ink-soft">
          <span className="font-semibold text-ink">You will also need:</span> {extra.join(", ")}
        </p>
      )}

      <ol className="mt-4 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed">
        {steps.map((step, i) => (
          <li key={i}>{step}</li>
        ))}
      </ol>
      {tip && <p className="mt-4 border-t border-line pt-3 text-sm text-ink-soft">{tip}</p>}
    </article>
  );
}

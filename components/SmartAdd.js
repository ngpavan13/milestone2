"use client";

import { useState } from "react";
import { api } from "@/lib/api";

const EXAMPLES = ["2 L milk, use within 4 days", "half kg paneer expires tomorrow", "6 bananas"];

// AI feature 1: describe an item in plain words and the form is filled in for you.
export default function SmartAdd({ onParsed }) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const { item } = await api.parseItem(text);
      onParsed(item);
      setText("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-md border border-line bg-white p-4">
      <label htmlFor="smart-add" className="label">
        Describe what you bought
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id="smart-add"
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="field"
          placeholder={EXAMPLES[0]}
          maxLength={200}
        />
        <button type="submit" disabled={loading || text.trim().length < 2} className="btn btn-primary shrink-0">
          {loading ? "Reading..." : "Fill the form"}
        </button>
      </div>
      <p className="mt-2 text-sm text-ink-soft">Try: {EXAMPLES.slice(1).join(" or ")}. You can still edit everything before saving.</p>
      {error && (
        <p role="alert" className="mt-2 text-sm text-stamp">
          {error}
        </p>
      )}
    </form>
  );
}

import { CATEGORIES, UNITS } from "./constants";

// Shared by the form (client) and the API routes (server).
export function validateItem(v = {}) {
  const errors = {};
  const name = String(v.name ?? "").trim();
  if (!name) errors.name = "Give the item a name.";
  else if (name.length > 60) errors.name = "Keep the name under 60 characters.";

  const qty = Number(v.quantity);
  if (v.quantity === "" || v.quantity == null || Number.isNaN(qty) || qty <= 0)
    errors.quantity = "Enter an amount greater than 0.";
  else if (qty > 10000) errors.quantity = "That amount looks too large.";

  if (!UNITS.includes(v.unit)) errors.unit = "Choose a unit.";
  if (!CATEGORIES.includes(v.category)) errors.category = "Choose a category.";

  const date = String(v.expiryDate ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)))
    errors.expiryDate = "Pick the date printed on the pack.";

  if (String(v.notes ?? "").length > 200)
    errors.notes = "Keep notes under 200 characters.";
  return errors;
}

export function normalizeItem(v) {
  return {
    name: String(v.name).trim(),
    quantity: Number(v.quantity),
    unit: v.unit,
    category: v.category,
    expiryDate: v.expiryDate,
    notes: String(v.notes ?? "").trim(),
  };
}

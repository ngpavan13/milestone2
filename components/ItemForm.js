"use client";

import { useState } from "react";
import { CATEGORIES, EMPTY_ITEM, UNITS } from "@/lib/constants";
import { daysFromNow } from "@/lib/dates";
import { normalizeItem, validateItem } from "@/lib/validate";

function Field({ id, label, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-stamp">
          {error}
        </p>
      )}
    </div>
  );
}

// Controlled form with client-side validation. The parent gives it a `key` so it resets per item.
export default function ItemForm({ initialValues, submitLabel = "Save item", onSubmit, onCancel }) {
  const [values, setValues] = useState({
    ...EMPTY_ITEM,
    expiryDate: daysFromNow(5),
    ...initialValues,
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validateItem(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    setSubmitError(null);
    try {
      await onSubmit(normalizeItem(values));
    } catch (err) {
      if (err.fields) setErrors(err.fields);
      setSubmitError(err.message);
      setSubmitting(false);
    }
  };

  const cls = (name) => `field ${errors[name] ? "field-error" : ""}`;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <Field id="name" label="Name" error={errors.name}>
        <input id="name" name="name" value={values.name} onChange={handleChange} className={cls("name")} placeholder="Milk" autoFocus />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field id="quantity" label="Amount" error={errors.quantity}>
          <input id="quantity" name="quantity" type="number" step="any" min="0" value={values.quantity} onChange={handleChange} className={cls("quantity")} />
        </Field>
        <Field id="unit" label="Unit" error={errors.unit}>
          <select id="unit" name="unit" value={values.unit} onChange={handleChange} className={cls("unit")}>
            {UNITS.map((u) => (
              <option key={u}>{u}</option>
            ))}
          </select>
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field id="category" label="Category" error={errors.category}>
          <select id="category" name="category" value={values.category} onChange={handleChange} className={cls("category")}>
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </Field>
        <Field id="expiryDate" label="Use by" error={errors.expiryDate}>
          <input id="expiryDate" name="expiryDate" type="date" value={values.expiryDate} onChange={handleChange} className={cls("expiryDate")} />
        </Field>
      </div>

      <Field id="notes" label="Notes (optional)" error={errors.notes}>
        <textarea id="notes" name="notes" rows={2} value={values.notes} onChange={handleChange} className={cls("notes")} placeholder="Opened, half left" />
      </Field>

      {submitError && (
        <p role="alert" className="text-sm text-stamp">
          {submitError}
        </p>
      )}

      <div className="flex justify-end gap-2 pt-1">
        <button type="button" onClick={onCancel} className="btn btn-ghost">
          Cancel
        </button>
        <button type="submit" disabled={submitting} className="btn btn-primary">
          {submitting ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}

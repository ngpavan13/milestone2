"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { daysUntil, getStatus } from "@/lib/dates";

const PantryContext = createContext(null);

export function PantryProvider({ children }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await api.listItems());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Mutations throw so the calling form can show the message next to its fields.
  const addItem = useCallback(async (values) => {
    const created = await api.createItem(values);
    setItems((prev) => [created, ...prev]);
    return created;
  }, []);

  const updateItem = useCallback(async (id, values) => {
    const updated = await api.updateItem(id, values);
    setItems((prev) => prev.map((item) => (item.id === id ? updated : item)));
    return updated;
  }, []);

  const removeItem = useCallback(async (id) => {
    await api.deleteItem(id);
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const stats = useMemo(() => {
    const counts = { fresh: 0, soon: 0, expired: 0 };
    items.forEach((item) => {
      counts[getStatus(daysUntil(item.expiryDate))] += 1;
    });
    return { total: items.length, ...counts };
  }, [items]);

  const value = useMemo(
    () => ({ items, loading, error, stats, refresh, addItem, updateItem, removeItem }),
    [items, loading, error, stats, refresh, addItem, updateItem, removeItem]
  );

  return <PantryContext.Provider value={value}>{children}</PantryContext.Provider>;
}

export function usePantry() {
  const ctx = useContext(PantryContext);
  if (!ctx) throw new Error("usePantry must be used inside <PantryProvider>.");
  return ctx;
}

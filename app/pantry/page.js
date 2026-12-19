"use client";

import { useMemo, useState } from "react";
import { usePantry } from "@/context/PantryContext";
import { CATEGORIES } from "@/lib/constants";
import { daysUntil, getStatus } from "@/lib/dates";
import ItemList from "@/components/ItemList";
import ItemForm from "@/components/ItemForm";
import Modal from "@/components/Modal";
import SmartAdd from "@/components/SmartAdd";
import { EmptyState, ErrorBanner, Spinner } from "@/components/Feedback";

export default function PantryPage() {
  const { items, loading, error, refresh, addItem, updateItem, removeItem } = usePantry();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("expiry");
  const [modal, setModal] = useState(null); // { mode: "add" | "edit", values, id? }
  const [notice, setNotice] = useState(null);
  const [actionError, setActionError] = useState(null);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items
      .filter((item) => (q ? item.name.toLowerCase().includes(q) : true))
      .filter((item) => (category === "All" ? true : item.category === category))
      .filter((item) => (status === "all" ? true : getStatus(daysUntil(item.expiryDate)) === status))
      .sort((a, b) =>
        sort === "name" ? a.name.localeCompare(b.name) : daysUntil(a.expiryDate) - daysUntil(b.expiryDate)
      );
  }, [items, search, category, status, sort]);

  const flash = (message) => {
    setNotice(message);
    setTimeout(() => setNotice(null), 3000);
  };

  const closeModal = () => setModal(null);

  const handleSave = async (values) => {
    if (modal.mode === "edit") {
      await updateItem(modal.id, values);
      flash(`${values.name} updated.`);
    } else {
      await addItem(values);
      flash(`${values.name} added.`);
    }
    closeModal();
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete ${item.name}?`)) return;
    setActionError(null);
    try {
      await removeItem(item.id);
      flash(`${item.name} deleted.`);
    } catch (err) {
      setActionError(err.message);
    }
  };

  const filtersActive = search || category !== "All" || status !== "all";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-3xl font-bold tracking-tight">Your pantry</h1>
        <button onClick={() => setModal({ mode: "add", values: {} })} className="btn btn-primary">
          Add item
        </button>
      </div>

      <SmartAdd onParsed={(values) => setModal({ mode: "add", values })} />

      {notice && (
        <p role="status" className="rounded-md bg-leaf/10 px-4 py-2 text-sm text-leaf">
          {notice}
        </p>
      )}
      {actionError && <ErrorBanner message={actionError} />}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <input aria-label="Search items" value={search} onChange={(e) => setSearch(e.target.value)} className="field" placeholder="Search by name" />
        <select aria-label="Filter by category" value={category} onChange={(e) => setCategory(e.target.value)} className="field">
          <option>All</option>
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)} className="field">
          <option value="all">Any status</option>
          <option value="expired">Expired</option>
          <option value="soon">Expiring soon</option>
          <option value="fresh">Fresh</option>
        </select>
        <select aria-label="Sort items" value={sort} onChange={(e) => setSort(e.target.value)} className="field">
          <option value="expiry">Soonest to expire first</option>
          <option value="name">Name A to Z</option>
        </select>
      </div>

      {loading && <Spinner label="Loading your pantry" />}
      {error && <ErrorBanner message={error} onRetry={refresh} />}

      {!loading && !error && visible.length > 0 && (
        <ItemList
          items={visible}
          onEdit={(item) => setModal({ mode: "edit", id: item.id, values: item })}
          onDelete={handleDelete}
        />
      )}

      {!loading && !error && visible.length === 0 && (
        <EmptyState
          title={filtersActive ? "No items match these filters" : "Your pantry is empty"}
          action={
            filtersActive ? (
              <button
                className="btn btn-ghost"
                onClick={() => {
                  setSearch("");
                  setCategory("All");
                  setStatus("all");
                }}
              >
                Clear filters
              </button>
            ) : (
              <button className="btn btn-primary" onClick={() => setModal({ mode: "add", values: {} })}>
                Add your first item
              </button>
            )
          }
        >
          {filtersActive ? "Try a different search or clear the filters." : "Add what you bought and PantryPal will watch the dates."}
        </EmptyState>
      )}

      {modal && (
        <Modal title={modal.mode === "edit" ? "Edit item" : "Add item"} onClose={closeModal}>
          <ItemForm
            key={modal.id ?? JSON.stringify(modal.values)}
            initialValues={modal.values}
            submitLabel={modal.mode === "edit" ? "Save changes" : "Add item"}
            onSubmit={handleSave}
            onCancel={closeModal}
          />
        </Modal>
      )}
    </div>
  );
}

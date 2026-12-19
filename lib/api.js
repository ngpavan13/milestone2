// Browser-side helpers that call the REST API with fetch.
const KEY = "pantrypal-client-id";

export function getClientId() {
  try {
    let id = localStorage.getItem(KEY);
    if (!id) {
      id =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `c-${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
      localStorage.setItem(KEY, id);
    }
    return id;
  } catch {
    return "anonymous-session";
  }
}

async function request(url, options = {}) {
  let res;
  try {
    res = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        "x-client-id": getClientId(),
        ...(options.headers || {}),
      },
    });
  } catch {
    throw new Error("Could not reach the server. Check your connection and try again.");
  }
  let data = null;
  try {
    data = await res.json();
  } catch {}
  if (!res.ok) {
    const err = new Error(data?.error || `Request failed (${res.status})`);
    err.fields = data?.errors;
    throw err;
  }
  return data;
}

export const api = {
  listItems: () => request("/api/items", { cache: "no-store" }).then((d) => d.items),
  createItem: (values) =>
    request("/api/items", { method: "POST", body: JSON.stringify(values) }).then((d) => d.item),
  updateItem: (id, values) =>
    request(`/api/items/${id}`, { method: "PUT", body: JSON.stringify(values) }).then((d) => d.item),
  deleteItem: (id) => request(`/api/items/${id}`, { method: "DELETE" }),
  suggestRecipes: (payload) =>
    request("/api/ai/recipes", { method: "POST", body: JSON.stringify(payload) }),
  parseItem: (text) =>
    request("/api/ai/parse", { method: "POST", body: JSON.stringify({ text }) }),
};

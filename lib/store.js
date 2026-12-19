import fs from "fs/promises";
import path from "path";
import os from "os";
import { randomUUID } from "crypto";
import { daysFromNow } from "./dates";

// Simple JSON-file database. On Vercel only /tmp is writable (and it is not permanent),
// so for a long-lived deployment swap this module for Supabase / MongoDB / Postgres.
const FILE = process.env.VERCEL
  ? path.join(os.tmpdir(), "pantrypal.json")
  : path.join(process.cwd(), "data", "pantry.json");

let cache = null;

async function load() {
  if (cache) return cache;
  try {
    cache = JSON.parse(await fs.readFile(FILE, "utf8"));
  } catch {
    cache = {};
  }
  return cache;
}

async function save() {
  try {
    await fs.mkdir(path.dirname(FILE), { recursive: true });
    await fs.writeFile(FILE, JSON.stringify(cache, null, 2));
  } catch (err) {
    console.warn("Could not persist pantry data:", err.message);
  }
}

function seed() {
  const make = (name, quantity, unit, category, offset, notes = "") => ({
    id: randomUUID(),
    name,
    quantity,
    unit,
    category,
    expiryDate: daysFromNow(offset),
    notes,
    createdAt: new Date().toISOString(),
  });
  return [
    make("Milk", 1, "L", "Dairy", 1, "Opened yesterday"),
    make("Spinach", 250, "g", "Vegetables", 1),
    make("Tomatoes", 500, "g", "Vegetables", 2),
    make("Paneer", 200, "g", "Dairy", 3),
    make("Bananas", 4, "pcs", "Fruits", -1, "Getting spotty"),
    make("Bread", 1, "packs", "Grains & bread", 4),
    make("Eggs", 6, "pcs", "Dairy", 9),
    make("Basmati rice", 2, "kg", "Pantry staples", 180),
  ];
}

export async function listItems(clientId) {
  const db = await load();
  if (!db[clientId]) {
    db[clientId] = seed();
    await save();
  }
  return db[clientId];
}

export async function createItem(clientId, data) {
  const items = await listItems(clientId);
  const item = { id: randomUUID(), ...data, createdAt: new Date().toISOString() };
  items.unshift(item);
  await save();
  return item;
}

export async function updateItem(clientId, id, data) {
  const items = await listItems(clientId);
  const index = items.findIndex((i) => i.id === id);
  if (index === -1) return null;
  items[index] = { ...items[index], ...data };
  await save();
  return items[index];
}

export async function deleteItem(clientId, id) {
  const items = await listItems(clientId);
  const index = items.findIndex((i) => i.id === id);
  if (index === -1) return false;
  items.splice(index, 1);
  await save();
  return true;
}

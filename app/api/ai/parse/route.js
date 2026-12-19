import { NextResponse } from "next/server";
import { aiConfigured, generateJSON, providerLabel } from "@/lib/ai";
import { fallbackParse } from "@/lib/fallback";
import { CATEGORIES, UNITS } from "@/lib/constants";
import { daysFromNow } from "@/lib/dates";
import { validateItem, normalizeItem } from "@/lib/validate";

export const dynamic = "force-dynamic";

const SYSTEM =
  "You turn a short sentence about a grocery item into structured data. " +
  "Reply with a single JSON object and nothing else.";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be JSON." }, { status: 400 });
  }
  const text = String(body.text ?? "").trim().slice(0, 200);
  if (text.length < 2) {
    return NextResponse.json({ error: "Describe the item first, for example “2 L milk, expires in 4 days”." }, { status: 422 });
  }

  if (aiConfigured()) {
    const prompt =
      `Today's date is ${daysFromNow(0)}.\nSentence: "${text}"\n` +
      `Return JSON with keys name (string), quantity (number), unit (one of ${UNITS.join(", ")}), ` +
      `category (one of ${CATEGORIES.join(", ")}), expiryDate (YYYY-MM-DD; estimate a typical shelf life if the sentence gives none), ` +
      "notes (short string, may be empty).";
    try {
      const data = await generateJSON({ system: SYSTEM, prompt });
      const candidate = {
        name: data.name,
        quantity: data.quantity,
        unit: UNITS.includes(data.unit) ? data.unit : "pcs",
        category: CATEGORIES.includes(data.category) ? data.category : "Other",
        expiryDate: data.expiryDate,
        notes: data.notes ?? "",
      };
      if (Object.keys(validateItem(candidate)).length === 0) {
        return NextResponse.json({ item: normalizeItem(candidate), source: providerLabel() });
      }
    } catch (err) {
      console.error("Parse AI error:", err.message);
    }
  }

  return NextResponse.json({ item: fallbackParse(text), source: "offline" });
}

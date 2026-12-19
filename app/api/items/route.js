import { NextResponse } from "next/server";
import { listItems, createItem } from "@/lib/store";
import { validateItem, normalizeItem } from "@/lib/validate";
import { getClientId } from "@/lib/request";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const clientId = getClientId(request);
  if (!clientId) return NextResponse.json({ error: "Missing client id." }, { status: 400 });
  const items = await listItems(clientId);
  return NextResponse.json({ items });
}

export async function POST(request) {
  const clientId = getClientId(request);
  if (!clientId) return NextResponse.json({ error: "Missing client id." }, { status: 400 });

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be JSON." }, { status: 400 });
  }
  const errors = validateItem(body);
  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ error: "Please fix the highlighted fields.", errors }, { status: 422 });
  }
  const item = await createItem(clientId, normalizeItem(body));
  return NextResponse.json({ item }, { status: 201 });
}

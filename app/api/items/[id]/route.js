import { NextResponse } from "next/server";
import { updateItem, deleteItem } from "@/lib/store";
import { validateItem, normalizeItem } from "@/lib/validate";
import { getClientId } from "@/lib/request";

export const dynamic = "force-dynamic";

export async function PUT(request, { params }) {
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
  const item = await updateItem(clientId, params.id, normalizeItem(body));
  if (!item) return NextResponse.json({ error: "Item not found." }, { status: 404 });
  return NextResponse.json({ item });
}

export async function DELETE(request, { params }) {
  const clientId = getClientId(request);
  if (!clientId) return NextResponse.json({ error: "Missing client id." }, { status: 400 });
  const ok = await deleteItem(clientId, params.id);
  if (!ok) return NextResponse.json({ error: "Item not found." }, { status: 404 });
  return NextResponse.json({ ok: true });
}

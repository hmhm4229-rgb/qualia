import { NextResponse } from "next/server";

type EventRow = {
  name: string;
  props?: Record<string, unknown>;
  path?: string;
  ts: number;
};

const store: EventRow[] = [];

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const row: EventRow = {
    name: typeof body?.name === "string" ? body.name : "unknown",
    props: typeof body?.props === "object" && body?.props ? body.props : undefined,
    path: typeof body?.path === "string" ? body.path : undefined,
    ts: Date.now(),
  };
  store.push(row);
  if (store.length > 200) {
    store.splice(0, store.length - 200);
  }
  return NextResponse.json({ ok: true });
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const limitParam = Number(url.searchParams.get("limit"));
  const limit = Number.isFinite(limitParam) ? limitParam : 50;
  const n = Math.max(1, Math.min(200, limit));
  const rows = store.slice(-n);
  return NextResponse.json({ events: rows });
}


import { NextResponse } from "next/server";

type CheckConfig = {
  name: string;
  url: string;
  method?: string;
  body?: unknown;
  headers?: Record<string, string>;
};

export async function GET(req: Request) {
  const origin = new URL(req.url).origin;
  const checks: CheckConfig[] = [
    { name: "page_home", url: "/" },
    { name: "page_dashboard", url: "/dashboard" },
    { name: "page_pricing", url: "/pricing" },
    { name: "api_flashcards_due", url: "/api/flashcards/due" },
    { name: "api_eventlog_get", url: "/api/eventlog?limit=1" },
    {
      name: "api_eventlog_post",
      url: "/api/eventlog",
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: { name: "qa_check", props: { env: "qa" } },
    },
  ];

  const results = await Promise.all(
    checks.map(async (check) => {
      const target = origin + check.url;
      const init: RequestInit = {
        method: check.method ?? "GET",
        headers: check.headers,
        cache: "no-store",
        body: check.body ? JSON.stringify(check.body) : undefined,
      };
      try {
        const res = await fetch(target, init);
        const ok = res.ok;
        return {
          name: check.name,
          ok,
          status: res.status,
          url: check.url,
        };
      } catch (error) {
        return {
          name: check.name,
          ok: false,
          status: 0,
          url: check.url,
          error: error instanceof Error ? error.message : String(error),
        };
      }
    })
  );

  return NextResponse.json({ timestamp: Date.now(), checks: results });
}


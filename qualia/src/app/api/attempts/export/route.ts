import { NextResponse } from "next/server";

export async function GET() {
  const rows = [
    ["id", "title", "score", "date"],
    ["a1", "模試 #1", 72, "2025-10-01"],
    ["a2", "模試 #2", 81, "2025-10-05"]
  ];
  const csv = rows.map((r) => r.join(",")).join("\n");
  return new NextResponse(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": 'attachment; filename="attempts.csv"'
    }
  });
}

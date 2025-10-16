import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    title: "物理・化学を10問解く",
    progress: 3,
    total: 10,
  });
}

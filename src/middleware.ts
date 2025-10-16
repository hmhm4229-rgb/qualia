// src/middleware.ts
import { NextResponse } from 'next/server';

export default function middleware() {
  // 何もせず素通り
  return NextResponse.next();
}

// _next と拡張子付き静的ファイルは除外して、他パスに適用（従来どおりの matcher）
export const config = {
  matcher: ['/((?!_next|.*\\..*).*)'],
};

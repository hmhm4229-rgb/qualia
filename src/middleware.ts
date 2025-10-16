// src/middleware.ts - バイパスモード（緊急復旧用）
import { NextResponse } from 'next/server';

export function middleware() {
  return NextResponse.next();
}

export const config = {
  matcher: [],
};

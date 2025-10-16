import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  // Note: /admin routes are protected at the API level via requireAdmin()
  // UI pages rely on client-side session which is handled by MonitorMount + next-auth
  // Middleware cannot use Prisma in Edge runtime, so RBAC checks are done in API handlers
  void request; // Suppress unused variable warning
  return NextResponse.next();
}

export const config = {
  matcher: []
};

/**
 * Get admin email from request headers.
 * WARNING: Demo user fallback is ONLY enabled in non-production environments.
 * In production, valid x-user-email header is required.
 */
export async function getAdminEmail(req: Request): Promise<string | null> {
  // Use same auth pattern as getAuthedUser
  let email = req.headers.get('x-user-email')?.toLowerCase() || '';
  if (!email && process.env.NODE_ENV !== 'production') {
    // Fallback demo identity for non-production ONLY
    email = 'demo@example.com';
  }
  if (!email) return null;

  const env = (process.env.ADMIN_EMAILS || 'demo@example.com').toLowerCase();
  const allowed = env.split(',').map(s => s.trim()).filter(Boolean);
  return allowed.includes(email) ? email : null;
}

export async function requireAdmin(req: Request) {
  const email = await getAdminEmail(req);
  if (!email) {
    return { ok: false as const, res: new Response(JSON.stringify({ error: 'forbidden' }), { status: 403, headers: { 'Content-Type': 'application/json' } }) };
  }
  return { ok: true as const, email };
}

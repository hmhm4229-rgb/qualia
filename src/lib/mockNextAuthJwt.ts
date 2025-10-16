import type { NextRequest } from 'next/server';

type GetTokenArgs = { req: NextRequest | (Request & { headers: Headers }); secret?: string };

export async function getToken({ req }: GetTokenArgs): Promise<{ email?: string } | null> {
  const email = req.headers.get('x-user-email') || (process.env.NODE_ENV !== 'production' ? 'demo@example.com' : '');
  if (!email) return null;
  return { email };
}


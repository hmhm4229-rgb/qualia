import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const locale = (body?.locale === 'en') ? 'en' : 'ja';
  const res = NextResponse.json({ ok: true, locale });
  res.cookies.set('locale', locale, {
    httpOnly: false,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 365
  });
  return res;
}

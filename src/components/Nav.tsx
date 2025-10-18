'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { t, getLocaleFromCookie } from '@/lib/i18n';

const items = [
  { href: '/dashboard', key: 'dashboard', qa: 'nav-dashboard' },
  { href: '/drill?subject=law', key: 'drill', qa: 'nav-drill' },
  { href: '/mock', key: 'mock', qa: 'nav-mock' },
  { href: '/history', key: 'history', qa: 'nav-history' },
  { href: '/flashcards', key: 'flashcards', qa: 'nav-flashcards' },
  { href: '/coverage', key: 'coverage', qa: 'nav-coverage' },
  { href: '/pricing', key: 'pricing', qa: 'nav-pricing' },
  { href: '/support', key: 'support', qa: 'nav-support' },
  { href: '/settings', key: 'settings', qa: 'nav-settings' },
  { href: '/admin/users', key: 'users', qa: 'nav-users' },
  { href: '/admin/ai/explanations', key: 'ai_explanations', qa: 'nav-ai-explanations' },
  { href: '/admin/ai/explanations/batch', key: 'ai_batch', qa: 'nav-ai-batch' },
] as const;

export default function Nav() {
  const pathname = usePathname() || '/';
  const { data } = useSession();
  const [open, setOpen] = useState(false);
  const [locale, setLocale] = useState<'ja' | 'en'>('ja');

  useEffect(() => {
    setLocale(getLocaleFromCookie(document.cookie));
  }, []);

  const isActive = (href: string) => {
    const path = href.split('?')[0];
    return pathname === href || pathname === path;
  };

  async function toggleLocale() {
    const next = locale === 'ja' ? 'en' : 'ja';
    await fetch('/api/i18n/set', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ locale: next })
    });
    setLocale(next);
    location.reload();
  }

  return (
    <nav
      role="navigation"
      aria-label={t('a11y.mainNav', locale)}
      data-qa="nav-root"
      className="sticky top-0 z-50 bg-slate-900/95 supports-[backdrop-filter]:bg-slate-900/80 backdrop-blur border-b border-slate-700"
    >
      <div className="mx-auto max-w-screen-lg px-3 py-2 flex items-center justify-between">
        <Link href="/dashboard" className="font-semibold text-lg text-slate-50">
          Qualia
        </Link>

        {/* Desktop navigation */}
        <div className="hidden sm:flex gap-2">
          {items.map(it => {
            const active = isActive(it.href);
            return (
              <Link
                key={it.href}
                href={it.href}
                data-qa={it.qa}
                data-active={active ? 'true' : 'false'}
                aria-current={active ? 'page' : undefined}
                className={`px-3 py-2 rounded-xl text-sm whitespace-nowrap outline-none min-h-[44px] flex items-center
                  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900
                  ${active ? 'bg-slate-800 ring-1 ring-violet-400 text-slate-50' : 'text-slate-200 hover:text-slate-50 hover:bg-slate-800/70'}`}
              >
                {t(`nav.${it.key}`, locale)}
              </Link>
            );
          })}
        </div>

        {/* Right side controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={toggleLocale}
            className="hidden sm:inline-block rounded border border-slate-700 px-2 py-1 text-sm min-h-[44px] text-slate-50 hover:bg-slate-800"
          >
            {locale === 'ja' ? 'EN' : 'JA'}
          </button>

          {data?.user?.email ? (
            <>
              <span data-qa="user-email" className="hidden sm:inline text-xs text-slate-400 tabular-nums">
                {data.user.email}
              </span>
              <button
                data-qa="nav-signout"
                className="hidden sm:inline-block rounded border border-slate-700 px-2 py-1 text-sm min-h-[44px] text-slate-50 hover:bg-slate-800"
                onClick={() => signOut({ callbackUrl: '/' })}
              >
                {locale === 'ja' ? 'ログアウト' : 'Sign out'}
              </button>
            </>
          ) : (
            <Link
              data-qa="nav-login"
              href="/signin"
              className="hidden sm:inline-block rounded border border-slate-700 px-2 py-1 text-sm min-h-[44px] flex items-center text-slate-50 hover:bg-slate-800"
            >
              {locale === 'ja' ? 'ログイン' : 'Login'}
            </Link>
          )}

          {/* Mobile hamburger */}
          <button
            className="sm:hidden rounded border border-slate-700 px-3 py-2 min-h-[44px] text-slate-50 hover:bg-slate-800"
            aria-label={open ? t('a11y.closeMenu', locale) : t('a11y.openMenu', locale)}
            onClick={() => setOpen(!open)}
          >
            ☰
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="sm:hidden border-t border-slate-700 bg-slate-900 px-3 py-2 space-y-1">
          {items.map(it => {
            const active = isActive(it.href);
            return (
              <Link
                key={it.href}
                href={it.href}
                data-qa={it.qa}
                className={`flex items-center gap-3 rounded-xl px-3 py-3 min-h-[44px]
                  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900
                  ${active ? 'bg-slate-800 ring-1 ring-violet-400 text-slate-50' : 'text-slate-200 hover:text-slate-50 hover:bg-slate-800/70 active:bg-slate-700'}`}
                onClick={() => setOpen(false)}
              >
                {t(`nav.${it.key}`, locale)}
              </Link>
            );
          })}
          <div className="pt-2 border-t border-slate-700 space-y-1">
            <button
              onClick={toggleLocale}
              className="w-full text-left rounded-xl border border-slate-700 px-3 py-3 min-h-[44px] text-slate-50 hover:bg-slate-800"
            >
              {locale === 'ja' ? 'English に切替' : 'Switch to 日本語'}
            </button>
            {data?.user?.email ? (
              <>
                <div className="px-3 py-2 text-xs text-slate-400">{data.user.email}</div>
                <button
                  data-qa="nav-signout-mobile"
                  className="w-full text-left rounded-xl border border-slate-700 px-3 py-3 min-h-[44px] text-slate-50 hover:bg-slate-800"
                  onClick={() => signOut({ callbackUrl: '/' })}
                >
                  {locale === 'ja' ? 'ログアウト' : 'Sign out'}
                </button>
              </>
            ) : (
              <Link
                data-qa="nav-login-mobile"
                href="/signin"
                className="block rounded-xl border border-slate-700 px-3 py-3 min-h-[44px] text-slate-50 hover:bg-slate-800"
              >
                {locale === 'ja' ? 'ログイン' : 'Login'}
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

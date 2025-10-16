"use client";
import { useEffect } from 'react';
import { useSession } from 'next-auth/react';

export default function MonitorMount() {
  const { data } = useSession();

  useEffect(() => {
    // Wrap fetch to inject user email header for server to identify user
    const orig = window.fetch;
    const wrapped: typeof window.fetch = (input, init) => {
      const headers = new Headers((init && init.headers) || {});
      const email = data?.user?.email;
      if (email) headers.set('x-user-email', email);
      return orig(input, { ...(init || {}), headers });
    };
    window.fetch = wrapped;
    return () => {
      window.fetch = orig;
    };
  }, [data?.user?.email]);

  useEffect(() => {
    // Fire metric when weakness CTA clicked
    const onClick = (ev: MouseEvent) => {
      const target = ev.target as HTMLElement | null;
      const el = target?.closest?.('[data-qa="weakness-cta"]') as HTMLElement | null;
      if (el) {
        fetch('/api/metrics/loop', { method: 'POST' }).catch(() => {});
      }
    };
    window.addEventListener('click', onClick, true);
    return () => window.removeEventListener('click', onClick, true);
  }, []);

  return null;
}

'use client';
import { useEffect, useState } from 'react';
import { t, getLocaleFromCookie } from '@/lib/i18n';

export default function UpgradeButton({ plan='pro', label }:{ plan?: 'light'|'pro'; label?: string }) {
  const [locale, setLocale] = useState<'ja' | 'en'>('ja');

  useEffect(() => {
    setLocale(getLocaleFromCookie(document.cookie));
  }, []);

  async function go() {
    try {
      const res = await fetch('/api/stripe/checkout', {
        method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ planCode: plan })
      });
      const j = await res.json().catch(()=>null);
      if (j?.checkoutUrl) location.href = j.checkoutUrl;
    } catch {}
  }

  return (
    <button onClick={go} className="rounded bg-primary text-primary-foreground px-4 py-2 text-sm min-h-[44px] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">
      {label ?? (plan==='light' ? t('common.upgradeLight', locale) : t('common.upgradePro', locale))}
    </button>
  );
}



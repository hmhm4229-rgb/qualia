'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import UpgradeButton from '@/components/UpgradeButton';
import { getLocaleFromCookie } from '@/lib/i18n';
import { fireToast } from '@/components/Toast';
import ThemeSwitch from '@/components/ThemeSwitch';

type PrefState = {
  examDate?: string | null;
  targetQuestionsPerDay?: number;
  targetMinutesPerDay?: number;
};

type MeResponse = {
  planCode?: string;
  subStatus?: string;
  currentPeriodEnd?: string | null;
};

export default function SettingsPage() {
  const [pref, setPref] = useState<PrefState | null>(null);
  const [notifyHour, setNotifyHour] = useState<string>('');
  const [me, setMe] = useState<MeResponse | null>(null);
  const [plan, setPlan] = useState<'free'|'light'|'pro'|'loading'>('loading');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string>('');

  async function refreshMe() {
    setMe(await fetch('/api/users/me').then((r) => r.json()).catch(() => null));
    const p = await fetch('/api/me/plan').then(r=>r.json()).catch(()=>({}));
    setPlan(p.plan || 'free');
  }

  useEffect(() => {
    refreshMe();
    fetch('/api/settings/prefs')
      .then((res) => res.json())
      .then((json) => {
        const p = json?.pref ?? {};
        setPref({
          examDate: p?.examDate ? String(p.examDate).slice(0, 10) : '',
          targetQuestionsPerDay: p?.targetQuestionsPerDay ?? 20,
          targetMinutesPerDay: p?.targetMinutesPerDay ?? 30,
        });
        const hour = p?.dailyNotifyHour;
        setNotifyHour(Number.isInteger(hour) ? String(hour) : '');
      })
      .catch(() => {
        setPref({ examDate: '', targetQuestionsPerDay: 20, targetMinutesPerDay: 30 });
        setNotifyHour('');
      });
  }, []);

  const savePrefs = async () => {
    const res = await fetch('/api/settings/prefs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        examDate: pref?.examDate || null,
        targetQuestionsPerDay: pref?.targetQuestionsPerDay ?? 20,
        targetMinutesPerDay: pref?.targetMinutesPerDay ?? 30,
        dailyNotifyHour: notifyHour === '' ? null : Number(notifyHour),
      }),
    });
    if (res.ok) {
      fireToast('ok', '菫晏ｭ倥＠縺ｾ縺励◆');
    } else {
      fireToast('err', '菫晏ｭ倥↓螟ｱ謨励＠縺ｾ縺励◆');
    }
  };

  const saveNotifyHour = async () => {
    const res = await fetch('/api/settings/prefs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dailyNotifyHour: notifyHour === '' ? null : Number(notifyHour) }),
    });
    if (res.ok) {
      fireToast('ok', '菫晏ｭ倥＠縺ｾ縺励◆');
    } else {
      fireToast('err', '菫晏ｭ倥↓螟ｱ謨励＠縺ｾ縺励◆');
    }
  };

  async function cancel() {
    setBusy(true);
    setMsg('');
    const r = await fetch('/api/settings/cancel', { method: 'POST' });
    const j = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) {
      alert(j?.error || '螟ｱ謨励＠縺ｾ縺励◆');
      return;
    }
    setMsg('隗｣邏・焔邯壹″繧貞女縺台ｻ倥￠縺ｾ縺励◆縲・);
    refreshMe();
  }

  async function resume() {
    setBusy(true);
    setMsg('');
    const r = await fetch('/api/settings/resume', { method: 'POST' });
    const j = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) {
      alert(j?.error || '螟ｱ謨励＠縺ｾ縺励◆');
      return;
    }
    setMsg('隗｣邏・ｒ蜿悶ｊ豸医＠縺ｾ縺励◆縲・);
    refreshMe();
  }

  const period = me?.currentPeriodEnd ? new Date(me.currentPeriodEnd).toLocaleString('ja-JP') : null;
  const isCanceled = (me?.subStatus || '').includes('cancel') || me?.subStatus === 'canceled';

  return (
    <main data-page="settings" className="mx-auto max-w-screen-md space-y-4 p-6">
      <h1 className="text-xl font-semibold">險ｭ螳・/h1>

      <section className="card card-pad space-y-3">
        <div>
          <div className="text-sm text-gray-600">迴ｾ蝨ｨ縺ｮ繝励Λ繝ｳ</div>
          <div className="text-xl font-semibold">
            {plan==='pro' ? 'Pro・育┌蛻ｶ髯撰ｼ・ : plan==='light' ? 'Light・・譌･100蝠擾ｼ・ : plan==='loading' ? '...' : 'Free・・譌･10蝠擾ｼ・}
          </div>
          {period && <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">迴ｾ蝨ｨ縺ｮ隲区ｱよ悄髢薙・邨ゆｺ・ｺ亥ｮ夲ｼ嘴period}</div>}
        </div>

        <div className="flex gap-2 flex-wrap">
          {!isCanceled ? (
            <button
              className="rounded bg-red-600 text-white px-4 py-2 disabled:opacity-50"
              onClick={cancel}
              disabled={busy}
              data-qa="btn-cancel"
              type="button"
            >
              隗｣邏・☆繧・            </button>
          ) : (
            <button
              className="rounded border px-4 py-2 disabled:opacity-50"
              onClick={resume}
              disabled={busy}
              data-qa="btn-resume"
              type="button"
            >
              隗｣邏・ｒ蜿悶ｊ豸医☆
            </button>
          )}
          <Link href="/pricing" className="rounded border px-3 py-2 text-sm inline-flex items-center">
            繝励Λ繝ｳ繧定ｦ九ｋ
          </Link>
        </div>

        {plan === 'free' && (
          <div className="mt-3 pt-3 border-t space-y-2">
            <div className="text-sm font-medium">繝励Λ繝ｳ繧偵い繝・・繧ｰ繝ｬ繝ｼ繝・/div>
            <div className="flex gap-2">
              <UpgradeButton plan="light" />
              <UpgradeButton plan="pro" />
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">繧｢繝・・繧ｰ繝ｬ繝ｼ繝峨・縺・▽縺ｧ繧ょ庄閭ｽ縺ｧ縺吶・/div>
          </div>
        )}

        {msg && (
          <div className="mt-2 text-sm text-emerald-700" data-qa="msg">
            {msg}
          </div>
        )}

        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
          隗｣邏・・縺・▽縺ｧ繧ょ庄閭ｽ縺ｧ縺吶ゅ・繝ｩ繝ｳ繝壹・繧ｸ縺九ｉ縺・▽縺ｧ繧ょ・逋ｻ骭ｲ縺ｧ縺阪∪縺吶・        </p>
      </section>

      <section className="card card-pad">
        <h2 className="text-sm font-medium">騾夂衍險ｭ螳・/h2>
        <div className="mt-2 flex items-center gap-2">
          <label className="text-sm">
            騾夂衍譎ょ綾・域凾縲゛ST・・            <input
              type="number"
              min={0}
              max={23}
              className="ml-2 w-24 rounded border px-2 py-1"
              value={notifyHour}
              onChange={(event) => {
                const value = event.target.value;
                if (value === '') {
                  setNotifyHour('');
                } else {
                  const clamped = Math.max(0, Math.min(23, Number(value)));
                  setNotifyHour(String(clamped));
                }
              }}
            />
          </label>
          <button
            className="button-tap rounded bg-primary px-3 py-2 text-white"
            onClick={saveNotifyHour}
            data-qa="notify-save"
            type="button"
          >
            菫晏ｭ・          </button>
        </div>
        <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">遨ｺ谺・↓縺吶ｋ縺ｨ繝ｪ繝槭う繝ｳ繝繝ｼ縺檎┌蜉ｹ縺ｫ縺ｪ繧翫∪縺吶・/p>
      </section>

      <section className="card card-pad space-y-3">
        <h2 className="font-medium">蟄ｦ鄙堤岼讓・/h2>
        {!pref ? (
          <div className="text-sm text-gray-500 dark:text-gray-400">隱ｭ縺ｿ霎ｼ縺ｿ荳ｭ窶ｦ</div>
        ) : (
          <div className="grid gap-2">
            <label className="text-sm">
              隧ｦ鬨捺律
              <input
                type="date"
                className="mt-1 w-full rounded border px-3 py-2"
                value={pref.examDate || ''}
                onChange={(event) =>
                  setPref((prev) => ({ ...(prev ?? {}), examDate: event.target.value }))
                }
              />
            </label>
            <label className="text-sm">
              1譌･縺ゅ◆繧翫・蝠城｡梧焚
              <input
                type="number"
                min={5}
                max={200}
                className="mt-1 w-full rounded border px-3 py-2"
                value={pref.targetQuestionsPerDay ?? 20}
                onChange={(event) =>
                  setPref((prev) => ({
                    ...(prev ?? {}),
                    targetQuestionsPerDay: Number(event.target.value) || 20,
                  }))
                }
              />
            </label>
            <label className="text-sm">
              1譌･縺ゅ◆繧翫・蟄ｦ鄙呈凾髢難ｼ亥・・・              <input
                type="number"
                min={5}
                max={600}
                className="mt-1 w-full rounded border px-3 py-2"
                value={pref.targetMinutesPerDay ?? 30}
                onChange={(event) =>
                  setPref((prev) => ({
                    ...(prev ?? {}),
                    targetMinutesPerDay: Number(event.target.value) || 30,
                  }))
                }
              />
            </label>
            <button
              data-qa="prefs-save"
              className="button-tap rounded bg-primary px-3 py-2 text-white"
              onClick={savePrefs}
              type="button"
            >
              菫晏ｭ・            </button>
          </div>
        )}
      </section>

      <section className="card card-pad">
        <div className="text-sm font-medium mb-2">蟄ｦ鄙偵Μ繝槭う繝ｳ繝繝ｼ</div>
        <ReminderSection />
      </section>

      <section className="card card-pad mb-4">
        <div className="text-sm font-medium mb-2">陦ｨ遉ｺ險ｭ螳・/div>
        <ThemeSwitch />
      </section>

      <section className="card card-pad">
        <div className="text-sm font-medium mb-2">陦ｨ遉ｺ險隱・/ Display Language</div>
        <LocaleSection />
      </section>

      <section className="card card-pad">
        <div className="text-sm font-medium mb-2">繧ｿ繧ｰ陦ｨ遉ｺ險ｭ螳・/div>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">繧ｿ繧ｰ縺ｮ陦ｨ遉ｺ蜷阪ｄ荳ｦ縺ｳ鬆・ｒ邱ｨ髮・〒縺阪∪縺吶・/p>
        <Link href="/settings/tags" className="text-sm text-blue-600 hover:underline">
          繧ｿ繧ｰ霎樊嶌縺ｨ荳ｦ縺ｳ鬆・ｒ邱ｨ髮・竊・        </Link>
      </section>

      <InvoicesSection />
    </main>
  );
}


function LocaleSection() {
  const [locale, setLocale] = useState<'ja' | 'en'>('ja');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    setLocale(getLocaleFromCookie(document.cookie));
  }, []);

  async function save() {
    setMsg('');
    const r = await fetch('/api/i18n/set', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ locale })
    });
    if (r.ok) {
      setMsg('菫晏ｭ倥＠縺ｾ縺励◆ / Saved');
      setTimeout(() => location.reload(), 500);
    } else {
      setMsg('螟ｱ謨励＠縺ｾ縺励◆ / Failed');
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-end gap-3">
        <label className="text-sm">
          險隱・/ Language
          <select
            className="mt-1 rounded border px-3 py-2 min-h-[44px]"
            value={locale}
            onChange={e => setLocale(e.target.value as 'ja' | 'en')}
            data-qa="sel-locale"
          >
            <option value="ja">譌･譛ｬ隱・(Japanese)</option>
            <option value="en">English</option>
          </select>
        </label>
        <button
          className="button-tap rounded bg-primary text-white px-4 py-2 text-sm min-h-[44px]"
          onClick={save}
          data-qa="btn-save-locale"
        >
          菫晏ｭ・/ Save
        </button>
      </div>
      {msg && <div className="text-xs text-emerald-700">{msg}</div>}
    </div>
  );
}

function ReminderSection(){
  const [enabled, setEnabled] = useState(false);
  const [time, setTime] = useState('20:00');
  const [tz, setTz] = useState('Asia/Tokyo');
  const [msg, setMsg] = useState('');

  async function load(){
    const j = await fetch('/api/notifications/prefs').then(r=>r.json()).catch(()=>null);
    if (j){ setEnabled(!!j.enabled); setTime(j.remindAt || '20:00'); setTz(j.timezone || 'Asia/Tokyo'); }
  }
  async function save(){
    setMsg('');
    const r = await fetch('/api/notifications/prefs', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ enabled, remindAt: time, timezone: tz })
    });
    if (r.ok) setMsg('菫晏ｭ倥＠縺ｾ縺励◆'); else setMsg('螟ｱ謨励＠縺ｾ縺励◆');
  }
  useEffect(()=>{ load(); },[]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end gap-3">
        <label className="text-sm">ON/OFF
          <select className="mt-1 rounded border px-2 py-1" value={enabled ? '1' : '0'} onChange={e=>setEnabled(e.target.value==='1')}>
            <option value="1">ON</option><option value="0">OFF</option>
          </select>
        </label>
        <label className="text-sm">譎る俣
          <input type="time" className="mt-1 rounded border px-2 py-1" value={time} onChange={e=>setTime(e.target.value)} />
        </label>
        <label className="text-sm">繧ｿ繧､繝繧ｾ繝ｼ繝ｳ
          <input className="mt-1 rounded border px-2 py-1" value={tz} onChange={e=>setTz(e.target.value)} placeholder="Asia/Tokyo" />
        </label>
        <button className="button-tap ml-auto rounded bg-primary text-white px-4 py-2 text-sm" onClick={save} data-qa="btn-save-reminder">菫晏ｭ・/button>
      </div>
      {msg && <div className="mt-2 text-xs text-emerald-700">{msg}</div>}
      <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">窶ｻ 騾夂衍縺ｯ繧｢繝励Μ蜀・・繝ｫ縺ｫ陦ｨ遉ｺ・医Γ繝ｼ繝ｫ/Push縺ｯ蟆・擂諡｡蠑ｵ・峨よ悽逡ｪ縺ｯ Vercel Cron 縺ｧ <code>/api/cron/notifications/run</code> 繧・蛻・ｯ弱↑縺ｩ縺ｧ蜿ｩ縺・※縺上□縺輔＞縲・/div>
    </div>
  );
}

type InvoiceItem = {
  id: string;
  number: string;
  status: string;
  currency: string;
  total: number;
  createdIso: string | null;
  hostedInvoiceUrl: string | null;
  invoicePdf: string | null;
  periodStart: string | null;
  periodEnd: string | null;
};

function InvoicesSection() {
  const [items, setItems] = useState<InvoiceItem[] | null>(null);
  useEffect(() => {
    (async () => {
      const j = await fetch('/api/billing/invoices').then((r) => r.json()).catch(() => ({ items: [] }));
      setItems(j.items || []);
    })();
  }, []);

  if (items === null) return <section className="dark:dark-card-default rounded border p-4">Loading invoices...</section>;

  return (
    <section className="card card-pad" data-qa="invoices-section">
      <div className="text-sm font-medium mb-2">鬆伜庶譖ｸ / 隲区ｱょｱ･豁ｴ</div>
      {items.length === 0 ? (
        <div className="text-sm text-gray-600 dark:text-gray-400">縺ｾ縺隲区ｱょｱ･豁ｴ縺後≠繧翫∪縺帙ｓ縲・/div>
      ) : (
        <div className="table-responsive overflow-x-auto -mx-3 sm:mx-0">
          <table className="min-w-[720px] w-full text-sm">
            <thead className="border-b">
              <tr className="text-left">
                <th className="py-2 px-2 font-medium">逡ｪ蜿ｷ</th>
                <th className="py-2 px-2 font-medium">譌･莉・/th>
                <th className="py-2 px-2 font-medium">譛滄俣</th>
                <th className="py-2 px-2 font-medium">驥鷹｡・/th>
                <th className="py-2 px-2 font-medium">迥ｶ諷・/th>
                <th className="py-2 px-2 font-medium">謫堺ｽ・/th>
              </tr>
            </thead>
            <tbody>
              {items.map((inv) => {
                const createdDate = inv.createdIso ? new Date(inv.createdIso).toLocaleDateString('ja-JP') : '-';
                const periodStart = inv.periodStart ? new Date(inv.periodStart).toLocaleDateString('ja-JP', { month: 'short', day: 'numeric' }) : '';
                const periodEnd = inv.periodEnd ? new Date(inv.periodEnd).toLocaleDateString('ja-JP', { month: 'short', day: 'numeric' }) : '';
                const period = periodStart && periodEnd ? `${periodStart} - ${periodEnd}` : '-';
                return (
                  <tr key={inv.id} className="border-b last:border-0">
                    <td className="py-2 px-2">{inv.number || inv.id.slice(0, 12)}</td>
                    <td className="py-2 px-2 tabular-nums">{createdDate}</td>
                    <td className="py-2 px-2 text-xs">{period}</td>
                    <td className="py-2 px-2 tabular-nums">{inv.total.toLocaleString()} {inv.currency}</td>
                    <td className="py-2 px-2">
                      <span className={inv.status === 'paid' ? 'text-emerald-700' : 'text-gray-600'}>{inv.status}</span>
                    </td>
                    <td className="py-2 px-2 space-x-2">
                      {inv.hostedInvoiceUrl && (
                        <a href={inv.hostedInvoiceUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline text-xs">
                          隧ｳ邏ｰ
                        </a>
                      )}
                      {inv.invoicePdf && (
                        <a href={inv.invoicePdf} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline text-xs">
                          PDF
                        </a>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}


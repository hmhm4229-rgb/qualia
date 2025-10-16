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
      fireToast('ok', '保存しました');
    } else {
      fireToast('err', '保存に失敗しました');
    }
  };

  const saveNotifyHour = async () => {
    const res = await fetch('/api/settings/prefs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dailyNotifyHour: notifyHour === '' ? null : Number(notifyHour) }),
    });
    if (res.ok) {
      fireToast('ok', '保存しました');
    } else {
      fireToast('err', '保存に失敗しました');
    }
  };

  async function cancel() {
    setBusy(true);
    setMsg('');
    const r = await fetch('/api/settings/cancel', { method: 'POST' });
    const j = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) {
      alert(j?.error || '失敗しました');
      return;
    }
    setMsg('解約手続きを受け付けました。');
    refreshMe();
  }

  async function resume() {
    setBusy(true);
    setMsg('');
    const r = await fetch('/api/settings/resume', { method: 'POST' });
    const j = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) {
      alert(j?.error || '失敗しました');
      return;
    }
    setMsg('解約を取り消しました。');
    refreshMe();
  }

  const period = me?.currentPeriodEnd ? new Date(me.currentPeriodEnd).toLocaleString('ja-JP') : null;
  const isCanceled = (me?.subStatus || '').includes('cancel') || me?.subStatus === 'canceled';

  return (
    <main data-page="settings" className="mx-auto max-w-screen-md space-y-4 p-6">
      <h1 className="text-xl font-semibold">設定</h1>

      <section className="card card-pad space-y-3">
        <div>
          <div className="text-sm text-gray-600">現在のプラン</div>
          <div className="text-xl font-semibold">
            {plan==='pro' ? 'Pro（無制限）' : plan==='light' ? 'Light（1日100問）' : plan==='loading' ? '...' : 'Free（1日10問）'}
          </div>
          {period && <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">現在の請求期間の終了予定：{period}</div>}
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
              解約する
            </button>
          ) : (
            <button
              className="rounded border px-4 py-2 disabled:opacity-50"
              onClick={resume}
              disabled={busy}
              data-qa="btn-resume"
              type="button"
            >
              解約を取り消す
            </button>
          )}
          <Link href="/pricing" className="rounded border px-3 py-2 text-sm inline-flex items-center">
            プランを見る
          </Link>
        </div>

        {plan === 'free' && (
          <div className="mt-3 pt-3 border-t space-y-2">
            <div className="text-sm font-medium">プランをアップグレード</div>
            <div className="flex gap-2">
              <UpgradeButton plan="light" />
              <UpgradeButton plan="pro" />
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">アップグレードはいつでも可能です。</div>
          </div>
        )}

        {msg && (
          <div className="mt-2 text-sm text-emerald-700" data-qa="msg">
            {msg}
          </div>
        )}

        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
          解約はいつでも可能です。プランページからいつでも再登録できます。
        </p>
      </section>

      <section className="card card-pad">
        <h2 className="text-sm font-medium">通知設定</h2>
        <div className="mt-2 flex items-center gap-2">
          <label className="text-sm">
            通知時刻（時、JST）
            <input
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
            className="button-tap rounded bg-indigo-600 px-3 py-2 text-white"
            onClick={saveNotifyHour}
            data-qa="notify-save"
            type="button"
          >
            保存
          </button>
        </div>
        <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">空欄にするとリマインダーが無効になります。</p>
      </section>

      <section className="card card-pad space-y-3">
        <h2 className="font-medium">学習目標</h2>
        {!pref ? (
          <div className="text-sm text-gray-500 dark:text-gray-400">読み込み中…</div>
        ) : (
          <div className="grid gap-2">
            <label className="text-sm">
              試験日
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
              1日あたりの問題数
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
              1日あたりの学習時間（分）
              <input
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
              className="button-tap rounded bg-indigo-600 px-3 py-2 text-white"
              onClick={savePrefs}
              type="button"
            >
              保存
            </button>
          </div>
        )}
      </section>

      <section className="card card-pad">
        <div className="text-sm font-medium mb-2">学習リマインダー</div>
        <ReminderSection />
      </section>

      <section className="card card-pad mb-4">
        <div className="text-sm font-medium mb-2">表示設定</div>
        <ThemeSwitch />
      </section>

      <section className="card card-pad">
        <div className="text-sm font-medium mb-2">表示言語 / Display Language</div>
        <LocaleSection />
      </section>

      <section className="card card-pad">
        <div className="text-sm font-medium mb-2">タグ表示設定</div>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">タグの表示名や並び順を編集できます。</p>
        <Link href="/settings/tags" className="text-sm text-blue-600 hover:underline">
          タグ辞書と並び順を編集 →
        </Link>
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
      setMsg('保存しました / Saved');
      setTimeout(() => location.reload(), 500);
    } else {
      setMsg('失敗しました / Failed');
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-end gap-3">
        <label className="text-sm">
          言語 / Language
          <select
            className="mt-1 rounded border px-3 py-2 min-h-[44px]"
            value={locale}
            onChange={e => setLocale(e.target.value as 'ja' | 'en')}
            data-qa="sel-locale"
          >
            <option value="ja">日本語 (Japanese)</option>
            <option value="en">English</option>
          </select>
        </label>
        <button
          className="button-tap rounded bg-indigo-600 text-white px-4 py-2 text-sm min-h-[44px]"
          onClick={save}
          data-qa="btn-save-locale"
        >
          保存 / Save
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
    if (r.ok) setMsg('保存しました'); else setMsg('失敗しました');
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
        <label className="text-sm">時間
          <input type="time" className="mt-1 rounded border px-2 py-1" value={time} onChange={e=>setTime(e.target.value)} />
        </label>
        <label className="text-sm">タイムゾーン
          <input className="mt-1 rounded border px-2 py-1" value={tz} onChange={e=>setTz(e.target.value)} placeholder="Asia/Tokyo" />
        </label>
        <button className="button-tap ml-auto rounded bg-indigo-600 text-white px-4 py-2 text-sm" onClick={save} data-qa="btn-save-reminder">保存</button>
      </div>
      {msg && <div className="mt-2 text-xs text-emerald-700">{msg}</div>}
      <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">※ 通知はアプリ内ベルに表示（メール/Pushは将来拡張）。本番は Vercel Cron で <code>/api/cron/notifications/run</code> を5分毎などで叩いてください。</div>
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
      <div className="text-sm font-medium mb-2">領収書 / 請求履歴</div>
      {items.length === 0 ? (
        <div className="text-sm text-gray-600 dark:text-gray-400">まだ請求履歴がありません。</div>
      ) : (
        <div className="table-responsive overflow-x-auto -mx-3 sm:mx-0">
          <table className="min-w-[720px] w-full text-sm">
            <thead className="border-b">
              <tr className="text-left">
                <th className="py-2 px-2 font-medium">番号</th>
                <th className="py-2 px-2 font-medium">日付</th>
                <th className="py-2 px-2 font-medium">期間</th>
                <th className="py-2 px-2 font-medium">金額</th>
                <th className="py-2 px-2 font-medium">状態</th>
                <th className="py-2 px-2 font-medium">操作</th>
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
                          詳細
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

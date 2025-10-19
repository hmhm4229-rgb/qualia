"use client";

import { useEffect, useState } from "react";
import MissionWidget from "@/components/MissionWidget";
import WeaknessCtas from "@/components/WeaknessCtas";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import UsageCapBanner from "@/components/UsageCapBanner";
import ProgressRing from "@/components/ProgressRing";
import Sparkline from "@/components/Sparkline";
import { markTtfdStart, track } from "@/lib/analytics";
import SubjectName from "@/components/intl/SubjectName";

type Subject = "law" | "physchem" | "property_fire";
type WeakItem = { subject: Subject; score: number; tag?: string };
type WeakResp = { top: WeakItem[] };

type OnboardingState = {
  examDateISO?: string;
  goalMinutes?: number;
  notif?: "granted" | "denied" | "n/a";
};

const STORAGE_KEY = "qualia.onboarding.v1";

const SUBJECT_LABEL: Record<Subject, string> = {
  law: "法令",
  physchem: "物琁E��学",
  property_fire: "性質・消火",
};

type NotificationItem = {
  id: string;
  title: string;
  body: string;
  scheduledAt: string;
  readAt?: string | null;
};

function Bell(){
  const [open, setOpen] = useState(false);
  const [count, setCount] = useState<number>(0);
  const [data, setData] = useState<{items:NotificationItem[]}>({items:[]});

  // Load unread count on mount
  useEffect(() => {
    fetch('/api/notifications/unread-count', { cache: 'no-store' })
      .then(r => r.json())
      .then(j => setCount(Number(j?.count ?? 0)))
      .catch(() => setCount(0));
  }, []);

  // Load notification items
  async function loadItems() {
    const j = await fetch('/api/notifications/inbox')
      .then(r => r.json())
      .catch(() => ({ items: [] }));
    setData({ items: j.items ?? [] });
  }

  // Mark all as seen when opening panel (optimistic update)
  useEffect(() => {
    if (open && count > 0) {
      setCount(0); // Optimistically clear badge
      fetch('/api/notifications/mark-seen', { method: 'POST' }).catch(() => {
        // If failed, reload count
        fetch('/api/notifications/unread-count', { cache: 'no-store' })
          .then(r => r.json())
          .then(j => setCount(Number(j?.count ?? 0)))
          .catch(() => setCount(0));
      });
    }
    if (open) {
      loadItems();
    }
  }, [open]);

  async function read(id:string){
    await fetch('/api/notifications/inbox', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ id }) });
    loadItems();
  }

  return (
    <div className="relative">
      <button
        className="relative rounded-lg border border-slate-300 dark:border-slate-600 p-2 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
        onClick={()=>setOpen(!open)}
        data-qa="btn-bell"
        aria-label="通知"
      >
        <svg className="w-5 h-5 text-slate-700 dark:text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        {count>0 && <span className="absolute -top-1 -right-1 bg-red-600 text-white rounded-full min-w-[18px] h-[18px] flex items-center justify-center text-[10px] font-semibold">{count}</span>}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-xl z-50 animate-fade-in">
          <div className="p-4 border-b border-slate-200 dark:border-slate-700">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">通知</h3>
          </div>
          <ul className="max-h-80 overflow-auto">
            {data.items.map(n=>(
              <li key={n.id} className="border-b border-slate-100 dark:border-slate-700 p-4 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                <div className="text-sm font-medium text-slate-900 dark:text-white">{n.title}</div>
                <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">{n.body}</div>
                <div className="mt-2 text-xs text-slate-500 dark:text-slate-500">{new Date(n.scheduledAt).toLocaleString('ja-JP')}</div>
                {!n.readAt && (
                  <button
                    className="mt-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 px-3 py-1 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors"
                    onClick={()=>read(n.id)}
                  >
                    既読にする
                  </button>
                )}
              </li>
            ))}
            {data.items.length===0 && (
              <li className="p-8 text-center">
                <div className="text-slate-400 dark:text-slate-500 text-sm">通知はありません</div>
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}

function RoadmapCard(){
  const [daysToExam, setDaysToExam] = useState<number|null>(null);
  useEffect(()=>{
    fetch('/api/roadmap/plan').then(r=>r.json()).then(j=>setDaysToExam(j.daysToExam ?? null)).catch(()=>setDaysToExam(null));
  },[]);
  if (daysToExam === null) return null;
  return (
    <section className="dark:dark-card-section rounded border p-4 flex items-center justify-between" data-qa="roadmap-card">
      <div>
        <div className="text-sm font-medium dark:text-gray-400">試験日まで</div>
        <div className="text-xl font-semibold dark:dark-num-emphasis">{daysToExam} 日</div>
      </div>
      <a href="/roadmap" className="rounded border px-3 py-2 text-sm dark:bg-white dark:bg-opacity-10 dark:hover:bg-opacity-15">ロード�EチE�E</a>
    </section>
  );
}

function PlanCard(){
  const [plan, setPlan] = useState<'free'|'light'|'pro'|'loading'>('loading');
  const [me, setMe] = useState<{role?: string} | null>(null);
  useEffect(()=>{
    fetch('/api/me/plan').then(r=>r.json()).then(j=>setPlan(j.plan||'free')).catch(()=>setPlan('free'));
    fetch('/api/users/me').then(r=>r.json()).then(setMe).catch(()=>setMe(null));
  },[]);

  return (
    <div className="dark:dark-card-default rounded border p-4" data-qa="plan-card">
      <div className="text-sm text-gray-600 dark:text-gray-400">現在のプラン</div>
      <div className="mt-2 flex flex-wrap items-center gap-2 not-prose">
        {plan === 'pro' && <div className="stat-pill !text-slate-900 [&_*]:!text-slate-900 !opacity-100"><span className="stat-pill-strong">Pro</span><span>�E�無制限！E/span></div>}
        {plan === 'light' && <div className="stat-pill !text-slate-900 [&_*]:!text-slate-900 !opacity-100"><span className="stat-pill-strong">Light</span><span>�E�E日100問！E/span></div>}
        {plan === 'free' && <div className="stat-pill !text-slate-900 [&_*]:!text-slate-900 !opacity-100"><span className="stat-pill-strong">Free</span><span>�E�E日10問！E/span></div>}
        {plan === 'loading' && <div className="stat-pill !text-slate-900 [&_*]:!text-slate-900 !opacity-100"><span>読込中...</span></div>}
        {me?.role === 'admin' && <span className="rounded bg-gray-800 text-white px-2 py-0.5 text-xs">ADMIN</span>}
      </div>
      {plan !== 'pro' && plan !== 'loading' && <a href="/pricing" className="mt-2 inline-block rounded bg-primary text-primary-foreground px-3 py-1 text-sm">アチE�EグレーチE/a>}
    </div>
  );
}

function OnboardingCard(){
  const [me, setMe] = useState<{examDate?: string|null; dailyTargetMinutes?: number; answersToday?: number; daysLeft?: number|null; planCode?: string; subStatus?: string; role?: string} | null>(null);
  useEffect(()=>{ fetch('/api/users/me').then(r=>r.json()).then(setMe).catch(()=>setMe(null)); },[]);
  if (!me) return null;

  const needs = !me.examDate;
  if (needs) {
    return (
      <div className="callout dark:dark-card-glass rounded-2xl p-6" data-qa="ob-card">
        <p className="font-semibold text-slate-900 dark:text-white">まず�E受験日と1日目標を設定しましょぁE/p>
        <a href="/onboarding" className="inline-block mt-3 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 text-sm font-medium">設定すめE/a>
      </div>
    );
  }

  return (
    <div className="dark:dark-card-default rounded border p-4" data-qa="ob-card">
      <div className="text-sm text-gray-600 dark:text-gray-400">受験日: {me.examDate ? new Date(me.examDate).toLocaleDateString('ja-JP') : ' E}</div>
      <div className="text-lg font-semibold mt-1">試験まで {typeof me.daysLeft==='number' ? `残り ${me.daysLeft} 日` : ' E} </div>
      <div className="mt-2 flex flex-wrap gap-2 not-prose">
        <div className="stat-pill !text-slate-900 [&_*]:!text-slate-900 !opacity-100">
          <span>今日の回答！E/span>
          <strong className="stat-pill-strong">{me.answersToday ?? 0}</strong>
          <span>件</span>
        </div>
        <div className="stat-pill !text-slate-900 [&_*]:!text-slate-900 !opacity-100">
          <span>目標！E/span>
          <strong className="stat-pill-strong">{me.dailyTargetMinutes ?? 0}</strong>
          <span>刁E/span>
        </div>
      </div>
      <a href="/onboarding" className="inline-block mt-2 rounded border px-3 py-1 text-sm">目標を変更</a>
    </div>
  );
}

function SummaryCards() {
  const [me, setMe] = useState<{ answersToday?: number; dailyTargetMinutes?: number; streakDays?: number } | null>(null);
  const [stats, setStats] = useState<{ perDay: { date: string; answers: number }[]; streak: number; total7: number } | null>(null);

  useEffect(() => {
    fetch('/api/users/me').then(r => r.json()).then(setMe).catch(() => setMe(null));
    fetch('/api/metrics/daily?days=14').then(r => r.json()).then(setStats).catch(() => setStats(null));
  }, []);

  if (!me || !stats) return null;

  const today = me.answersToday ?? 0;
  const target = me.dailyTargetMinutes ?? 20; // 仮: 1刁E1啁E  const last14 = stats.perDay?.map(x => x.answers) ?? [];
  const yesterday = stats.perDay?.slice(-2, -1)[0]?.answers ?? 0;

  return (
    <section className="grid md:grid-cols-3 gap-4 mt-4" data-qa="summary-cards">
      {/* 今日の進捁E*/}
      <div className="dark:dark-card-default rounded border p-4 flex items-center gap-4">
        <div className="text-primary">
          <ProgressRing value={today} max={Math.max(1, target)} />
        </div>
        <div className="text-sm space-y-1">
          <div className="text-gray-600 dark:text-gray-400">今日の回筁E/div>
          <div className="not-prose">
            <div className="stat-pill !text-slate-900 [&_*]:!text-slate-900 !opacity-100">
              <strong className="stat-pill-strong">{today}</strong>
              <span>/</span>
              <strong className="stat-pill-strong">{target}</strong>
            </div>
          </div>
          <div className="text-xs text-gray-500">昨日�E�{yesterday} 件</div>
        </div>
      </div>

      {/* 14日スパ�Eクライン */}
      <div className="dark:dark-card-section rounded border p-4">
        <div className="flex items-baseline justify-between">
          <div className="text-sm text-gray-600 dark:text-gray-400">直迁E4日の回答数</div>
          <div className="text-sm tabular-nums dark:dark-num-emphasis">7日計！Eb>{stats.total7}</b></div>
        </div>
        <div className="mt-2 text-primary">
          <Sparkline data={last14} />
        </div>
        <div className="mt-1 text-xs text-gray-500 dark:text-gray-400">�E�EST雁E��！E/div>
      </div>

      {/* 連続日数 */}
      <div className="dark:dark-card-default rounded border p-4" data-qa="badge-streak">
        <div className="text-sm text-gray-600 dark:text-gray-400">連続学習日数</div>
        <div className="text-2xl font-semibold tabular-nums dark:dark-num-emphasis" data-qa="streak-days">{me?.streakDays ?? 0} 日</div>
        {(me?.streakDays ?? 0) >= 3 ? <div className="mt-1 text-xs text-emerald-700">ぁE��ペ�Eス�E�E/div> : <div className="mt-1 text-xs text-gray-500">まず�E3日継続を目持E��ぁE/div>}
      </div>
    </section>
  );
}

function WeaknessCard() {
  type WeaknessData = {
    topSubjects: Array<{ key: string; name: string; pct: number; correct: number; total: number }>;
    topTags: Array<{ tag: string; wrong: number; total: number }>;
    totalAnswers: number;
  };
  const [data, setData] = useState<WeaknessData | null>(null);

  useEffect(() => {
    fetch('/api/weakness').then(r => r.json()).then(setData).catch(() => setData(null));
  }, []);

  if (!data) return null;

  if (!data.totalAnswers || (data.topSubjects?.length || 0) === 0) {
    return (
      <div className="dark:dark-card-default rounded border p-4" data-qa="weakness-empty">
        <div className="text-sm text-gray-600 dark:text-gray-400">チE�Eタはまだありません</div>
        <a className="inline-block mt-2 rounded bg-primary text-primary-foreground px-3 py-1 text-sm" href="/drill">最初�Eドリルを開姁E/a>
      </div>
    );
  }

  return (
    <div className="dark:dark-card-default rounded border p-4" data-qa="weakness-card">
      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-600 dark:text-gray-400">弱点トッチE�E�直近{data.totalAnswers}問！E/div>
        <a href="/drill?wrongFirst=1" className="text-xs underline">すべての誤答を練翁E/a>
      </div>
      <div className="mt-3 grid sm:grid-cols-3 gap-3">
        {(data.topSubjects || []).map((s) => (
          <div key={s.key} className="dark:dark-card-section rounded border p-3">
            <div className="text-sm"><SubjectName value={s.name} /></div>
            <div className={`text-lg font-semibold tabular-nums dark:dark-num-emphasis ${s.pct < 40 ? 'text-red-600 dark:text-red-400' : ''}`}>{s.pct}%</div>
            <div className="text-xs text-gray-500">({s.correct}/{s.total})</div>
            <button
              className="mt-2 inline-block rounded bg-primary text-primary-foreground px-3 py-1 text-xs"
              data-qa={`cta-${s.key}`}
              onClick={() => {
                track('cta:weakness_drill', { subject: s.key, from: 'dashboard' });
                window.location.href = `/drill?subject=${s.key}&wrongFirst=1`;
              }}
            >
              弱点を練翁E            </button>
          </div>
        ))}
      </div>

      {Array.isArray(data.topTags) && data.topTags.length > 0 && (
        <div className="mt-3">
          <div className="text-xs text-gray-600">弱点タグ:</div>
          <div className="mt-1 flex flex-wrap gap-2">
            {data.topTags.map((t) => (
              <a key={t.tag}
                className="rounded-full border px-2 py-0.5 text-xs hover:bg-gray-50"
                href={`/drill?tags=${encodeURIComponent(t.tag)}&wrongFirst=1`}
                data-qa={`tag-${t.tag}`}
              >
                #{t.tag} (誤筁E{t.wrong}/{t.total})
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function SrsTile() {
  const [count, setCount] = useState<number>(0);

  useEffect(() => {
    let disposed = false;
    fetch("/api/flashcards/due?limit=1")
      .then((res) => res.json())
      .then((json) => {
        if (!disposed) {
          setCount(Number(json?.total ?? 0));
        }
      })
      .catch(() => {
        if (!disposed) {
          setCount(0);
        }
      });
    return () => {
      disposed = true;
    };
  }, []);

  return (
    <a
      href="/flashcards/today"
      className="block dark:dark-card-default rounded border p-4 transition hover:bg-gray-50 dark:hover:bg-opacity-0"
      data-qa="tile-srs"
      onClick={() => track('cta:open_flashcards', { from: 'dashboard' })}
    >
      <div className="text-sm text-gray-500 dark:text-gray-400">今日のカーチE/div>
      <div className="text-2xl font-semibold tabular-nums dark:dark-num-emphasis">{count}</div>
      <div className="mt-1 text-xs text-primary">開姁E/div>
    </a>
  );
}

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [weak, setWeak] = useState<WeakItem[]>([]);
  const [onboarding, setOnboarding] = useState<OnboardingState | null>(null);
  const [loopCount, setLoopCount] = useState<number>(0);

  // TTFD tracking
  useEffect(() => {
    markTtfdStart();
    track('pageview', { page: 'dashboard' });
  }, []);

  useEffect(() => {
    // Guard: Only fetch data when authenticated
    if (status !== 'authenticated' || !session) {
      return;
    }

    (async () => {
      try {
        const w = (await fetch("/api/weakness").then((r) => r.json())) as WeakResp;
        setWeak(w?.top ?? []);
      } catch (error) {
        console.error("weakness fetch failed", error);
      }
      try {
        const lc = await fetch("/api/metrics/loop").then((r) => r.json());
        setLoopCount(Number(lc?.count || 0));
      } catch {
        setLoopCount(0);
      }
    })();
  }, [status, session]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      // Guard: Check for empty or whitespace-only strings before parsing
      if (raw && raw.trim()) {
        try {
          const parsed = JSON.parse(raw);
          // Validate parsed data is an object
          if (parsed && typeof parsed === 'object') {
            setOnboarding({
              examDateISO: typeof parsed.examDateISO === "string" ? parsed.examDateISO : "",
              goalMinutes: typeof parsed.goalMinutes === "number" ? parsed.goalMinutes : undefined,
              notif: typeof parsed.notif === "string" ? parsed.notif : undefined,
            });
          } else {
            // Invalid data structure, clear and reset
            console.warn("Invalid onboarding data structure, clearing localStorage");
            localStorage.removeItem(STORAGE_KEY);
            setOnboarding({});
          }
        } catch (parseError) {
          // JSON parse failed - corrupted data
          console.error("Corrupted JSON in localStorage, clearing:", parseError);
          localStorage.removeItem(STORAGE_KEY);
          setOnboarding({});
        }
      } else {
        setOnboarding({});
      }
    } catch (error) {
      console.error("onboarding load failed", error);
      setOnboarding({});
    }
  }, []);

  useEffect(() => {
    if (status === "unauthenticated") {
      const from = encodeURIComponent("/dashboard");
      router.replace(`/login?from=${from}`);
    }
  }, [status, router]);

  // Guard: Show loading state while checking authentication
  if (status === "loading") {
    return (
      <main data-page="dashboard" className="mx-auto max-w-screen-lg space-y-6 p-6">
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="text-lg font-medium">読み込み中...</div>
            <div className="text-sm text-gray-500 mt-2">認証状態を確認してぁE��ぁE/div>
          </div>
        </div>
      </main>
    );
  }

  // Guard: Prevent rendering when not authenticated (redirect will trigger)
  if (status !== "authenticated" || !session) {
    return null;
  }

  const top1 = weak[0]?.subject ?? "law";
  const goalMinutes = onboarding?.goalMinutes ?? 0;
  const examDate = onboarding?.examDateISO ?? "";

  return (
    <main data-page="dashboard" className="mx-auto max-w-screen-lg space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">ダチE��ュボ�EチE/h1>
        <Bell />
      </div>
      <UsageCapBanner />

      <OnboardingCard />

      <PlanCard />

      <RoadmapCard />

      <SummaryCards />

      <WeaknessCard />

      <section className="grid gap-6 md:grid-cols-2">
        <MissionWidget />
        <SrsTile />
      </section>

      <section className="dark:dark-card-section space-y-2 rounded-lg border p-4">
        <h2 className="font-medium">学習設宁E/h2>
        <div className="text-xs text-gray-600 dark:text-gray-400">
          <span data-qa="user-email">{session?.user?.email ?? ""}</span>
        </div>
        <div className="text-xs text-gray-600 dark:text-gray-400">
          総ループ数 <span data-qa="loop-count" className="tabular-nums dark:dark-num-emphasis">{loopCount}</span>
        </div>
        <div className="text-sm text-gray-600 dark:text-gray-400">
          1日の学習時間{" "}
          <span data-qa="goal-minutes-val" className="font-medium tabular-nums dark:dark-num-emphasis">
            {goalMinutes}
          </span> 刁E        </div>
        <div className="text-sm text-gray-600 dark:text-gray-400">
          受験日: <span className="font-medium dark:text-white">{examDate || "--"}</span>
        </div>
      </section>

      <section aria-label="弱点トッチE" className="dark:dark-card-section rounded-lg border p-4">
        <h2 className="font-medium">弱点トッチE</h2>
        <div data-qa="weakness-top3" className="mt-2 grid gap-2">
          {weak.map((w, i) => (
            <div
              key={i}
              data-qa="weakness-item"
              data-subject={w.subject}
              className="flex items-center justify-between dark:dark-card-default rounded border p-2"
            >
              <span className="text-sm">
                {i + 1}. <SubjectName value={w.subject} />
              </span>
              <span className="text-sm tabular-nums dark:dark-num-emphasis">{w.score}%</span>
            </div>
          ))}
          {weak.length === 0 && <div className="text-sm text-gray-500">チE�Eタはまだありません</div>}
        </div>
        <a
          data-qa="weakness-cta"
          data-event="cta"
          data-event-id="cta-dashboard-weakness"
          className="mt-3 inline-flex rounded bg-primary px-3 py-2 text-primary-foreground"
          href={`/drill?subject=${top1}`}
        >
          弱点ドリルへ
        </a>
      </section>

      <WeaknessCtas />
    </main>
  );
}




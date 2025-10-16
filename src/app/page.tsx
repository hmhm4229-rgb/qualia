"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getLocaleFromCookie, t, type Locale } from "@/lib/i18n";
import { QUALS } from "@/config/qualifications";
import Footer from "@/components/Footer";

// 資格一覧（nameJa/nameFullJaを使用、英語表記は廃止）
const exams = Object.values(QUALS).map(q => ({
  slug: q.slug,
  nameJa: q.nameJa,
  nameFullJa: q.nameFullJa,
  subjectsJa: q.subjectsJa,
}));

export default function Home() {
  const [locale, setLocale] = useState<Locale>('ja');

  useEffect(() => {
    setLocale(getLocaleFromCookie(document.cookie));
  }, []);

  return (
    <div className="space-y-6">
      <section className="card">
        <div className="card-body">
          <h1 className="text-2xl font-bold">{t('home.heroTitle', locale)}</h1>
          <p className="mt-2 text-muted-foreground">{t('home.heroSubtitle', locale)}</p>
          <div className="mt-4 flex gap-2 flex-wrap">
            <Link data-event="cta" data-event-id="cta-home-start" className="btn btn-primary focus-ring" href="/dashboard">
              {t('home.getStarted', locale)}
            </Link>
            <Link data-event="cta" data-event-id="cta-home-mock" className="btn focus-ring bg-[rgb(var(--surface))] text-[rgb(var(--text))] border border-[rgb(var(--border))] hover:bg-[rgb(var(--muted))]" href="/mock">
              {t('home.tryMock', locale)}
            </Link>
            <button
              data-event="cta"
              data-event-id="cta-home-ping"
              className="btn focus-ring bg-[rgb(var(--surface))] text-[rgb(var(--text))] border border-[rgb(var(--border))] hover:bg-[rgb(var(--muted))]"
              onClick={() => {
                fetch('/api/ping')
                  .then((res) => res.json())
                  .then((data) => console.info('Ping', data))
                  .catch(() => {});
              }}
              aria-label={t('home.pingCheck', locale)}
            >
              {t('home.pingCheck', locale)}
            </button>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="card-body">
          <h2 className="card-title">{t('home.whatIs', locale)}</h2>
          <p className="mt-2 text-muted-foreground">
            {locale === 'ja'
              ? 'スキマ時間を活用して効率的に学習できる、弱点集中型の学習アシスタント。'
              : 'A lightweight learning assistant that keeps your review loop short and your progress focused.'}
          </p>
        </div>
      </section>

      <section className="card">
        <div className="card-body">
          <h2 className="card-title">{t('home.pickExam', locale)}</h2>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {exams.map((exam) => (
              <div key={exam.slug} className="card">
                <div className="card-body space-y-2">
                  <div className="font-medium text-lg">{exam.nameFullJa}</div>
                  <Link
                    data-event="cta"
                    data-event-id={`cta-home-drill-${exam.slug}`}
                    className="btn btn-primary focus-ring"
                    href={`/drill?qual=${exam.slug}`}
                  >
                    {t('home.openDrills', locale)}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

import Link from "next/link";
import { SUBJECT_LABELS, flagBelow40, type PerSubject } from "@/lib/scoring";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type SearchParams = Record<string, string | string[] | undefined>;
const num = (v: string | string[] | undefined, d: number) => {
  const s = Array.isArray(v) ? v[0] : v;
  const n = Number(s);
  return Number.isFinite(n) ? n : d;
};

export default async function ResultPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const per: PerSubject = {
    law: num(params.law, 35),
    physchem: num(params.physchem, 62),
    property_fire: num(params.property_fire, 70),
  };
  const flagged = flagBelow40(per);
  const first = flagged[0];
  const sessionId = typeof params.sessionId === 'string' ? params.sessionId : undefined;

  return (
    <main className="mx-auto max-w-screen-sm p-6 space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>
            <h1 role="heading" aria-level={1}>判定結果</h1>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            {(Object.keys(per) as (keyof PerSubject)[]).map((k) => {
              const val = per[k];
              const isBad = val < 40;
              return (
                <section
                  key={k}
                  data-subject={k}
                  data-flagged={isBad ? "true" : "false"}
                  className="rounded-xl border p-4"
                  aria-label={SUBJECT_LABELS[k]}
                >
                  <h2 className="text-base">{SUBJECT_LABELS[k]}</h2>
                  <p className="mt-1 text-3xl tabular-nums">{val}%</p>
                  {isBad && <p className="mt-1 text-sm">40%未満�E�要復習！E/p>}
                </section>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            <h2 role="heading" aria-level={2}>次のアクション</h2>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-3">
            {first ? (
              <Link
                href={`/drill?subject=${encodeURIComponent(first)}`}
                data-qa="weakness-cta"
                className="inline-flex rounded-lg bg-primary px-4 py-2 text-primary-foreground"
              >
                弱点ドリルへ
              </Link>
            ) : (
              <p className="text-sm text-muted-foreground">全科目クリアです。次の模試に進みましょぁE��E/p>
            )}
            {sessionId && (
              <Link
                href={`/mock/${sessionId}/review`}
                data-qa="cta-review"
                className="inline-flex rounded-lg border border-primary text-primary px-4 py-2"
              >
                間違えた問題だけ復翁E              </Link>
            )}
          </div>
        </CardContent>
      </Card>
    </main>
  );
}


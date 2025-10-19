'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

type Choice = { label: 'A' | 'B' | 'C' | 'D'; text: string };
type Item = { id: string; subjectKey: string; stem: string; explanation?: string; choices: Choice[] };

export default function MockPage() {
  const r = useRouter();
  const [sid, setSid] = useState<string>('');
  const [items, setItems] = useState<Item[]>([]);
  const [left, setLeft] = useState<number>(0);
  const [ans, setAns] = useState<Record<string, Choice['label']>>({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      const s = await fetch('/api/mock/sessions', { method: 'POST' }).then(r => r.json());
      setSid(s.sessionId);
      const j = await fetch(`/api/mock/sessions/${s.sessionId}`).then(r => r.json());
      setItems(j.items || []);
      setLeft(j.durationSec || 2700);
    })();
  }, []);

  // 繧ｿ繧､繝槭・
  useEffect(() => {
    if (!left) return;
    const t = setInterval(() => setLeft(x => Math.max(0, x - 1)), 1000);
    return () => clearInterval(t);
  }, [left > 0]);

  useEffect(() => {
    if (left === 0 && sid && items.length) submit();
  }, [left, sid, items.length]);

  async function submit() {
    if (!sid) return;
    setBusy(true);
    const payload = { answers: items.map(it => ({ questionId: it.id, choiceLabel: ans[it.id] || 'A' })) };
    const res = await fetch(`/api/mock/sessions/${sid}/submit`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
    });
    setBusy(false);
    if (!res.ok) { alert('謠仙・縺ｫ螟ｱ謨励＠縺ｾ縺励◆'); return; }
    r.push(`/mock/result/${sid}`);
  }

  const answered = Object.keys(ans).length;
  const mm = Math.floor(left / 60), ss = String(left % 60).padStart(2, '0');

  return (
    <main data-page="mock" className="mx-auto max-w-5xl px-4 md:px-6 py-6">
      {/* 2繧ｫ繝ｩ繝・壼ｷｦ=譛ｬ譁・ 蜿ｳ=繧ｿ繧､繝槭・縲りｦｪ縺ｫ overflow 繧剃ｻ倥￠縺ｪ縺・ｼ・*/}
      <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-4 items-start">
        {/* 蟾ｦ・壹ち繧､繝医Ν・・し繝・*/}
        <div>
          <h1 className="text-2xl font-bold text-white">讓｡隧ｦ・・items.length}蝠擾ｼ・/h1>
          <div className="q-subtle mt-1">騾ｲ謐暦ｼ嘴answered} / {items.length}</div>
        </div>

        {/* 蜿ｳ・壹ち繧､繝槭・繝斐Ν・・C縺ｯ sticky縲√Δ繝舌う繝ｫ縺ｯ fixed・・*/}
        <aside className="md:col-start-2 md:row-span-2 not-prose">
          {/* 繝｢繝舌う繝ｫ・・md・会ｼ喃ixed 縺ｧ蜿ｳ荳願｡ｨ遉ｺ */}
          <div className="md:hidden fixed top-3 right-3 z-40">
            <div className={`q-pill !text-slate-900 [&_*]:!text-slate-900 !opacity-100 ${left < 300 ? 'bg-red-100 border-red-300' : ''}`} data-qa="timer">
              <span>谿九ｊ</span>
              <strong className="font-semibold">
                {mm}:{ss}
              </strong>
            </div>
          </div>

          {/* PC・・d+・会ｼ嘖ticky */}
          <div className="hidden md:block">
            <div className="sticky top-6 z-30">
              <div className={`q-pill !text-slate-900 [&_*]:!text-slate-900 !opacity-100 ${left < 300 ? 'bg-red-100 border-red-300' : ''}`} data-qa="timer-desktop">
                <span>谿九ｊ</span>
                <strong className="font-semibold">
                  {mm}:{ss}
                </strong>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* 蝠城｡後Μ繧ｹ繝・*/}
      <ol className="space-y-4 mt-6">
        {items.map((it, idx) => (
          <li key={it.id} className="rounded border p-4">
            <div className="text-xs text-gray-500 mb-1">Q{idx + 1} [{it.subjectKey}]</div>
            <div className="">{it.stem}</div>
            <ul className="mt-2 grid md:grid-cols-2 gap-2">
              {it.choices.map(c => (
                <li key={c.label}>
                  <label className={`flex items-start gap-2 rounded border p-2 cursor-pointer ${ans[it.id] === c.label ? 'ring-2 ring-ring' : ''}`}>
                    <input type="radio" name={`q-${it.id}`} className="mt-1"
                      checked={ans[it.id] === c.label}
                      onChange={() => setAns(prev => ({ ...prev, [it.id]: c.label }))} />
                    <span><b>{c.label}.</b> {c.text}</span>
                  </label>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>

      {/* 謠仙・繝懊ち繝ｳ・壹・繝ｼ繧ｸ譛荳矩Κ */}
      <div className="mt-8 mb-12 flex justify-end">
        <button
          className="q-btn disabled:opacity-50"
          onClick={submit}
          disabled={busy}
          data-qa="btn-submit"
        >
          謠仙・縺吶ｋ
        </button>
      </div>
    </main>
  );
}


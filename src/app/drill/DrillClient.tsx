'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import DrillHotkeys from '@/components/DrillHotkeys';
import { trySendTtfdNow, track } from '@/lib/analytics';
import PlanGate from '@/components/PlanGate';
import AiDraft from '@/components/AiDraft';
import { fetchJSON } from '@/lib/net';
import { enqueue } from '@/lib/offlineQueue';
import { EXAMS, getSubjects, type ExamId } from '@/lib/exams';
import { drillStrategyLabelJA } from '@/lib/i18n/drill';
import haptics from '@/lib/haptics';

type Choice = { id: string; label: string; text: string; isCorrect?: boolean };
type Question = {
  id: string;
  slug: string;
  stem: string;
  explanation: string;
  difficulty?: number | null;
  tags?: string[];
  choices: Choice[];
};

function FiltersBar() {
  const sp = useSearchParams();
  const router = useRouter();
  const [exam, setExam] = useState<ExamId>((sp.get('exam') as ExamId) || 'otsu4');
  const subjectOptions = useMemo(() => getSubjects(exam), [exam]);
  const [subject, setSubject] = useState(sp.get('subject') || subjectOptions[0]?.key || 'law');
  const [exclude, setExclude] = useState(sp.get('excludeTags') || '');
  const [wrongOnly, setWrongOnly] = useState(sp.get('wrongOnly') === '1');
  const [preferWrong, setPreferWrong] = useState(sp.get('preferWrong') === '1');
  const [wrongFirst, setWrongFirst] = useState(sp.get('wrongFirst') === '1');
  const [period, setPeriod] = useState(sp.get('periodDays') || '0');

  // Reset subject when exam changes
  useEffect(() => {
    const firstSubject = getSubjects(exam)[0];
    if (firstSubject) {
      setSubject(firstSubject.key);
    }
  }, [exam]);

  function apply() {
    const p = new URLSearchParams(sp.toString());
    p.set('exam', exam);
    p.set('subject', subject);
    p.set('excludeTags', exclude);
    if (wrongOnly) {
      p.set('wrongOnly', '1');
    } else {
      p.delete('wrongOnly');
    }
    if (preferWrong) {
      p.set('preferWrong', '1');
    } else {
      p.delete('preferWrong');
    }
    if (wrongFirst) {
      p.set('wrongFirst', '1');
    } else {
      p.delete('wrongFirst');
    }
    if (period !== '0') {
      p.set('periodDays', period);
    } else {
      p.delete('periodDays');
    }
    router.push(`/drill?${p.toString()}`);
  }

  return (
    <div className="dark:dark-card-section rounded border p-3 space-y-2" data-qa="drill-filters">
      <div className="flex flex-wrap gap-2 items-center">
        <label className="text-sm dark:text-muted-foreground drill-pill-sub">賁E��</label>
        <select
          className="dark:drill-select form-field rounded border px-2 py-1 text-sm"
          value={exam}
          onChange={e => setExam(e.target.value as ExamId)}
        >
          {EXAMS.map((x) => (
            <option key={x.id} value={x.id}>{x.label}</option>
          ))}
        </select>

        <label className="text-sm ml-2 dark:text-muted-foreground drill-pill-sub">科目</label>
        <select
          className="dark:drill-select form-field rounded border px-2 py-1 text-sm"
          value={subject}
          onChange={e => setSubject(e.target.value)}
        >
          {subjectOptions.map((opt) => (
            <option key={opt.key} value={opt.key}>{opt.label}</option>
          ))}
        </select>

        <label className="text-sm ml-2 dark:text-muted-foreground drill-pill-sub">除外タグ（カンマ区切り）</label>
        <input
          className="dark:drill-input rounded border px-2 py-1 text-sm w-56"
          placeholder="引火点, 危険等紁E
          value={exclude}
          onChange={e => setExclude(e.target.value)}
        />
      </div>
      <div className="flex flex-wrap gap-3 items-center text-sm">
        <label className="inline-flex items-center gap-1">
          <input type="checkbox" checked={wrongOnly} onChange={e => setWrongOnly(e.target.checked)} /> 誤答�Eみ
        </label>
        <label className="inline-flex items-center gap-1">
          <input type="checkbox" checked={preferWrong} onChange={e => setPreferWrong(e.target.checked)} /> 誤答優允E        </label>
        <label className="inline-flex items-center gap-1">
          <input type="checkbox" checked={wrongFirst} onChange={e => setWrongFirst(e.target.checked)} /> 誤答優先シーチE        </label>
        <label className="inline-flex items-center gap-1 dark:text-muted-foreground drill-pill-sub">
          期間
          <select className="dark:drill-select rounded border px-2 py-1" value={period} onChange={e => setPeriod(e.target.value)}>
            <option value="0">制限なぁE/option>
            <option value="7">直迁E日</option>
            <option value="14">直迁E4日</option>
            <option value="30">直迁E0日</option>
          </select>
        </label>
        <button
          className="dark:drill-btn ml-auto rounded bg-primary text-primary-foreground px-3 py-1"
          onClick={apply}
          data-qa="btn-apply-drill-filter"
        >
          適用
        </button>
      </div>
    </div>
  );
}

type DrillPreset = {
  id: string;
  name: string;
  filters: Record<string, string>;
};

function QuotaModal({ onClose }:{ onClose:()=>void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-md dark:dark-card-default rounded-2xl bg-card p-5 shadow-xl">
        <PlanGate title="本日の上限に達しました" message="無料�Eランは1日10問までです。アチE�Eグレードで上限なく学習できます、E />
        <div className="mt-3 text-right">
          <button className="text-sm text-muted-foreground dark:text-muted-foreground" onClick={onClose}>閉じめE/button>
        </div>
      </div>
    </div>
  );
}

function PresetsBar() {
  const sp = useSearchParams();
  const router = useRouter();
  const [presets, setPresets] = useState<DrillPreset[]>([]);
  const [newName, setNewName] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    void fetchPresets();
  }, []);

  async function fetchPresets() {
    try {
      const res = await fetch('/api/drill/presets');
      if (res.ok) {
        const json = await res.json();
        setPresets(json.presets || []);
      }
    } catch {
      // ignore
    }
  }

  async function handleSave() {
    if (!newName.trim() || loading) return;
    setLoading(true);
    try {
      // Save current filters from URL
      const filters: Record<string, string> = {};
      sp.forEach((value, key) => {
        filters[key] = value;
      });

      const res = await fetch('/api/drill/presets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newName.trim(), filters }),
      });

      if (res.ok) {
        setNewName('');
        await fetchPresets();
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    if (loading) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/drill/presets/${id}`, { method: 'DELETE' });
      if (res.ok) {
        await fetchPresets();
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }

  function applyPreset(preset: DrillPreset) {
    const params = new URLSearchParams(preset.filters);
    router.push(`/drill?${params.toString()}`);
  }

  return (
    <div className="dark:dark-card-section rounded border p-3 space-y-2" data-qa="presets-bar">
      <div className="flex flex-wrap gap-2 items-center">
        <label className="text-sm font-medium dark:text-muted-foreground">プリセチE��</label>
        {presets.map((preset) => (
          <div key={preset.id} className="inline-flex items-center gap-1 dark:drill-filter-chip rounded bg-muted px-2 py-1 text-sm">
            <button
              type="button"
              className="hover:underline dark:text-foreground"
              data-qa={`preset-${preset.name}`}
              onClick={() => applyPreset(preset)}
            >
              {preset.name}
            </button>
            <button
              type="button"
              className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
              data-qa={`preset-delete-${preset.name}`}
              onClick={() => handleDelete(preset.id)}
              aria-label={`${preset.name}を削除`}
            >
              ÁE            </button>
          </div>
        ))}
      </div>
      <div className="flex gap-2 items-center">
        <input
          type="text"
          className="dark:drill-input rounded border px-2 py-1 text-sm w-48"
          placeholder="新しいプリセチE��吁E
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          data-qa="preset-name-input"
        />
        <button
          type="button"
          className="dark:drill-btn rounded bg-primary text-primary-foreground px-3 py-1 text-sm disabled:opacity-50"
          onClick={handleSave}
          disabled={!newName.trim() || loading}
          data-qa="btn-save-preset"
        >
          保孁E        </button>
      </div>
    </div>
  );
}

export default function DrillClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const subject = (searchParams.get('subject') || 'law').toLowerCase();
  const exam = (searchParams.get('exam') as ExamId) || 'otsu4';
  const initialTag = searchParams.get('tag');

  const [tag, setTag] = useState<string | undefined>(initialTag ?? undefined);
  const [adaptive, setAdaptive] = useState<boolean>(true);

  // Derive strategy from URL params
  const strategy = useMemo(() => {
    const wrongFirst = searchParams.get('wrongFirst') === '1';
    const preferWrong = searchParams.get('preferWrong') === '1';
    const srsPrefer = searchParams.get('srsPrefer') === '1';
    const weakestPrefer = searchParams.get('weakestPrefer') === '1';

    if (wrongFirst) return 'wrongFirst';
    if (srsPrefer) return 'srs';
    if (weakestPrefer) return 'weakest';
    if (preferWrong) return 'random'; // preferWrong is still random but biased
    return 'random';
  }, [searchParams]);
  const [history, setHistory] = useState<Question[]>([]);
  const [index, setIndex] = useState<number>(-1);
  const [selectedChoice, setSelectedChoice] = useState<string | undefined>();
  const [feedback, setFeedback] = useState<boolean | null>(null);
  const [sessionId, setSessionId] = useState<string | undefined>();
  const sessionIdRef = useRef<string | undefined>(undefined);
  const [questionStartedAt, setQuestionStartedAt] = useState<number>(Date.now());
  const [isFetching, setIsFetching] = useState<boolean>(false);
  const [srMsg, setSrMsg] = useState('');
  const radiosRef = useRef<HTMLDivElement | null>(null);
  const [, setCursor] = useState(0);
  const [showExplanation, setShowExplanation] = useState(false);
  const [loadedIds, setLoadedIds] = useState<string[]>([]); // excludeパラメータ用
  const [quotaOpen, setQuotaOpen] = useState(false);
  const [userId, setUserId] = useState<string>('');

  const fetchNext = useCallback(async () => {
    if (isFetching) return;
    setIsFetching(true);
    try {
      let nextQuestion: Question | null = null;
      if (adaptive) {
        const params = new URLSearchParams({ qual: exam, subject, limit: '1' });
        if (tag) params.set('tag', tag);
        const res = await fetch(`/api/drill/next?${params.toString()}`);
        if (res.ok) {
          const json = (await res.json()) as { items?: Question[] | null };
          nextQuestion = json.items?.[0] ?? null;
        }
      } else {
        const params = new URLSearchParams(searchParams.toString());
        // Use 'qualification' parameter for /api/questions (legacy naming)
        if (!params.get('qualification')) params.set('qualification', exam);
        if (!params.get('subject')) params.set('subject', subject);
        if (!params.get('limit')) params.set('limit', '1');
        if (tag && !params.get('tags')) params.set('tags', tag);
        // excludeパラメータで既出問題を除夁E        if (loadedIds.length > 0) {
          params.set('exclude', loadedIds.join(','));
        }
        const res = await fetch(`/api/questions?${params.toString()}`);
        if (res.ok) {
          const json = await res.json();
          nextQuestion = json.items?.[0] ?? null;
        }
      }
      if (nextQuestion) {
        const nextIndex = index + 1;
        setHistory((prev) => {
          const base = prev.slice(0, nextIndex);
          base.push(nextQuestion as Question);
          return base;
        });
        setIndex(nextIndex);
        setSelectedChoice(undefined);
        setFeedback(null);
        setQuestionStartedAt(Date.now());
        setShowExplanation(false);
        setSrMsg('');
        setCursor(0);
        // 取得したIDを追加
        setLoadedIds((prev) => [...prev, nextQuestion!.id]);
      }
    } catch {
      // ignore fetch errors
    } finally {
      setIsFetching(false);
    }
  }, [adaptive, index, isFetching, exam, subject, tag, searchParams, loadedIds]);

  const currentQuestion = index >= 0 ? history[index] : undefined;

  useEffect(() => {
    // Get userId from localStorage
    const uid = localStorage.getItem('qualia:userId') || 'demo-user-id';
    setUserId(uid);
  }, []);

  useEffect(() => {
    setTag(initialTag ?? undefined);
  }, [initialTag]);

  useEffect(() => {
    sessionIdRef.current = sessionId;
  }, [sessionId]);

  useEffect(() => {
    let cancelled = false;
    setHistory([]);
    setIndex(-1);
    setSelectedChoice(undefined);
    setFeedback(null);
    setShowExplanation(false);
    setSrMsg('');
    setCursor(0);
    setLoadedIds([]); // セチE��ョン開始時にリセチE��
    (async () => {
      try {
        const res = await fetch('/api/drill/sessions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ subject }),
        });
        const json = await res.json();
        if (!cancelled) {
          setSessionId(json.sessionId);
          sessionIdRef.current = json.sessionId;
          setQuestionStartedAt(Date.now());
        }
      } catch {
        // ignore network errors
      }
    })();
    return () => {
      cancelled = true;
      const latest = sessionIdRef.current;
      if (latest) {
        fetch(`/api/drill/sessions/${latest}/finish`, { method: 'POST' }).catch(() => {});
      }
    };
  }, [subject]);

  useEffect(() => {
    if (!currentQuestion && !isFetching) {
      void fetchNext();
    }
  }, [adaptive, currentQuestion, fetchNext, isFetching, subject, tag]);

  // TTFD tracking - send when first question loads
  useEffect(() => {
    if (currentQuestion) {
      trySendTtfdNow();
      track('pageview', { page: 'drill' });
    }
  }, [currentQuestion]);

  const step = useMemo(() => Math.max(1, index + 1), [index]);
  const choices = useMemo(() => currentQuestion?.choices ?? [], [currentQuestion]);
  const questionTitleId = currentQuestion ? `question-${currentQuestion.id}` : 'question-title';
  const explanationId = currentQuestion ? `explanation-${currentQuestion.id}` : 'drill-explanation';

  const focusChoice = useCallback(
    (choiceIndex: number) => {
      const label = choices[choiceIndex]?.label;
      if (!label) return;
      requestAnimationFrame(() => {
        document.querySelector<HTMLElement>(`[data-qa="choice-${label}"]`)?.focus();
      });
    },
    [choices],
  );

  const handleChoiceClick = useCallback(
    (choice: Choice, choiceIndex: number) => {
      haptics.selectAnswer();
      setSelectedChoice(choice.id);
      setCursor(choiceIndex);
      setSrMsg('');
      focusChoice(choiceIndex);
    },
    [focusChoice],
  );

  const handleChoiceKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLDivElement>, choice: Choice, choiceIndex: number) => {
      if (event.key === ' ' || event.key === 'spacebar' || event.key === 'enter') {
        event.preventDefault();
        handleChoiceClick(choice, choiceIndex);
      }
    },
    [handleChoiceClick],
  );

  const moveCursor = useCallback(
    (delta: number) => {
      if (!choices.length) return;
      setCursor((prev) => {
        const next = Math.max(0, Math.min(choices.length - 1, prev + delta));
        const target = choices[next] ?? choices[prev];
        if (target) {
          setSelectedChoice(target.id);
          setSrMsg('');
          focusChoice(next);
        }
        return next;
      });
    },
    [choices, focusChoice],
  );

  useEffect(() => {
    if (!currentQuestion || !currentQuestion.choices?.length) return;
    requestAnimationFrame(() => {
      const first = currentQuestion.choices?.[0];
      if (!first) return;
      document.querySelector<HTMLElement>(`[data-qa="choice-${first.label}"]`)?.focus();
    });
  }, [currentQuestion]);

  async function handleAdvance() {
    if (!currentQuestion) return;

    if (feedback === null) {
      if (!selectedChoice || !sessionId) {
        haptics.error();
        setSrMsg('選択肢を選択してください');
        const firstRadio =
          radiosRef.current?.querySelector<HTMLElement>('[role="radio"]');
        firstRadio?.focus();
        return;
      }

      haptics.submitAnswer();
      const latencyMs = Date.now() - questionStartedAt;
      const body = {
        questionId: currentQuestion.id,
        choiceId: selectedChoice,
        latencyMs,
      };
      const url = `/api/drill/sessions/${sessionId}/answer`;

      try {
        const json = await fetchJSON(url, { method: 'POST', body, timeoutMs: 8000 });
        const isCorrect = Boolean((json as { correct?: boolean })?.correct);
        setFeedback(isCorrect);
        setSrMsg(isCorrect ? '正解' : '不正解');
        // Haptic feedback for correct/wrong answer
        if (isCorrect) {
          haptics.correctAnswer();
        } else {
          haptics.wrongAnswer();
        }
      } catch (err: unknown) {
        const e = err as { status?: number; body?: string };
        if (e.status === 402) {
          // 402 = quota_exceeded
          setQuotaOpen(true);
          return;
        }
        // ネットワークエラー: オフラインキューに保孁E        if (!navigator.onLine || e.status === undefined) {
          enqueue(url, body);
          // 楽観的UI: ローカル判定で即座に表示
          const correctChoice = currentQuestion.choices.find(c => c.isCorrect);
          const isCorrect = selectedChoice === correctChoice?.id;
          setFeedback(isCorrect);
          setSrMsg((isCorrect ? '正解' : '不正解') + '�E�オフライン保存！E);
        } else {
          setSrMsg('回答を送信できませんでした');
          setFeedback(null);
        }
      }
      return;
    }

    haptics.nextQuestion();
    setShowExplanation(false);
    setSrMsg('');
    await fetchNext();
  }

  function handleBack() {
    if (index > 0) {
      setIndex((prev) => prev - 1);
      setSelectedChoice(undefined);
      setFeedback(null);
      setQuestionStartedAt(Date.now());
      setShowExplanation(false);
      setSrMsg('');
      setCursor(0);
    } else {
      router.push('/result');
    }
  }

  function clearTag() {
    setTag(undefined);
    const params = new URLSearchParams(searchParams.toString());
    params.delete('tag');
    const search = params.toString();
    const basePath = pathname ?? '/drill';
    router.replace(search ? `${basePath}?${search}` : basePath, { scroll: false });
  }

  return (
    <main
      data-page="drill"
      data-subject={subject}
      data-tag={tag || ''}
      className="mx-auto max-w-screen-md p-6"
    >
      <div aria-live="polite" role="status" className="sr-only" data-qa="sr-status">
        {srMsg}
      </div>
      <div data-step={String(step)} className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold">ドリル</h1>
          </div>
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={adaptive}
              onChange={(event) => setAdaptive(event.target.checked)}
            />
            アダプティブ�E顁E          </label>
        </div>

        <FiltersBar />
        <PresetsBar />

        {tag && (
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs text-primary">
            <span>タグ: {tag}</span>
            <button
              type="button"
              className="rounded px-2 py-0.5 hover:bg-muted"
              onClick={clearTag}
            >
              解除
            </button>
          </div>
        )}

        {!currentQuestion ? (
          <p className="text-sm text-muted-foreground dark:text-muted-foreground">読み込み中…</p>
        ) : (
          <section className="dark:dark-card-default rounded-lg border p-4">
            <h2 id={questionTitleId} className="font-medium" data-qa="question-title">
              <span>{currentQuestion.stem}</span>
              {typeof currentQuestion.difficulty === 'number' && (
                <span
                  className="ml-2 inline-flex items-center rounded-lg bg-muted px-3 py-1 text-xs font-bold whitespace-nowrap min-w-[56px] justify-center dark:bg-transparent dark:drill-difficulty-badge"
                  data-qa="q-diff"
                >
                  {currentQuestion.difficulty === 1 && '初紁E}
                  {currentQuestion.difficulty === 2 && '中紁E}
                  {currentQuestion.difficulty === 3 && '上紁E}
                  {![1, 2, 3].includes(currentQuestion.difficulty) && ' E}
                </span>
              )}
            </h2>

            <div
              ref={radiosRef}
              role="radiogroup"
              aria-labelledby={questionTitleId}
              className="mt-3 space-y-2"
              tabIndex={-1}
            >
              {choices.map((choice, i) => {
                const isSelected = selectedChoice === choice.id;
                const computedTabIndex = selectedChoice ? (isSelected ? 0 : -1) : i === 0 ? 0 : -1;

                // フィードバチE��後�E状態判宁E                const isCorrect = choice.isCorrect;
                const isIncorrect = feedback !== null && isSelected && !choice.isCorrect;
                const showCorrect = feedback !== null && isCorrect;

                let choiceClass = 'drill-choice min-h-[44px]';
                if (isSelected && feedback === null) {
                  choiceClass += ' drill-choice-selected';
                }
                if (showCorrect) {
                  choiceClass += ' drill-choice-correct';
                }
                if (isIncorrect) {
                  choiceClass += ' drill-choice-incorrect';
                }

                return (
                  <div
                    key={choice.id}
                    role="radio"
                    aria-checked={isSelected}
                    tabIndex={computedTabIndex}
                    className={choiceClass}
                    data-qa={`choice-${choice.label}`}
                    onClick={() => handleChoiceClick(choice, i)}
                    onKeyDown={(event) => handleChoiceKeyDown(event, choice, i)}
                  >
                    <span
                      className="mr-2 font-semibold tabular-nums"
                      data-qa={`label-${choice.label}`}
                    >
                      {choice.label}.
                    </span>
                    {choice.text}
                  </div>
                );
              })}
              <button
                type="button"
                hidden
                data-qa="next-choice"
                onClick={() => moveCursor(1)}
              />
              <button
                type="button"
                hidden
                data-qa="prev-choice"
                onClick={() => moveCursor(-1)}
              />
            </div>

            {feedback !== null && (
              <div
                className={`mt-3 text-sm ${feedback ? 'text-green-700' : 'text-red-700'}`}
                data-qa="feedback"
              >
                {feedback ? '正解' : '不正解'}
              </div>
            )}

            {feedback === false && currentQuestion && selectedChoice && userId && (
              <AiDraft
                questionId={currentQuestion.id}
                chosenLabel={
                  currentQuestion.choices.find(c => c.id === selectedChoice)?.label || ''
                }
                userId={userId}
              />
            )}

            <div className="mt-3">
              <button
                type="button"
                data-qa="btn-explain"
                className="rounded border px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60"
                onClick={() =>
                  currentQuestion.explanation && setShowExplanation((prev) => !prev)
                }
                aria-expanded={showExplanation}
                aria-controls={explanationId}
                disabled={!currentQuestion.explanation}
              >
                解説
              </button>
              {showExplanation && currentQuestion.explanation && (
                <div
                  id={explanationId}
                  className="dark:dark-card-section mt-2 rounded border bg-secondary p-3 text-sm"
                  data-qa="explanation"
                >
                  {currentQuestion.explanation}
                </div>
              )}
            </div>

            <div className="mt-4 flex gap-2">
              <button
                type="button"
                data-qa="btn-back"
                className="min-h-[44px] rounded border px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                onClick={handleBack}
                aria-label="前�E問題に戻めE
              >
                戻めE              </button>
              <button
                type="button"
                data-qa={feedback === null ? 'btn-answer' : 'btn-next'}
                className="no-double-tap min-h-[44px] rounded bg-primary px-3 py-2 text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                onClick={handleAdvance}
                aria-label={feedback === null ? '回答すめE : '次の問題へ進む'}
              >
                {feedback === null ? '回筁E : '次へ'}
              </button>
            </div>
          </section>
        )}
      </div>
      {quotaOpen && <QuotaModal onClose={()=>setQuotaOpen(false)} />}
      <DrillHotkeys enabled={Boolean(currentQuestion)} />
    </main>
  );
}



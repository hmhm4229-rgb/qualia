import { addDaysJST, nowJST } from '@/lib/jst';

export type SrsResult = 'correct' | 'wrong';
export type SrsStateLike = {
  ease: number;
  intervalDays: number;
  repetitions: number;
};

const MIN_EASE = 1.3;
const MAX_EASE = 2.5;

export function clamp(n: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, n));
}

/**
 * SM-2 derived algorithm used for spaced repetition.
 * - wrong: repetitions reset, interval -> 1 day, ease -0.2 (lower bound 1.3)
 * - correct: repetitions++, interval progression 1 -> 6 -> interval * ease
 */
export function nextSrs(prev: SrsStateLike, result: SrsResult) {
  let { ease, intervalDays, repetitions } = prev;

  if (result === 'wrong') {
    repetitions = 0;
    ease = clamp(ease - 0.2, MIN_EASE, MAX_EASE);
    intervalDays = 1;
  } else {
    if (repetitions === 0) {
      intervalDays = 1;
    } else if (repetitions === 1) {
      intervalDays = 6;
    } else {
      intervalDays = Math.max(1, intervalDays * ease);
    }
    repetitions += 1;
    ease = clamp(ease, MIN_EASE, MAX_EASE);
  }

  const dueAt = addDaysJST(nowJST(), intervalDays);
  return { ease, intervalDays, repetitions, dueAt };
}

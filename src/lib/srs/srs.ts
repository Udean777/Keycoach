// Leitner-style spaced repetition per key: streaks advance box 0..MAX_BOX, errors reset to 0.

export const MAX_BOX = 5;

export const BOX_INTERVAL = [
  0,
  60_000 * 5,
  60_000 * 30,
  60_000 * 60 * 6,
  60_000 * 60 * 24,
  60_000 * 60 * 24 * 7,
] as const;

export interface KeyState {
  key: string;
  box: number;
  correctStreak: number;
  errorCount: number;
  lastSeenAt: number | null;
  nextReviewAt: number | null;
}

export function newKeyState(key: string): KeyState {
  return {
    key,
    box: 0,
    correctStreak: 0,
    errorCount: 0,
    lastSeenAt: null,
    nextReviewAt: null,
  };
}

/** Apply a single press outcome to a key's SRS state. `now` is epoch ms. */
export function applyOutcome(
  s: KeyState,
  correct: boolean,
  now: number,
): KeyState {
  if (correct) {
    const streak = s.correctStreak + 1;
    const box = Math.min(s.box + (streak >= 2 ? 1 : 0), MAX_BOX);
    const interval = BOX_INTERVAL[box];
    return {
      ...s,
      box,
      correctStreak: streak,
      lastSeenAt: now,
      nextReviewAt: now + interval,
    };
  }
  return {
    ...s,
    box: 0,
    correctStreak: 0,
    errorCount: s.errorCount + 1,
    lastSeenAt: now,
    nextReviewAt: now + BOX_INTERVAL[0],
  };
}

// Keys past nextReviewAt or never reviewed are immediately due.
export function dueKeys(
  states: Map<string, KeyState>,
  keys: string[],
  now: number,
): KeyState[] {
  return [...states.values()].filter((s) => {
    if (!keys.includes(s.key)) return false;
    if (s.nextReviewAt === null) return true;
    return s.nextReviewAt <= now;
  });
}

// Keep the state requiring more review (lower box, higher errorCount) when reconciling maps.
export function mergeKeyStates(
  a: Map<string, KeyState>,
  b: Map<string, KeyState>,
): Map<string, KeyState> {
  const out = new Map<string, KeyState>(a);
  for (const [k, sb] of b) {
    const sa = out.get(k);
    if (!sa) {
      out.set(k, sb);
      continue;
    }
    const keep = sa.box <= sb.box && sa.errorCount >= sb.errorCount ? sa : sb;
    out.set(k, { ...keep, key: k });
  }
  return out;
}

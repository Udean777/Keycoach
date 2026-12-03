export interface Press {
  target: string | null;
  correct: boolean;
  time: number;
}

export interface TypingState {
  words: string[];
  typedWords: string[];
  currentWordIndex: number;
  keystrokes: number;
  errors: number;
  elapsed: number;
  startedAt: number | null;
  log: Press[];
  finished: boolean;
}

export function initialState(words: string[]): TypingState {
  return {
    words,
    typedWords: [""],
    currentWordIndex: 0,
    keystrokes: 0,
    errors: 0,
    elapsed: 0,
    startedAt: null,
    log: [],
    finished: false,
  };
}

export function applyPress(
  state: TypingState,
  key: string,
  now: number,
): TypingState {
  if (state.finished) return state;

  const startedAt = state.startedAt ?? now;
  const base = {
    ...state,
    startedAt,
    elapsed: now - startedAt,
    log: [...state.log],
  };

  const word = state.words[state.currentWordIndex] ?? "";
  const typed = state.typedWords[state.currentWordIndex] ?? "";
  const log = base.log;

  if (key === "Backspace") {
    if (typed.length > 0) {
      const typedWords = [...state.typedWords];
      typedWords[state.currentWordIndex] = typed.slice(0, -1);
      return { ...base, typedWords };
    }
    // Allow stepping back into the previous word only if it contains a mistake.
    if (state.currentWordIndex > 0) {
      const prevWord = state.words[state.currentWordIndex - 1];
      const prevTyped = state.typedWords[state.currentWordIndex - 1] ?? "";
      if (prevTyped !== prevWord) {
        const typedWords = state.typedWords.slice(0, state.currentWordIndex);
        return {
          ...base,
          typedWords: [...typedWords, ""],
          currentWordIndex: state.currentWordIndex - 1,
        };
      }
    }
    return base;
  }

  if (key === " ") {
    if (typed.length === 0) return base;
    const typedWords = [...state.typedWords];
    if (state.currentWordIndex === state.words.length - 1) {
      return { ...base, typedWords, finished: true };
    }
    typedWords.push("");
    return {
      ...base,
      typedWords,
      currentWordIndex: state.currentWordIndex + 1,
      finished: false,
    };
  }

  // Overwrite the first wrong character in place so users can retype without Backspace.
  let fixIdx = 0;
  while (fixIdx < typed.length && typed[fixIdx] === word[fixIdx]) fixIdx++;
  const isOverwrite = fixIdx < typed.length;
  const nextTyped = isOverwrite ? typed.slice(0, fixIdx) + key : typed + key;
  const targetChar = isOverwrite ? word[fixIdx] : word[typed.length];
  const correct = targetChar != null && targetChar === key;
  const keystrokes = state.keystrokes + 1;
  const errors = state.errors + (correct ? 0 : 1);
  const typedWords = [...state.typedWords];
  typedWords[state.currentWordIndex] = nextTyped;
  log.push({ target: targetChar, correct, time: base.elapsed });

  const onLastWord = state.currentWordIndex === state.words.length - 1;
  const finished = onLastWord && nextTyped.length >= word.length;

  return { ...base, typedWords, keystrokes, errors, finished };
}

export interface LiveStats {
  wpm: number;
  accuracy: number;
  progress: number;
}

export function computeStats(state: TypingState): LiveStats {
  const totalChars = state.words.reduce((a, w) => a + w.length, 0);
  const typedChars = state.typedWords.reduce((a, w) => a + w.length, 0);
  const minutes = state.elapsed / 60000;
  const wpm =
    state.elapsed > 0 ? Math.round(state.keystrokes / 5 / minutes) : 0;
  const accuracy =
    state.keystrokes === 0
      ? 100
      : Math.round(
          ((state.keystrokes - state.errors) / state.keystrokes) * 100,
        );
  const progress = totalChars === 0 ? 0 : Math.min(1, typedChars / totalChars);
  return { wpm, accuracy, progress };
}

/** char-level error map for SRS: key -> error count in this session */
export function errorCounts(state: TypingState): Record<string, number> {
  const map: Record<string, number> = {};
  for (const p of state.log) {
    if (!p.correct && p.target) map[p.target] = (map[p.target] ?? 0) + 1;
  }
  return map;
}

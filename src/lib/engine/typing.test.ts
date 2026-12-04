import { describe, expect, it } from 'vitest';
import {
  initialState,
  applyPress,
  computeStats,
  errorCounts,
} from '$lib/engine/typing';

const T0 = 1_000_000;

describe('applyPress', () => {
  it('types a printable char into the current word', () => {
    let s = initialState(['as']);
    s = applyPress(s, 'a', T0);
    expect(s.typedWords[0]).toBe('a');
    expect(s.currentWordIndex).toBe(0);
    expect(s.keystrokes).toBe(1);
    expect(s.errors).toBe(0);
  });

  it('records an error for the wrong char and feeds errorCounts', () => {
    const s = applyPress(initialState(['as']), 'x', T0);
    // the engine keeps typing position: 'x' missed target 'a' at index 0
    expect(s.errors).toBe(1);
    expect(errorCounts(s)).toEqual({ a: 1 });
  });

  it('backspace removes a char in the current word', () => {
    let s = applyPress(initialState(['as']), 'a', T0);
    s = applyPress(s, 'Backspace', T0 + 10);
    expect(s.typedWords[0]).toBe('');
    expect(s.keystrokes).toBe(1); // backspace not counted as a keystroke
  });

  it('space advances to the next word only when typed', () => {
    let s = initialState(['as', 'we']);
    // space with empty current word is a no-op
    s = applyPress(s, ' ', T0);
    expect(s.currentWordIndex).toBe(0);
    s = applyPress(s, 'a', T0 + 10);
    s = applyPress(s, 's', T0 + 20);
    s = applyPress(s, ' ', T0 + 30);
    expect(s.currentWordIndex).toBe(1);
    expect(s.typedWords[1]).toBe('');
  });

  it('finishes when the last char of the last word is typed', () => {
    let s = initialState(['as']);
    s = applyPress(s, 'a', T0);
    s = applyPress(s, 's', T0 + 10);
    expect(s.finished).toBe(true);
  });

  it.each(['a', 'ax'])(
    'requires an exact word before advancing past %s',
    (entered) => {
      const rules = { requireCorrectWord: true };
      let state = initialState(['as', 'we']);
      for (const character of entered) state = applyPress(state, character, T0, rules);

      expect(applyPress(state, ' ', T0 + 10, rules)).toBe(state);
      state = applyPress(state, 's', T0 + 20, rules);
      state = applyPress(state, ' ', T0 + 30, rules);
      expect(state.currentWordIndex).toBe(1);
      expect(state.typedWords).toEqual(['as', '']);
    },
  );

  it.each([['w', true], ['x', false]])(
    'applies %s to the next word when space is omitted after a correct word',
    (character, correct) => {
      const rules = { requireCorrectWord: true };
      let state = applyPress(initialState(['as', 'we']), 'a', T0, rules);
      state = applyPress(state, 's', T0 + 10, rules);
      state = applyPress(state, character, T0 + 20, rules);

      expect(state.currentWordIndex).toBe(1);
      expect(state.typedWords).toEqual(['as', character]);
      expect(state.log.at(-1)).toMatchObject({ target: 'w', correct });
    },
  );

  it('lets backspace edit a completed word before it is advanced', () => {
    const rules = { requireCorrectWord: true };
    let state = applyPress(initialState(['a', 'we']), 'a', T0, rules);
    state = applyPress(state, 'Backspace', T0 + 10, rules);
    expect(state.currentWordIndex).toBe(0);
    expect(state.typedWords).toEqual(['']);
  });

  it('requires correcting the last word before finishing an exact-word session', () => {
    const rules = { requireCorrectWord: true };
    let state = applyPress(initialState(['as']), 'a', T0, rules);
    state = applyPress(state, 'x', T0 + 10, rules);
    expect(state.finished).toBe(false);
    expect(applyPress(state, ' ', T0 + 20, rules)).toBe(state);
    expect(applyPress(state, 's', T0 + 30, rules).finished).toBe(true);
  });

  it('is a no-op once finished', () => {
    let s = applyPress(initialState(['a']), 'a', T0);
    expect(s.finished).toBe(true);
    const frozen = applyPress(s, 'b', T0 + 10);
    expect(frozen.finished).toBe(true);
  });
});

describe('computeStats', () => {
  it('reports 0/100% before any key', () => {
    const s = computeStats(initialState(['as']));
    expect(s.wpm).toBe(0);
    expect(s.accuracy).toBe(100);
    expect(s.progress).toBe(0);
  });

  it('computes progress from all words combined', () => {
    let s = initialState(['as', 'ok']); // 4 chars
    s = applyPress(s, 'a', T0);
    s = applyPress(s, 's', T0 + 20);
    expect(computeStats(s).progress).toBeCloseTo(0.5);
  });

  it('accuracy is correct when all presses are correct', () => {
    let s = initialState(['as']);
    s = applyPress(s, 'a', T0);
    s = applyPress(s, 's', T0 + 20);
    expect(computeStats(s).accuracy).toBe(100);
  });

  it('accuracy dips with errors', () => {
    // 'a' correct, then 'x' misses position 1 ('s') -> 2 keys, 1 error = 50%
    let s = initialState(['as']);
    s = applyPress(s, 'a', T0);
    s = applyPress(s, 'x', T0 + 20);
    expect(computeStats(s).accuracy).toBe(50);
  });

  it('computes net WPM from correct chars rather than raw error keystrokes', () => {
    let s = initialState(['asdf']);
    s = applyPress(s, 'a', T0);
    // Spam 10 wrong keys in place before finishing
    for (let i = 1; i <= 10; i++) {
      s = applyPress(s, 'z', T0 + i * 100);
    }
    s = applyPress(s, 's', T0 + 1100);
    s = applyPress(s, 'd', T0 + 1200);
    s = applyPress(s, 'f', T0 + 60000); // 1 minute elapsed
    // 4 correct chars / 5 / 1 min = 0.8 -> 1 WPM (not inflated by 10 wrong keys)
    expect(computeStats(s).wpm).toBe(1);
  });

  it('never records undefined target in press log', () => {
    let s = initialState(['as', 'ok']);
    s = applyPress(s, 'a', T0);
    s = applyPress(s, 's', T0 + 10);
    // Typing past word length when requireCorrectWord=false
    s = applyPress(s, 'x', T0 + 20);
    expect(s.log.at(-1)?.target).toBeNull();
  });

  it('does not auto-finish on a typo on the final char of the last word', () => {
    let s = initialState(['as']);
    s = applyPress(s, 'a', T0);
    s = applyPress(s, 'x', T0 + 10);
    expect(s.finished).toBe(false);
    s = applyPress(s, 's', T0 + 20);
    expect(s.finished).toBe(true);
  });
});

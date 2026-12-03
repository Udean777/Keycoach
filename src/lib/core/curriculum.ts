// Stages introduce new focus keys while accumulating previously learned keys unless resetKeys is set.

export type LessonMode = "drill" | "word" | "sentence";

export interface StageDef {
  id: string;
  focus: string;
  mode: LessonMode;
  count: number;
  resetKeys?: boolean;
}

export interface CompiledLesson {
  id: string;
  focus: string[];
  keys: string[];
  mode: LessonMode;
  count: number;
}

export const STAGES: StageDef[] = [
  { id: "left-home", focus: "asdf", mode: "drill", count: 10, resetKeys: true },
  { id: "left-top", focus: "qwer", mode: "drill", count: 12 },
  { id: "left-bottom", focus: "zxcv", mode: "drill", count: 12 },
  { id: "left-reach", focus: "tgb", mode: "drill", count: 12 },
  { id: "left-all", focus: "asdfqwerzxcvtgb", mode: "word", count: 15 },

  { id: "right-home", focus: "jkl;", mode: "drill", count: 10, resetKeys: true },
  { id: "right-top", focus: "uiop", mode: "drill", count: 12 },
  { id: "right-bottom", focus: "m,./", mode: "drill", count: 12 },
  { id: "right-reach", focus: "yhn", mode: "drill", count: 12 },
  { id: "right-all", focus: "jkl;uiopm,./yhn", mode: "word", count: 15 },

  { id: "home", focus: "asdfjkl;", mode: "word", count: 15, resetKeys: true },
  { id: "home-full", focus: "asdfghjkl;", mode: "word", count: 20, resetKeys: true },
  {
    id: "sentence",
    focus: "asdfghjkl qwertyuiop zxcvbnm,.!?",
    mode: "sentence",
    count: 1,
    resetKeys: true,
  },
];

export function compileStages(defs: StageDef[] = STAGES): CompiledLesson[] {
  let learned = new Set<string>();
  return defs.map((s) => {
    if (s.resetKeys) {
      learned.clear();
    }
    const focus = Array.from(new Set(s.focus.split("")));
    const keys = Array.from(new Set([...learned, ...focus]));
    learned = new Set(keys);
    return { id: s.id, focus, keys, mode: s.mode, count: s.count };
  });
}

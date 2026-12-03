import type { CompiledLesson } from "./curriculum";
import { DICTIONARIES, type LanguageCode } from "./dictionaries";
import { getFingerForKey } from "./fingers";

const MIN_DRILL_COUNT = 10;

export interface GenerateOptions {
  lesson: CompiledLesson;
  lang: LanguageCode;
  srs?: Map<string, unknown>;
  now?: number;
}

export function generateWords(opts: GenerateOptions): string[] {
  const { lesson, lang } = opts;

  if (lesson.mode === "sentence") {
    const s = DICTIONARIES[lang].sentences;
    return s[Math.floor(Math.random() * s.length)].split(" ").filter(Boolean);
  }

  const focusKeys = Array.from(
    new Set(lesson.focus.filter((k) => /[a-z;,\.\/]/.test(k))),
  );
  const learnedKeys = Array.from(
    new Set(lesson.keys.filter((k) => /[a-z;,\.\/]/.test(k))),
  );
  const allowed = new Set(lesson.mode === "drill" ? focusKeys : learnedKeys);

  if (lesson.mode === "drill") {
    const target = lesson.count > 0 ? lesson.count : MIN_DRILL_COUNT;
    const focusFingers = new Set(
      focusKeys.map((k) => getFingerForKey(k, "qwerty")).filter(Boolean),
    );

    // Pair single-finger reach stages (e.g. tgb, yhn) with learned companion fingers on the same hand.
    const companionByFinger = new Map<string, string[]>();
    if (focusFingers.size === 1) {
      for (const k of learnedKeys) {
        const finger = getFingerForKey(k, "qwerty");
        if (!finger || focusFingers.has(finger)) continue;
        const bucket = companionByFinger.get(finger) ?? [];
        bucket.push(k);
        companionByFinger.set(finger, bucket);
      }
    }
    const companionFingers = Array.from(companionByFinger.keys());

    const out = new Set<string>();
    let attempts = 0;
    while (out.size < target && attempts < 1000) {
      attempts++;
      let chars: string[];
      if (focusFingers.size === 1 && companionFingers.length > 0) {
        const fA = companionFingers[out.size % companionFingers.length];
        const fB = companionFingers[(out.size + 1) % companionFingers.length];
        const poolA = companionByFinger.get(fA)!;
        const poolB = companionByFinger.get(fB)!;
        const pickKey = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];
        chars = [
          pickKey(focusKeys),
          pickKey(poolA),
          pickKey(focusKeys),
          pickKey(poolB),
        ];
        if (Math.random() < 0.5) [chars[0], chars[1]] = [chars[1], chars[0]];
        if (Math.random() < 0.5) [chars[2], chars[3]] = [chars[3], chars[2]];
      } else {
        const keys = Array.from(allowed);
        chars = Array.from(
          { length: 4 },
          () => keys[Math.floor(Math.random() * keys.length)],
        );
        if (focusFingers.size >= 2) {
          const usedFingers = new Set(
            chars.map((k) => getFingerForKey(k, "qwerty")).filter(Boolean),
          );
          if (usedFingers.size < 2) continue;
        }
      }
      out.add(chars.join(""));
    }
    return Array.from(out);
  }

  const dict = DICTIONARIES[lang].words;
  const pool = Array.from(
    new Set(dict.filter((w) => [...w].every((c) => allowed.has(c)))),
  );
  const usable = pool.length > 0 ? pool : Array.from(new Set(dict));

  const out: string[] = [];
  const available = [...usable];
  for (let i = 0; i < lesson.count && available.length > 0; i++) {
    const idx = Math.floor(Math.random() * available.length);
    out.push(available[idx]);
    available.splice(idx, 1);
  }
  return out;
}

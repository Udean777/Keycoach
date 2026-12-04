import type { CompiledLesson } from "./curriculum";
import { DICTIONARIES, type LanguageCode } from "./dictionaries";
import { getFingerForKey } from "./fingers";
import { mapKeyFromQwerty, type LayoutName } from "./keyboardLayouts";
import type { KeyState } from "../srs/srs";

const MIN_DRILL_COUNT = 10;

export interface GenerateOptions {
  lesson: CompiledLesson;
  lang: LanguageCode;
  srs?: Map<string, KeyState>;
  now?: number;
  layout?: LayoutName;
}

function keyWeight(
  k: string,
  srs: Map<string, KeyState> | undefined,
  now: number,
): number {
  const st = srs?.get(k);
  if (!st) return 2;
  const due = st.nextReviewAt === null || st.nextReviewAt <= now;
  const weakBoost = st.box === 0 ? 2 : st.box === 1 ? 1 : 0;
  const errBoost = st.errorCount > 0 ? Math.min(2, st.errorCount) : 0;
  return 1 + (due ? 2 : 0) + weakBoost + errBoost;
}

function pickWeightedKey(
  keys: string[],
  srs: Map<string, KeyState> | undefined,
  now: number,
): string {
  if (keys.length <= 1) return keys[0] ?? "";
  let total = 0;
  const weights = keys.map((k) => {
    const w = keyWeight(k, srs, now);
    total += w;
    return w;
  });
  let r = Math.random() * total;
  for (let i = 0; i < keys.length; i++) {
    r -= weights[i];
    if (r <= 0) return keys[i];
  }
  return keys[keys.length - 1];
}

export function generateWords(opts: GenerateOptions): string[] {
  const { lesson, lang, srs, now = Date.now() } = opts;
  const activeLayout: LayoutName =
    opts.layout ?? (lang === "ru" ? "jcuken" : "qwerty");

  if (lesson.mode === "sentence") {
    const s = DICTIONARIES[lang].sentences;
    return s[Math.floor(Math.random() * s.length)].split(" ").filter(Boolean);
  }

  const mapKey = (k: string) =>
    activeLayout === "qwerty" ? k : mapKeyFromQwerty(k, activeLayout);

  const focusKeys = Array.from(
    new Set(lesson.focus.filter((k) => k.trim().length > 0).map(mapKey)),
  );
  const learnedKeys = Array.from(
    new Set(lesson.keys.filter((k) => k.trim().length > 0).map(mapKey)),
  );
  const allowed = new Set(lesson.mode === "drill" ? focusKeys : learnedKeys);

  if (lesson.mode === "drill") {
    const target = lesson.count > 0 ? lesson.count : MIN_DRILL_COUNT;
    const focusFingers = new Set(
      focusKeys.map((k) => getFingerForKey(k, activeLayout)).filter(Boolean),
    );

    // Pair single-finger reach stages (e.g. tgb, yhn) with learned companion fingers on the same hand.
    const companionByFinger = new Map<string, string[]>();
    if (focusFingers.size === 1) {
      for (const k of learnedKeys) {
        const finger = getFingerForKey(k, activeLayout);
        if (!finger || focusFingers.has(finger)) continue;
        const bucket = companionByFinger.get(finger) ?? [];
        bucket.push(k);
        companionByFinger.set(finger, bucket);
      }
    }
    const companionFingers = Array.from(companionByFinger.keys());

    const out = new Set<string>();
    const allGenerated: string[] = [];
    let attempts = 0;
    while (out.size < target && attempts < 1000) {
      attempts++;
      let chars: string[];
      if (focusFingers.size === 1 && companionFingers.length > 0) {
        const fA = companionFingers[out.size % companionFingers.length];
        const fB = companionFingers[(out.size + 1) % companionFingers.length];
        const poolA = companionByFinger.get(fA)!;
        const poolB = companionByFinger.get(fB)!;
        chars = [
          pickWeightedKey(focusKeys, srs, now),
          pickWeightedKey(poolA, srs, now),
          pickWeightedKey(focusKeys, srs, now),
          pickWeightedKey(poolB, srs, now),
        ];
        if (Math.random() < 0.5) [chars[0], chars[1]] = [chars[1], chars[0]];
        if (Math.random() < 0.5) [chars[2], chars[3]] = [chars[3], chars[2]];
      } else {
        const keys = Array.from(allowed);
        chars = Array.from(
          { length: 4 },
          () => pickWeightedKey(keys, srs, now),
        );
        if (focusFingers.size >= 2) {
          const usedFingers = new Set(
            chars.map((k) => getFingerForKey(k, activeLayout)).filter(Boolean),
          );
          if (usedFingers.size < 2) continue;
        }
      }
      const drill = chars.join("");
      if (!out.has(drill)) {
        out.add(drill);
        allGenerated.push(drill);
      }
    }
    // If unique combinations are fewer than target (e.g. 2 keys on 2 fingers), pad from generated drills.
    while (allGenerated.length > 0 && allGenerated.length < target) {
      allGenerated.push(
        allGenerated[allGenerated.length % out.size],
      );
    }
    return allGenerated;
  }

  const dict = DICTIONARIES[lang].words;
  const pool = Array.from(
    new Set(dict.filter((w) => [...w].every((c) => allowed.has(c)))),
  );
  const usable = pool.length > 0 ? pool : Array.from(new Set(dict));

  const out: string[] = [];
  const available = [...usable];
  for (let i = 0; i < lesson.count && available.length > 0; i++) {
    if (srs && srs.size > 0) {
      let totalWeight = 0;
      const weights = available.map((w) => {
        let wScore = 1;
        for (const ch of new Set(w)) {
          wScore += keyWeight(ch, srs, now) - 1;
        }
        totalWeight += wScore;
        return wScore;
      });
      let r = Math.random() * totalWeight;
      let picked = available.length - 1;
      for (let j = 0; j < available.length; j++) {
        r -= weights[j];
        if (r <= 0) {
          picked = j;
          break;
        }
      }
      out.push(available[picked]);
      available.splice(picked, 1);
    } else {
      const idx = Math.floor(Math.random() * available.length);
      out.push(available[idx]);
      available.splice(idx, 1);
    }
  }
  return out;
}

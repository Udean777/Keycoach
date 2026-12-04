import { supabase } from "./supabase";
import type { KeyState } from "../srs/srs";

export interface LessonProgress {
  lessonId: string;
  stars: number; // 1-3, 0 = not done
  bestWpm: number;
  bestAccuracy: number;
  completedAt: number | null;
}

export interface SrsLangState {
  lang: string;
  keys: KeyState[];
}

const PROGRESS_STORAGE_KEY = "keycoach_progress_v1";
const SRS_STORAGE_PREFIX = "keycoach_srs_v1_";
const REMOTE_TIMEOUT_MS = 2500;

// In-memory mirror for SSR / non-browser test environments
const memoryProgress: Record<string, LessonProgress> = {};
const memorySrs: Record<string, SrsLangState> = {};
const srsSyncTimers = new Map<string, ReturnType<typeof setTimeout>>();

function hasLocalStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function withTimeout<T>(promise: PromiseLike<T>, ms = REMOTE_TIMEOUT_MS): Promise<T | null> {
  return new Promise((resolve) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        resolve(null);
      }
    }, ms);
    Promise.resolve(promise).then(
      (value) => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve(value);
        }
      },
      () => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve(null);
        }
      },
    );
  });
}

function writeLocalProgressMap(map: Record<string, LessonProgress>): void {
  if (!hasLocalStorage()) return;
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(map));
  } catch (err) {
    console.warn("Failed writing progress to localStorage:", err);
  }
}

export function readLocalLessonProgress(): LessonProgress[] {
  if (hasLocalStorage()) {
    try {
      const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, LessonProgress>;
        for (const [id, item] of Object.entries(parsed)) {
          memoryProgress[id] = item;
        }
      }
    } catch (err) {
      console.warn("Failed reading progress from localStorage:", err);
    }
  }
  return Object.values(memoryProgress);
}

function writeLocalSrs(state: SrsLangState): void {
  if (!hasLocalStorage()) return;
  try {
    window.localStorage.setItem(
      `${SRS_STORAGE_PREFIX}${state.lang}`,
      JSON.stringify(state),
    );
  } catch (err) {
    console.warn("Failed writing SRS to localStorage:", err);
  }
}

export function readLocalSrs(lang: string): SrsLangState | undefined {
  if (hasLocalStorage()) {
    try {
      const raw = window.localStorage.getItem(`${SRS_STORAGE_PREFIX}${lang}`);
      if (raw) {
        const parsed = JSON.parse(raw) as SrsLangState;
        memorySrs[lang] = parsed;
        return parsed;
      }
    } catch (err) {
      console.warn("Failed reading SRS from localStorage:", err);
    }
  }
  return memorySrs[lang];
}

export async function putLessonProgress(p: LessonProgress): Promise<void> {
  memoryProgress[p.lessonId] = p;
  writeLocalProgressMap(memoryProgress);
  if (supabase) {
    void withTimeout(
      supabase.from("lesson_progress").upsert({
        lesson_id: p.lessonId,
        stars: p.stars,
        best_wpm: p.bestWpm,
        best_accuracy: p.bestAccuracy,
        completed_at: p.completedAt,
      }),
    );
  }
}

export async function clearAllProgress(): Promise<void> {
  for (const k in memoryProgress) delete memoryProgress[k];
  if (hasLocalStorage()) {
    try {
      window.localStorage.removeItem(PROGRESS_STORAGE_KEY);
    } catch (err) {
      console.warn("Failed clearing progress from localStorage:", err);
    }
  }
  if (supabase) {
    await withTimeout(
      supabase.from("lesson_progress").delete().neq("lesson_id", ""),
    );
  }
}

export async function getAllLessonProgress(): Promise<LessonProgress[]> {
  if (supabase) {
    const res = await withTimeout(
      supabase.from("lesson_progress").select("*"),
    );
    if (res && !res.error && res.data) {
      const list = res.data.map((d) => ({
        lessonId: d.lesson_id,
        stars: d.stars,
        bestWpm: d.best_wpm,
        bestAccuracy: d.best_accuracy,
        completedAt: d.completed_at,
      }));
      for (const item of list) {
        const local = memoryProgress[item.lessonId];
        memoryProgress[item.lessonId] = local
          ? {
              lessonId: item.lessonId,
              stars: Math.max(local.stars, item.stars),
              bestWpm: Math.max(local.bestWpm, item.bestWpm),
              bestAccuracy: Math.max(local.bestAccuracy, item.bestAccuracy),
              completedAt: Math.max(local.completedAt ?? 0, item.completedAt ?? 0) || null,
            }
          : item;
      }
      writeLocalProgressMap(memoryProgress);
      return Object.values(memoryProgress);
    }
  }
  return readLocalLessonProgress();
}

export async function getSrs(lang: string): Promise<SrsLangState | undefined> {
  if (supabase) {
    const res = await withTimeout(
      supabase.from("srs_state").select("*").eq("lang", lang).maybeSingle(),
    );
    if (res && !res.error && res.data) {
      const remote: SrsLangState = {
        lang: res.data.lang,
        keys: res.data.keys ?? [],
      };
      memorySrs[lang] = remote;
      writeLocalSrs(remote);
      return remote;
    }
  }
  return readLocalSrs(lang);
}

export async function putSrs(s: SrsLangState): Promise<void> {
  memorySrs[s.lang] = s;
  writeLocalSrs(s);
  if (supabase) {
    const prevTimer = srsSyncTimers.get(s.lang);
    if (prevTimer) clearTimeout(prevTimer);
    const timer = setTimeout(() => {
      srsSyncTimers.delete(s.lang);
      const latest = memorySrs[s.lang];
      if (!latest || !supabase) return;
      void withTimeout(
        supabase.from("srs_state").upsert({
          lang: latest.lang,
          keys: latest.keys,
        }),
      );
    }, 1500);
    srsSyncTimers.set(s.lang, timer);
  }
}

export async function clearAllSrs(): Promise<void> {
  for (const timer of srsSyncTimers.values()) clearTimeout(timer);
  srsSyncTimers.clear();
  for (const k in memorySrs) delete memorySrs[k];
  if (hasLocalStorage()) {
    try {
      for (let i = window.localStorage.length - 1; i >= 0; i--) {
        const key = window.localStorage.key(i);
        if (key?.startsWith(SRS_STORAGE_PREFIX)) {
          window.localStorage.removeItem(key);
        }
      }
    } catch (err) {
      console.warn("Failed clearing SRS from localStorage:", err);
    }
  }
  if (supabase) {
    await withTimeout(supabase.from("srs_state").delete().neq("lang", ""));
  }
}

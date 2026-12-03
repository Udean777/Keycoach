import {
  readLocalLessonProgress,
  getAllLessonProgress,
  putLessonProgress,
  clearAllProgress,
  type LessonProgress,
} from "$lib/db/db";

// Hydrates synchronously from localStorage, then merges optional Supabase progress in the background.

function toMap(list: LessonProgress[]): Record<string, LessonProgress> {
  const map: Record<string, LessonProgress> = {};
  for (const p of list) map[p.lessonId] = p;
  return map;
}

export function createProgressStore() {
  const initialLocal = typeof window !== "undefined" ? readLocalLessonProgress() : [];
  let lessons = $state<Record<string, LessonProgress>>(toMap(initialLocal));
  let loaded = $state(typeof window !== "undefined");
  let remoteSynced = false;

  async function load() {
    if (!loaded) {
      lessons = toMap(readLocalLessonProgress());
      loaded = true;
    }
    if (remoteSynced) return;
    remoteSynced = true;

    // Non-blocking background sync so slow/sleeping Supabase never stalls UI
    void getAllLessonProgress()
      .then((remoteList) => {
        if (remoteList.length === 0) return;
        const merged = { ...lessons };
        for (const item of remoteList) {
          const cur = merged[item.lessonId];
          merged[item.lessonId] = cur
            ? {
                lessonId: item.lessonId,
                stars: Math.max(cur.stars, item.stars),
                bestWpm: Math.max(cur.bestWpm, item.bestWpm),
                bestAccuracy: Math.max(cur.bestAccuracy, item.bestAccuracy),
                completedAt:
                  Math.max(cur.completedAt ?? 0, item.completedAt ?? 0) || null,
              }
            : item;
        }
        lessons = merged;
      })
      .catch((err) => {
        console.warn("Background progress sync skipped:", err);
      });
  }

  async function save(lessonId: string, progress: LessonProgress) {
    lessons[lessonId] = progress;
    lessons = { ...lessons };
    try {
      await putLessonProgress(progress);
    } catch (err) {
      console.warn("Failed persisting lesson progress:", err);
    }
  }

  function get(lessonId: string): LessonProgress | undefined {
    return lessons[lessonId];
  }

  function isUnlocked(lessonId: string, order: string[]): boolean {
    const idx = order.indexOf(lessonId);
    if (idx <= 0) return true;
    return order.slice(0, idx).every((id) => (lessons[id]?.stars ?? 0) >= 1);
  }

  return {
    get lessons() {
      return lessons;
    },
    get loaded() {
      return loaded;
    },
    load,
    save,
    get,
    isUnlocked,
    async reset() {
      lessons = {};
      remoteSynced = false;
      try {
        await clearAllProgress();
      } catch (err) {
        console.warn("Failed clearing progress:", err);
      }
    },
  };
}

export const progress = createProgressStore();

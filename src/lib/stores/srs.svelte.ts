import type { Language } from "$lib/i18n/i18n.svelte";
import { readLocalSrs, getSrs, putSrs, clearAllSrs } from "../db/db";
import { applyOutcome, mergeKeyStates, newKeyState, type KeyState } from "../srs/srs";

// Hydrates synchronously from localStorage, then merges optional Supabase SRS state in the background.

function createSrsStore() {
  let state = $state<{ lang: Language; keys: Map<string, KeyState> }>({
    lang: "en",
    keys: new Map(),
  });
  const syncedLangs = new Set<Language>();
  const promotedInSession = new Set<string>();

  function beginSession() {
    promotedInSession.clear();
  }

  function ensure(keys: string[]) {
    let changed = false;
    const next = new Map(state.keys);
    for (const k of keys) {
      if (!next.has(k)) {
        next.set(k, newKeyState(k));
        changed = true;
      }
    }
    if (changed) {
      state = { ...state, keys: next };
      void persist();
    }
  }

  function record(target: string | null | undefined, correct: boolean, now = Date.now()) {
    if (!target) return;
    const s = state.keys.get(target) ?? newKeyState(target);
    const canPromote = !promotedInSession.has(target);
    const next = applyOutcome(s, correct, now, canPromote);
    if (correct && next.box > s.box) {
      promotedInSession.add(target);
    }
    const update = new Map(state.keys);
    update.set(target, next);
    state = { ...state, keys: update };
    void persist();
  }

  async function load(l: Language) {
    if (state.lang !== l || state.keys.size === 0) {
      const local = readLocalSrs(l);
      state = {
        lang: l,
        keys:
          local && local.keys?.length
            ? new Map(local.keys.map((k) => [k.key, k]))
            : new Map(),
      };
    }

    if (syncedLangs.has(l)) return;
    syncedLangs.add(l);

    void getSrs(l)
      .then((remote) => {
        if (!remote?.keys?.length || state.lang !== l) return;
        const remoteMap = new Map(remote.keys.map((k) => [k.key, k]));
        state = { lang: l, keys: mergeKeyStates(state.keys, remoteMap) };
      })
      .catch((err) => {
        console.warn("Background SRS sync skipped:", err);
      });
  }

  async function persist() {
    await putSrs({ lang: state.lang, keys: [...state.keys.values()] });
  }

  async function reset() {
    state = { lang: state.lang, keys: new Map() };
    syncedLangs.clear();
    promotedInSession.clear();
    try {
      await clearAllSrs();
    } catch (err) {
      console.warn("Failed clearing SRS:", err);
      throw err;
    }
  }

  return {
    get states() {
      return state.keys;
    },
    get lang() {
      return state.lang;
    },
    beginSession,
    ensure,
    record,
    load,
    reset,
  };
}

export const srs = createSrsStore();

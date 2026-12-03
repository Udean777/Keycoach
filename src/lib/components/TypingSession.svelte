<script lang="ts">
  import { onMount, onDestroy, untrack } from "svelte";
  import {
    applyPress,
    initialState,
    computeStats,
    errorCounts,
    type TypingState,
  } from "$lib/engine/typing";
  import { playTick, playError } from "$lib/engine/sound";
  import { srs } from "$lib/stores/srs.svelte.ts";
  import {
    Check,
    ArrowsClockwise,
    SpeakerHigh,
    SpeakerSlash,
    Hand,
  } from "phosphor-svelte";
  import Words from "./Words.svelte";
  import Keyboard from "./Keyboard.svelte";
  import HandGuide from "./HandGuide.svelte";
  import type { LayoutName } from "$lib/core/keyboardLayouts";

  interface Props {
    words: string[];
    focusKeys?: string[];
    learnedKeys?: string[];
    boxed?: boolean;
    timeLimit?: number;
    showHandGuide?: boolean;
    onComplete?: (result: {
      state: TypingState;
      errorsByKey: Record<string, number>;
    }) => void;
  }
  let {
    words,
    focusKeys = [],
    learnedKeys = [],
    boxed = false,
    timeLimit,
    showHandGuide = true,
    onComplete,
  }: Props = $props();

  let keyboardLayout = $state<LayoutName>("qwerty");
  let handGuideVisible = $state(untrack(() => showHandGuide));
  let muted = $state(false);
  let focusDimmed = $state(false);
  let cleanStreak = $state(0);

  let session = $state.raw<{ state: TypingState; reported: boolean }>(
    untrack(() => ({ state: initialState(words), reported: false })),
  );

  $effect(() => {
    const nextWords = words;
    if (untrack(() => session.state.words) !== nextWords) {
      clearTimeout(comboTimer);
      comboFlash = false;
      stopTimer();
      timeLeft = timeLimit ?? 0;
      cleanStreak = 0;
      focusDimmed = false;
      session = { state: initialState(nextWords), reported: false };
    }
  });

  let live = $derived(computeStats(session.state));

  let target = $derived.by(() => {
    const s = session.state;
    if (s.finished) return null;
    const word = s.words[s.currentWordIndex] ?? "";
    const typed = s.typedWords[s.currentWordIndex] ?? "";
    for (let i = 0; i < typed.length; i++)
      if (typed[i] !== word[i]) return word[i];
    return word[typed.length] ?? (boxed ? null : " ");
  });

  let comboFlash = $state(false);
  let comboTimer: ReturnType<typeof setTimeout> | undefined;
  let errorTick = $state(0);
  let pressed = $state(new Set<string>());

  let timeLeft = $state(untrack(() => timeLimit ?? 0));
  let timerInterval: ReturnType<typeof setInterval> | undefined;

  const progressPct = $derived(
    timeLimit
      ? Math.min(100, Math.max(0, ((timeLimit - timeLeft) / timeLimit) * 100))
      : Math.min(100, Math.max(0, live.progress * 100)),
  );
  const highAccuracy = $derived(session.state.log.length >= 5 && live.accuracy >= 95);
  const streakHot = $derived(cleanStreak >= 25);

  function startTimer() {
    if (!timeLimit || timerInterval) return;
    timeLeft = timeLimit;
    timerInterval = setInterval(() => {
      timeLeft--;
      if (timeLeft <= 0) {
        clearInterval(timerInterval);
        timerInterval = undefined;
        focusDimmed = false;
        const finalState = { ...session.state, finished: true };
        session = { state: finalState, reported: true };
        onComplete?.({
          state: finalState,
          errorsByKey: errorCounts(finalState),
        });
      }
    }, 1000);
  }

  function stopTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = undefined;
    }
  }

  function restartSession() {
    clearTimeout(comboTimer);
    comboFlash = false;
    stopTimer();
    timeLeft = timeLimit ?? 0;
    cleanStreak = 0;
    focusDimmed = false;
    session = { state: initialState(words), reported: false };
  }

  function toggleMute(event: MouseEvent) {
    muted = !muted;
    if (typeof window !== "undefined") {
      if (muted) {
        const current = localStorage.getItem("soundTheme") || "mechanical";
        if (current !== "silent") localStorage.setItem("soundThemePrev", current);
        localStorage.setItem("soundTheme", "silent");
      } else {
        const prev = localStorage.getItem("soundThemePrev") || "mechanical";
        localStorage.setItem("soundTheme", prev);
      }
    }
    if (event.detail > 0) (event.currentTarget as HTMLButtonElement).blur();
  }

  function norm(key: string): string {
    return key === " " ? " " : key.toLowerCase();
  }

  function onKeyUp(e: KeyboardEvent) {
    const p = new Set(pressed);
    if (p.delete(norm(e.key))) pressed = p;
  }

  function comboGood(s: TypingState): boolean {
    if (s.finished) return false;
    const word = s.words[s.currentWordIndex] ?? "";
    const typed = s.typedWords[s.currentWordIndex] ?? "";
    return typed.length >= word.length && typed === word;
  }

  function advanceFrom(state: TypingState) {
    const next = applyPress(state, " ", Date.now());
    session = { ...session, state: next };
    if (next.finished && !session.reported) {
      focusDimmed = false;
      session = { ...session, reported: true };
      onComplete?.({ state: next, errorsByKey: errorCounts(next) });
    }
  }

  function handleKey(e: KeyboardEvent) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const key = e.key;
    if (key === "Escape") {
      focusDimmed = false;
      return;
    }
    if (key === "Tab") {
      e.preventDefault();
      restartSession();
      return;
    }
    if (boxed && (key.length !== 1 || key === " ")) return;
    if (!(key.length === 1 || key === "Backspace" || key === " ")) return;
    if (key === " ") e.preventDefault();

    if (timeLimit && session.state.log.length === 0) {
      startTimer();
    }

    const normalized = key === "Backspace" ? "Backspace" : key;
    let prev = session.state;
    clearTimeout(comboTimer);
    comboFlash = false;
    if (boxed && comboGood(prev)) prev = applyPress(prev, " ", Date.now());
    const next = applyPress(prev, normalized, Date.now());
    session = { ...session, state: next };

    if (next.log.length >= 3 && !next.finished) {
      focusDimmed = true;
    }

    if (next.log.length > prev.log.length) {
      const press = next.log[next.log.length - 1];
      srs.record(press.target, press.correct);
      if (!press.correct) {
        errorTick++;
        cleanStreak = 0;
        if (!muted) playError();
      } else {
        cleanStreak++;
        if (key !== "Backspace" && !muted) playTick();
      }
    }
    if (next.finished && !session.reported) {
      focusDimmed = false;
      session = { ...session, reported: true };
      onComplete?.({ state: next, errorsByKey: errorCounts(next) });
      return;
    }
    if (boxed && comboGood(next)) {
      comboFlash = true;
      comboTimer = setTimeout(() => {
        comboFlash = false;
        advanceFrom(session.state);
      }, 360);
    }
  }

  function onKeyDownTrack(e: KeyboardEvent) {
    if (
      e.target instanceof Element &&
      e.target.closest(
        "button, input, textarea, select, [contenteditable='true'], [role='combobox'], [role='option']",
      )
    )
      return;
    const p = new Set(pressed);
    p.add(norm(e.key));
    pressed = p;
    handleKey(e);
  }

  function handlePointerMove() {
    if (focusDimmed) focusDimmed = false;
  }

  onMount(() => {
    muted = (localStorage.getItem("soundTheme") || "mechanical") === "silent";
    window.addEventListener("keydown", onKeyDownTrack);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
  });
  onDestroy(() => {
    window.removeEventListener("keydown", onKeyDownTrack);
    window.removeEventListener("keyup", onKeyUp);
    window.removeEventListener("pointermove", handlePointerMove);
    stopTimer();
  });
</script>

<div class="flex flex-col gap-5">
  <div
    class="flex flex-wrap items-center justify-between gap-3 transition-opacity duration-200 {focusDimmed
      ? 'opacity-45'
      : 'opacity-100'}"
  >
    <div class="flex flex-wrap items-center gap-4 font-mono text-xs sm:gap-5 sm:text-sm">
      <span class="text-[var(--ink-muted)]">
        WPM <b class="ml-1 font-semibold text-[var(--ink)] tabular-nums">{live.wpm}</b>
      </span>
      <span class="text-[var(--ink-muted)]">
        ACC <b class="ml-1 font-semibold tabular-nums {highAccuracy ? 'text-[var(--core-mastery)]' : 'text-[var(--ink)]'}">{live.accuracy}%</b>
      </span>
      {#if boxed}
        <span class="text-[var(--ink-muted)]">
          Drill <b class="ml-1 font-semibold text-[var(--ink)] tabular-nums">{session.state.currentWordIndex + 1}/{words.length}</b>
        </span>
      {/if}
      {#if timeLimit}
        <span class="text-[var(--ink-muted)]">
          Time <b class="ml-1 font-semibold text-[var(--signal-text)] tabular-nums">{timeLeft}s</b>
        </span>
      {/if}
      {#if streakHot}
        <span class="rounded-[var(--radius-badge)] border border-[var(--signal-stem)]/40 bg-[var(--signal-soft)] px-2 py-0.5 text-xs font-semibold text-[var(--signal-text)] tabular-nums">
          {cleanStreak} streak
        </span>
      {/if}
    </div>

    <div class="flex items-center gap-1.5">
      <button
        type="button"
        onclick={(e) => {
          handGuideVisible = !handGuideVisible;
          if (e.detail > 0) e.currentTarget.blur();
        }}
        aria-pressed={handGuideVisible}
        aria-label="Toggle finger hand guide"
        class="grid size-9 place-items-center rounded-[var(--radius-key)] border transition-colors {handGuideVisible
          ? 'border-[var(--border-control)] bg-[var(--surface-elevated)] text-[var(--ink)]'
          : 'border-[var(--border-subtle)] bg-[var(--surface)] text-[var(--ink-muted)]'}"
      >
        <Hand weight="bold" aria-hidden="true" class="size-4" />
      </button>

      <button
        type="button"
        onclick={toggleMute}
        aria-pressed={muted}
        aria-label={muted ? "Unmute typing sound" : "Mute typing sound"}
        class="grid size-9 place-items-center rounded-[var(--radius-key)] border transition-colors {muted
          ? 'border-[var(--border-subtle)] bg-[var(--surface)] text-[var(--ink-muted)]'
          : 'border-[var(--border-control)] bg-[var(--surface-elevated)] text-[var(--ink)]'}"
      >
        {#if muted}
          <SpeakerSlash weight="bold" aria-hidden="true" class="size-4" />
        {:else}
          <SpeakerHigh weight="bold" aria-hidden="true" class="size-4" />
        {/if}
      </button>

      <button
        type="button"
        onclick={(e) => {
          restartSession();
          if (e.detail > 0) e.currentTarget.blur();
        }}
        aria-label="Restart drill (Tab)"
        title="Restart (Tab)"
        class="grid size-9 place-items-center rounded-[var(--radius-key)] border border-[var(--border-control)] bg-[var(--surface-elevated)] text-[var(--ink)] transition-colors hover:bg-[var(--surface)]"
      >
        <ArrowsClockwise weight="bold" aria-hidden="true" class="size-4" />
      </button>
    </div>
  </div>

  <div class="overflow-hidden rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--surface-elevated)]">
    <div
      class="h-1 w-full bg-[var(--surface)]"
      role="progressbar"
      aria-label="Session progress"
      aria-valuenow={Math.round(progressPct)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        class="relative h-full transition-[width,background-color] duration-200 ease-[var(--ease-settle)] {highAccuracy
          ? 'bg-[var(--core-mastery)]'
          : 'bg-[var(--ink)]'}"
        style="width: {progressPct}%"
      >
        {#if streakHot}
          <span class="absolute right-0 top-0 h-full w-3 bg-[var(--signal)]" aria-hidden="true"></span>
        {/if}
      </div>
    </div>

    <div class="relative px-5 py-8 sm:px-8 sm:py-11">
      <Words
        words={session.state.words}
        typedWords={session.state.typedWords}
        currentWordIndex={session.state.currentWordIndex}
        {boxed}
        {errorTick}
      />
      {#if boxed && comboFlash}
        <div class="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div class="animate-combo-pop rounded-[var(--radius-key)] border border-[var(--core-mastery)] bg-[var(--core-mastery-soft)] px-4 py-2 text-[var(--core-mastery)]">
            <Check weight="bold" aria-hidden="true" class="size-6" />
          </div>
        </div>
      {/if}
    </div>
  </div>

  <p class="text-center font-mono text-xs text-[var(--ink-muted)] sm:hidden">
    10-finger drills work best with a physical keyboard. Tap any key below to preview finger placement.
  </p>

  {#if handGuideVisible}
    <HandGuide {target} layout={keyboardLayout} done={session.state.finished} />
  {/if}

  <Keyboard
    {focusKeys}
    {learnedKeys}
    {target}
    {pressed}
    step={session.state.log.length}
    bind:layout={keyboardLayout}
  />
</div>

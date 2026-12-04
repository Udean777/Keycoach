<script lang="ts">
  import { flushSync, onMount, tick, untrack, type Snippet } from "svelte";
  import {
    applyPress,
    initialState,
    computeStats,
    errorCounts,
    type TypingState,
  } from "$lib/engine/typing";
  import { committedKeys, isTypingInput } from "$lib/engine/typing-input";
  import { keyboardMode } from "$lib/stores/keyboard-mode.svelte";
  import { t } from "$lib/i18n/i18n.svelte";
  import { playTick, playError } from "$lib/engine/sound";
  import { srs } from "$lib/stores/srs.svelte.ts";
  import {
    Check,
    ArrowsClockwise,
    CornersOut,
    CornersIn,
    Keyboard as KeyboardIcon,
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
    allowFocusMode?: boolean;
    freestyle?: boolean;
    focusTitle?: string;
    focusGoal?: { wpm: number; accuracy: number };
    completion?: Snippet<[exitFullscreen: (() => Promise<void>) | undefined]>;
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
    allowFocusMode = false,
    freestyle = false,
    focusTitle,
    focusGoal,
    completion,
    onComplete,
  }: Props = $props();

  let keyboardLayout = $state<LayoutName>("qwerty");
  let handGuideVisible = $state(untrack(() => showHandGuide));
  let muted = $state(false);
  const screenKeyboard = $derived(keyboardMode.current === "screen");
  const keyFeedback = $derived(freestyle && !screenKeyboard);
  const typingRules = $derived({ requireCorrectWord: freestyle });
  const inputId = $props.id();
  let focusActive = $state(false);
  let focusButton = $state<HTMLButtonElement>();
  let exitButton = $state<HTMLButtonElement>();
  let startButton = $state<HTMLButtonElement>();
  let shortViewport = $state(false);
  let stage: HTMLDivElement;
  let input = $state<HTMLTextAreaElement>();
  let editing = $state(false);
  let keyboardWasVisible = false;
  let viewportBeforeInput: { width: number; height: number } | undefined;
  let composing = false;
  let composingText = $state("");
  let pendingComposition: string | undefined;
  let compositionCommit: ReturnType<typeof setTimeout> | undefined;
  let ownsFullscreen = false;
  let fullscreenRequest: Promise<void> | undefined;
  let focusExit: Promise<void> | undefined;
  let restoreBackground: (() => void) | undefined;
  const inputBuffer = " ";
  const buttonStyle = "inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-[var(--radius-key)] border border-[var(--border-control)] bg-[var(--surface-elevated)] px-3 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--surface)]";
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
      resetInput();
      untrack(resetKeyFeedback);
      session = { state: initialState(nextWords), reported: false };
      if (untrack(() => focusActive) && nextWords.length) {
        void tick().then(() => {
          if (focusActive && !screenKeyboard) stage?.focus({ preventScroll: true });
        });
      }
    }
  });

  $effect(() => {
    if (!keyFeedback) clearKeyFeedback();
  });

  let live = $derived(computeStats(session.state));
  const visibleTyping = $derived.by(() => {
    let state = session.state;
    for (const key of committedKeys(composingText)) {
      state = applyPress(state, key, state.startedAt ?? 0, typingRules);
    }
    return state;
  });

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
  let activeKey = $state.raw<{ key: string; code: string; startedAt: number } | null>(null);
  let feedbackStep = $state(0);
  let releaseFeedback: ReturnType<typeof setTimeout> | undefined;
  const minFeedbackMs = 120;

  let timeLeft = $state(untrack(() => timeLimit ?? 0));
  let timerInterval: ReturnType<typeof setInterval> | undefined;
  let deadline = 0;

  const progressPct = $derived(
    timeLimit
      ? Math.min(100, Math.max(0, ((timeLimit - timeLeft) / timeLimit) * 100))
      : Math.min(100, Math.max(0, live.progress * 100)),
  );
  const highAccuracy = $derived(session.state.log.length >= 5 && live.accuracy >= 95);
  const streakHot = $derived(cleanStreak >= 25);

  function updateTimer() {
    if (!deadline) return;
    timeLeft = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    if (timeLeft === 0) {
      const state = session.state;
      reportCompletion({
        ...state,
        elapsed: deadline - (state.startedAt ?? deadline),
        finished: true,
      });
    }
  }

  function startTimer(now: number) {
    if (!timeLimit || deadline) return;
    deadline = now + timeLimit * 1000;
    timeLeft = timeLimit;
    timerInterval = setInterval(updateTimer, 200);
  }

  function stopTimer() {
    clearInterval(timerInterval);
    timerInterval = undefined;
    deadline = 0;
  }

  function reportCompletion(state: TypingState) {
    if (session.reported) return;
    stopTimer();
    clearTimeout(comboTimer);
    resetInput();
    clearKeyFeedback();
    input?.blur();
    session = { state, reported: true };
    const result = { state, errorsByKey: errorCounts(state) };
    const fullscreenTransition = focusExit ?? (focusActive ? fullscreenRequest : undefined);
    if (fullscreenTransition) void fullscreenTransition.then(() => onComplete?.(result));
    else onComplete?.(result);
  }

  function restartSession() {
    clearTimeout(comboTimer);
    comboFlash = false;
    stopTimer();
    timeLeft = timeLimit ?? 0;
    cleanStreak = 0;
    resetInput();
    resetKeyFeedback();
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

  function clearKeyFeedback() {
    clearTimeout(releaseFeedback);
    activeKey = null;
  }

  function resetKeyFeedback() {
    clearKeyFeedback();
    if (keyFeedback) feedbackStep++;
  }

  function trackPhysicalKey(event: KeyboardEvent) {
    const code = event.code || norm(event.key);
    if (event.repeat && activeKey?.code === code) return;
    clearTimeout(releaseFeedback);
    activeKey = { key: event.key, code, startedAt: performance.now() };
    feedbackStep++;
  }

  function onKeyUp(e: KeyboardEvent) {
    const p = new Set(pressed);
    if (p.delete(norm(e.key))) pressed = p;

    if (!activeKey || activeKey.code !== (e.code || norm(e.key))) return;
    const remaining = minFeedbackMs - (performance.now() - activeKey.startedAt);
    if (remaining > 0) releaseFeedback = setTimeout(clearKeyFeedback, remaining);
    else clearKeyFeedback();
  }

  function comboGood(s: TypingState): boolean {
    if (s.finished) return false;
    const word = s.words[s.currentWordIndex] ?? "";
    const typed = s.typedWords[s.currentWordIndex] ?? "";
    return typed.length >= word.length && typed === word;
  }

  function processKey(key: string) {
    updateTimer();
    if (!session.state.words.length || session.state.finished || (boxed && (key === " " || key === "Backspace"))) return;
    if (key !== "Backspace" && key.length !== 1) return;

    const now = Date.now();
    let previous = session.state;
    if (previous.log.length === 0 && (key === " " || key === "Backspace")) return;

    clearTimeout(comboTimer);
    comboFlash = false;
    if (boxed && comboGood(previous)) previous = applyPress(previous, " ", now);
    const next = applyPress(previous, key, now, typingRules);

    if (typingRules.requireCorrectWord && key === " " && next === previous) {
      errorTick++;
      if (!muted) playError();
      return;
    }

    if (next.log.length > previous.log.length) {
      const press = next.log[next.log.length - 1];
      startTimer(now);
      srs.record(press.target, press.correct);
      if (press.correct) {
        cleanStreak++;
        if (!muted) playTick();
      } else {
        errorTick++;
        cleanStreak = 0;
        if (!muted) playError();
      }
    }

    if (next.finished) {
      reportCompletion(next);
      return;
    }
    session = { ...session, state: next };
    if (boxed && comboGood(next)) {
      comboFlash = true;
      comboTimer = setTimeout(() => {
        comboFlash = false;
        const advanced = applyPress(session.state, " ", Date.now());
        if (advanced.finished) reportCompletion(advanced);
        else session = { ...session, state: advanced };
      }, 360);
    }
  }

  function clearInputBuffer() {
    if (!input) return;
    input.value = inputBuffer;
    input.setSelectionRange(inputBuffer.length, inputBuffer.length);
  }

  function resetInput() {
    clearTimeout(compositionCommit);
    compositionCommit = undefined;
    composing = false;
    composingText = "";
    pendingComposition = undefined;
    clearInputBuffer();
  }

  function revealInput() {
    if (editing) input?.parentElement?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }

  function startTyping() {
    const receiver = input;
    if (!receiver) return;
    // Enable and focus in the same gesture so mobile Safari can open the keyboard.
    flushSync(() => {
      editing = true;
    });
    receiver.focus({ preventScroll: true });
    if (document.activeElement !== receiver) editing = false;
  }

  function focusInput() {
    editing = true;
    clearInputBuffer();
    const viewport = window.visualViewport;
    if (viewport) viewportBeforeInput = { width: viewport.width, height: viewport.height };
    keyboardWasVisible = false;
    revealInput();
  }

  function blurInput() {
    editing = false;
    viewportBeforeInput = undefined;
    keyboardWasVisible = false;
  }

  function beforeInput(event: InputEvent) {
    if (!isTypingInput(event.inputType) && event.cancelable) event.preventDefault();
  }

  function commitComposition() {
    clearTimeout(compositionCommit);
    compositionCommit = undefined;
    const text = pendingComposition ?? "";
    pendingComposition = undefined;
    composingText = "";
    clearInputBuffer();
    for (const key of committedKeys(text)) processKey(key);
  }

  function onTextInput(event: Event) {
    if (!(event instanceof InputEvent) || !input) return;
    const inserted = event.data ?? input.value.slice(inputBuffer.length);
    if (composing || event.isComposing) {
      if (isTypingInput(event.inputType)) composingText = inserted;
      return;
    }
    if (pendingComposition !== undefined) {
      const repeatsComposition = event.inputType === "insertFromComposition"
        || (isTypingInput(event.inputType) && inserted === pendingComposition);
      commitComposition();
      if (repeatsComposition) return;
    }
    clearInputBuffer();
    if (event.inputType === "deleteContentBackward") processKey("Backspace");
    else if (isTypingInput(event.inputType)) {
      for (const key of committedKeys(inserted)) processKey(key);
    }
  }

  function endComposition(event: CompositionEvent) {
    composing = false;
    pendingComposition = event.data;
    // A trailing input event can report the same commit, or the space typed after it.
    compositionCommit = setTimeout(commitComposition, 0);
  }

  function keepTabInDialog(event: KeyboardEvent, dialog: HTMLElement) {
    const actions = Array.from(dialog.querySelectorAll<HTMLElement>("a[href], button:not(:disabled)"));
    const current = actions.findIndex((action) => action === document.activeElement);
    const last = actions.length - 1;
    if (current === -1 || (event.shiftKey ? current === 0 : current === last)) {
      event.preventDefault();
      actions[event.shiftKey ? last : 0]?.focus();
    }
  }

  function onKeyDownTrack(event: KeyboardEvent) {
    if (event.defaultPrevented) return;
    const { key } = event;
    const eventTarget = event.target instanceof Element ? event.target : null;
    const editingText = (eventTarget instanceof HTMLElement && eventTarget.isContentEditable)
      || Boolean(eventTarget?.closest("input, textarea"));
    if (key === "Backspace" && !editingText) {
      event.preventDefault();
    }
    if (completion) return;
    if (focusActive && event.key === "Escape" && !event.isComposing) {
      event.preventDefault();
      void exitFocus();
      return;
    }
    if (focusActive && event.key === "Tab") {
      if (keyFeedback) {
        keepTabInDialog(event, stage);
      } else {
        event.preventDefault();
        if (screenKeyboard && document.activeElement === exitButton) {
          (startButton ?? input)?.focus();
        } else {
          exitButton?.focus();
        }
      }
      return;
    }
    if (screenKeyboard || event.isComposing
      || event.ctrlKey || event.metaKey || event.altKey) return;
    if (key.length !== 1 && key !== "Backspace") return;
    const fromPreviewKey = keyFeedback && event.target instanceof HTMLButtonElement
      && event.target.hasAttribute("data-finger-key");
    const resumingFromFocus = (event.target === focusButton || fromPreviewKey) && key !== " ";
    if (!resumingFromFocus && (editingText || eventTarget?.closest(
      "a, button, select, [role='combobox'], [role='option']",
    ))) return;

    if (resumingFromFocus) stage.focus({ preventScroll: true });
    if (key === " ") event.preventDefault();
    if (keyFeedback) {
      if (session.state.words.length && !session.state.finished) trackPhysicalKey(event);
    } else {
      pressed = new Set([...pressed, norm(key)]);
    }
    processKey(key);
  }

  function isolateStage() {
    const siblings: HTMLElement[] = [];
    for (let branch: HTMLElement = stage; branch.parentElement && branch !== document.body; branch = branch.parentElement) {
      for (const sibling of branch.parentElement.children) {
        if (sibling !== branch && sibling instanceof HTMLElement && !sibling.inert) {
          sibling.inert = true;
          siblings.push(sibling);
        }
      }
    }
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      for (const sibling of siblings) sibling.inert = false;
      document.body.style.overflow = overflow;
    };
  }

  function updateViewport() {
    const viewport = window.visualViewport;
    shortViewport = (viewport?.height ?? window.innerHeight) < 260;
    if (focusActive && viewport) {
      stage.style.setProperty("--focus-height", `${viewport.height}px`);
      stage.style.setProperty("--focus-width", `${viewport.width}px`);
      stage.style.setProperty("--focus-top", `${viewport.offsetTop}px`);
      stage.style.setProperty("--focus-left", `${viewport.offsetLeft}px`);
    }
    if (screenKeyboard && editing && viewport && viewportBeforeInput) {
      if (Math.abs(viewportBeforeInput.width - viewport.width) < 8 && viewport.scale === 1) {
        const keyboardVisible = viewportBeforeInput.height - viewport.height > 100;
        if (keyboardWasVisible && !keyboardVisible) {
          input?.blur();
          return;
        }
        keyboardWasVisible = keyboardVisible;
      }
      revealInput();
    }
  }

  async function enterFocus() {
    if (focusExit || session.state.finished) return;
    focusActive = true;
    if (document.fullscreenEnabled && !document.fullscreenElement) {
      fullscreenRequest = stage.requestFullscreen().then(() => {
        if (focusActive && document.fullscreenElement === stage) {
          ownsFullscreen = true;
          updateViewport();
          if (!screenKeyboard && !session.state.finished) stage.focus({ preventScroll: true });
        }
      }).catch(() => {});
    }
    await tick();
    if (!focusActive) return;
    restoreBackground = isolateStage();
    updateViewport();
    if (screenKeyboard) exitButton?.focus({ preventScroll: true });
    else stage.focus({ preventScroll: true });
  }

  function exitFocus(restoreFocus = true): Promise<void> {
    if (focusExit) return focusExit;
    if (!focusActive) return Promise.resolve();
    focusExit = leaveFullscreen(restoreFocus).finally(() => {
      focusExit = undefined;
    });
    return focusExit;
  }

  async function leaveFullscreen(restoreFocus: boolean) {
    const fullscreenStage = stage;
    focusActive = false;
    ownsFullscreen = false;
    restoreBackground?.();
    restoreBackground = undefined;
    await fullscreenRequest;
    if (focusActive) return;
    if (document.fullscreenElement === fullscreenStage) await document.exitFullscreen().catch(() => {});
    if (restoreFocus) {
      await tick();
      await new Promise(requestAnimationFrame);
      if (!focusActive && !session.state.finished) focusButton?.focus({ preventScroll: true });
    }
  }

  function fullscreenChanged() {
    if (ownsFullscreen && document.fullscreenElement !== stage) void exitFocus();
  }

  onMount(() => {
    muted = (localStorage.getItem("soundTheme") || "mechanical") === "silent";
    updateViewport();
    window.addEventListener("keydown", onKeyDownTrack);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", clearKeyFeedback);
    document.addEventListener("fullscreenchange", fullscreenChanged);
    const viewport = window.visualViewport;
    viewport?.addEventListener("resize", updateViewport);
    viewport?.addEventListener("scroll", updateViewport);
    return () => {
      window.removeEventListener("keydown", onKeyDownTrack);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", clearKeyFeedback);
      clearTimeout(releaseFeedback);
      document.removeEventListener("fullscreenchange", fullscreenChanged);
      viewport?.removeEventListener("resize", updateViewport);
      viewport?.removeEventListener("scroll", updateViewport);
      clearTimeout(comboTimer);
      clearTimeout(compositionCommit);
      stopTimer();
      void exitFocus(false);
    };
  });
</script>

{#snippet sessionStats(inFocus: boolean)}
  <div class="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs sm:text-sm">
    {#if timeLimit && inFocus}
      <span class="text-[var(--ink-muted)]">
        {t().typing.timeLeft} <b class="ml-1 font-semibold text-[var(--signal-text)] tabular-nums">{timeLeft}s</b>
      </span>
    {:else if inFocus && words.length}
      <span class="text-[var(--ink-muted)]">
        {t().typing.progress}
        <b class="ml-1 font-semibold text-[var(--ink)] tabular-nums">{session.state.currentWordIndex + 1}/{words.length}</b>
      </span>
    {/if}
    <span class="text-[var(--ink-muted)]">
      {t().results.wpm} <b class="ml-1 font-semibold text-[var(--ink)] tabular-nums">{live.wpm}</b>
    </span>
    <span class="text-[var(--ink-muted)]">
      {inFocus ? t().results.accuracy : t().ui.accShort}
      <b class="ml-1 inline-flex items-center gap-0.5 font-semibold tabular-nums {highAccuracy ? 'text-[var(--core-mastery)]' : 'text-[var(--ink)]'}">
        {live.accuracy}%
        {#if highAccuracy}
          <Check weight="bold" aria-hidden="true" class="size-3.5" />
        {/if}
      </b>
    </span>
    {#if boxed && !inFocus}
      <span class="text-[var(--ink-muted)]">
        {t().ui.drillShort} <b class="ml-1 font-semibold text-[var(--ink)] tabular-nums">{session.state.currentWordIndex + 1}/{words.length}</b>
      </span>
    {/if}
    {#if timeLimit && !inFocus}
      <span class="text-[var(--ink-muted)]">
        {t().ui.timeShort} <b class="ml-1 font-semibold text-[var(--signal-text)] tabular-nums">{timeLeft}s</b>
      </span>
    {/if}
  </div>
{/snippet}

{#snippet sessionProgress(inFocus: boolean)}
  <div
    class="h-1 w-full {inFocus ? 'overflow-hidden rounded-full bg-[var(--border-control)]' : 'bg-[var(--surface)]'}"
    role="progressbar"
    aria-label={t().typing.progress}
    aria-valuenow={Math.round(progressPct)}
    aria-valuemin={0}
    aria-valuemax={100}
  >
    <div
      class="relative h-full motion-safe:transition-[width,background-color] motion-safe:duration-200 ease-[var(--ease-settle)] {highAccuracy && !inFocus
        ? 'bg-[var(--core-mastery)]'
        : 'bg-[var(--ink)]'}"
      style="width: {progressPct}%"
    >
      {#if streakHot && !inFocus}
        <span class="absolute right-0 top-0 h-full w-3 bg-[var(--signal)]" aria-hidden="true"></span>
      {/if}
    </div>
  </div>
{/snippet}

<div class="flex flex-col gap-5">
  {#if !focusActive && !completion}
    <div class="flex flex-wrap items-center justify-between gap-3">
      {@render sessionStats(false)}

      <div class="flex flex-wrap items-center gap-2">
        {#if allowFocusMode}
          <button type="button" bind:this={focusButton} class={buttonStyle} onclick={enterFocus}>
            <CornersOut aria-hidden="true" class="size-4" />
            {t().typing.focus}
          </button>
        {/if}
        {#if !screenKeyboard && !keyFeedback}
          <button
            type="button"
            onclick={(e) => {
              handGuideVisible = !handGuideVisible;
              if (e.detail > 0) e.currentTarget.blur();
            }}
            aria-pressed={handGuideVisible}
            aria-label={t().ui.toggleHandGuide}
            class="grid size-11 place-items-center rounded-[var(--radius-key)] border transition-colors {handGuideVisible
              ? 'border-[var(--border-control)] bg-[var(--surface-elevated)] text-[var(--ink)]'
              : 'border-[var(--border-control)] bg-[var(--surface)] text-[var(--ink-muted)]'}"
          >
            <Hand weight="bold" aria-hidden="true" class="size-4" />
          </button>
        {/if}

        <button
          type="button"
          onclick={toggleMute}
          aria-pressed={muted}
          aria-label={muted ? t().ui.unmuteSound : t().ui.muteSound}
          class="grid size-11 place-items-center rounded-[var(--radius-key)] border border-[var(--border-control)] transition-colors {muted
            ? 'bg-[var(--surface)] text-[var(--ink-muted)]'
            : 'bg-[var(--surface-elevated)] text-[var(--ink)]'}"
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
          class={buttonStyle}
        >
          <ArrowsClockwise weight="bold" aria-hidden="true" class="size-4" />
          {t().typing.restart}
        </button>
      </div>
    </div>
  {/if}

  <div
    bind:this={stage}
    class:focus-stage={focusActive}
    class:short-viewport={shortViewport}
    role={focusActive && !completion ? "dialog" : undefined}
    aria-modal={focusActive && !completion ? "true" : undefined}
    aria-label={focusActive && !completion ? t().typing.focus : undefined}
    tabindex="-1"
  >
    <div class="stage-viewport" class:hidden={completion && !focusActive} inert={Boolean(completion)}>
      {#if focusActive}
        <div class="focus-toolbar">
          <button bind:this={exitButton} type="button" class={buttonStyle} onclick={() => exitFocus()}>
            <CornersIn aria-hidden="true" class="size-4 shrink-0" />
            {t().typing.exitFocus}
          </button>
        </div>
      {/if}
      <div class="practice-content" class:physical-guide={focusActive && !screenKeyboard}>
        {#if focusActive && !screenKeyboard}
          <div class="grid gap-2">
            <div class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              {#if focusTitle}
                <h2 class="font-display text-base font-bold text-[var(--ink)]">{focusTitle}</h2>
              {/if}
              {#if focusGoal}
                <p class="font-mono text-xs text-[var(--ink-muted)]">
                  {t().typing.goal} <span class="font-semibold text-[var(--ink)]">{focusGoal.wpm} WPM · {focusGoal.accuracy}%</span>
                </p>
              {/if}
            </div>
            {@render sessionStats(true)}
            {@render sessionProgress(true)}
          </div>
        {/if}
        <div class:practice-card={!focusActive}>
          {#if !focusActive}
            {@render sessionProgress(false)}
          {/if}
          <div class="session-content relative {screenKeyboard || focusActive ? 'p-3 sm:p-5' : 'px-5 py-8 sm:px-8 sm:py-11'}">
            <Words
              words={visibleTyping.words}
              typedWords={visibleTyping.typedWords}
              currentWordIndex={visibleTyping.currentWordIndex}
              {boxed}
              {errorTick}
              showCaret={!keyFeedback}
              compact={screenKeyboard || focusActive}
              compactCount={shortViewport ? 2 : 8}
              promptId={screenKeyboard ? `${inputId}-prompt` : undefined}
            />
            {#if boxed && comboFlash && !focusActive}
              <div class="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div class="animate-combo-pop rounded-[var(--radius-key)] border border-[var(--core-mastery)] bg-[var(--core-mastery-soft)] px-4 py-2 text-[var(--core-mastery)]">
                  <Check weight="bold" aria-hidden="true" class="size-6" />
                </div>
              </div>
            {/if}
            {#if screenKeyboard}
              <div
                class="relative mx-auto mt-3 w-full max-w-[52ch] scroll-my-4 rounded-[var(--radius-key)]"
                class:screen-typing-active={editing}
              >
                {#if !editing}
                  <button
                    type="button"
                    bind:this={startButton}
                    class="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[var(--radius-key)] border border-[var(--signal-stem)] bg-[var(--signal)] px-3 py-2 text-sm font-semibold text-[var(--signal-fg)] hover:brightness-105 active:translate-y-px"
                    onclick={startTyping}
                  >
                    <KeyboardIcon weight="bold" class="size-4 shrink-0" aria-hidden="true" />
                    {session.state.log.length ? t().typing.resume : t().typing.start}
                  </button>
                {/if}
                <label
                  for={inputId}
                  hidden={!editing}
                  class="px-2 py-2 text-center text-sm font-medium text-[var(--ink-muted)]"
                  class:block={editing}
                >
                  {t().typing.typePrompt}
                </label>
                <textarea
                  id={inputId}
                  bind:this={input}
                  value={inputBuffer}
                  rows="1"
                  inputmode="text"
                  {...{ autocorrect: "off" }}
                  autocapitalize="off"
                  autocomplete="off"
                  spellcheck={false}
                  disabled={!editing}
                  aria-hidden={!editing || undefined}
                  tabindex="-1"
                  aria-describedby={`${inputId}-prompt`}
                  class="pointer-events-none absolute bottom-0 left-1/2 size-px resize-none p-0 text-base opacity-0"
                  onfocus={focusInput}
                  onblur={blurInput}
                  onbeforeinput={beforeInput}
                  oninput={onTextInput}
                  oncompositionstart={() => {
                    if (pendingComposition !== undefined) commitComposition();
                    composing = true;
                  }}
                  oncompositionend={endComposition}
                  onpaste={(event) => event.preventDefault()}
                  ondrop={(event) => event.preventDefault()}
                ></textarea>
              </div>
            {/if}
          </div>
        </div>

        {#if !screenKeyboard}
          {#if !focusActive}
            <p class="text-center font-mono text-xs text-[var(--ink-muted)] sm:hidden">
              10-finger drills work best with a physical keyboard. Tap any key below to preview finger placement.
            </p>
          {/if}
          {#if !keyFeedback && (focusActive || handGuideVisible)}
            <HandGuide {target} layout={keyboardLayout} done={session.state.finished} />
          {/if}
          <Keyboard
            {focusKeys}
            {learnedKeys}
            target={keyFeedback ? activeKey?.key ?? null : target}
            {pressed}
            step={keyFeedback ? feedbackStep : session.state.log.length}
            inputFeedback={keyFeedback}
            bind:layout={keyboardLayout}
            guideOnly={focusActive}
            hideFingerHint={!keyFeedback && (focusActive || handGuideVisible)}
          />
        {/if}
      </div>
    </div>
    {#if completion}
      <div class:focus-result={focusActive}>
        {@render completion(focusActive ? () => exitFocus(false) : undefined)}
      </div>
    {/if}
  </div>
</div>

<style>
  .focus-stage {
    position: fixed;
    z-index: 70;
    inset: 0;
    width: 100%;
    height: 100dvh;
    overflow: hidden;
    border: 0;
    border-radius: 0;
    background: var(--bg);
  }

  .focus-stage:fullscreen {
    inset: 0;
    width: 100%;
    height: 100%;
  }

  .focus-stage .stage-viewport {
    isolation: isolate;
    width: var(--focus-width, 100%);
    height: var(--focus-height, 100%);
    display: flex;
    flex-direction: column;
    overflow: auto;
    overscroll-behavior: contain;
    scroll-padding-block-start: 4rem;
    margin-top: var(--focus-top, 0);
    margin-left: var(--focus-left, 0);
  }

  .focus-result {
    position: absolute;
    inset: 0;
    z-index: 2;
    overflow: auto;
    display: grid;
    align-items: safe center;
    padding: 1rem;
    overscroll-behavior: contain;
  }

  .focus-result:not(:has(dialog[open])) {
    background: color-mix(in oklch, var(--bg) 92%, transparent);
  }

  .focus-toolbar {
    position: sticky;
    top: 0;
    z-index: 1;
    display: flex;
    justify-content: flex-end;
    padding: max(.5rem, env(safe-area-inset-top)) max(.75rem, env(safe-area-inset-right)) .5rem;
    background: var(--bg);
  }

  .screen-typing-active:focus-within {
    outline: 2px solid var(--focus-ring);
    outline-offset: 2px;
  }

  .short-viewport .session-content {
    padding-block: .375rem;
  }

  .practice-content {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
  }

  .practice-card {
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-card);
    background: var(--surface-elevated);
    overflow: hidden;
  }

  .focus-stage .practice-content {
    width: min(100%, 60rem);
    margin: auto;
  }

  .focus-stage .physical-guide {
    width: min(100%, 46rem);
    padding: .5rem clamp(.75rem, 3vw, 1.5rem) 1rem;
    gap: .75rem;
  }

  .physical-guide .session-content {
    padding: .5rem 0;
  }
</style>

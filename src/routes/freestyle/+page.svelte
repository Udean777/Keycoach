<script lang="ts">
  import { onMount } from "svelte";
  import { fade } from "svelte/transition";
  import { getLang, t } from "$lib/i18n/i18n.svelte";
  import { DICTIONARIES } from "$lib/core/dictionaries";
  import { keyboardMode } from "$lib/stores/keyboard-mode.svelte";
  import { freestyle } from "$lib/stores/freestyle.svelte.ts";
  import SessionResult from "$lib/components/SessionResult.svelte";
  import TypingSession from "$lib/components/TypingSession.svelte";
  import { Button } from "$lib/components/ui/button";
  import {
    ArrowsClockwise,
    Trophy,
    CaretDown,
    Clock,
    Hash,
    TextAa,
  } from "phosphor-svelte";
  import { computeStats, type TypingState } from "$lib/engine/typing";

  const screenKeyboard = $derived(keyboardMode.current === "screen");
  let mode = $state<"words" | "time">("time");
  let count = $state(30);
  let useNumbers = $state(false);

  let words = $state<string[]>([]);
  let finished = $state(false);
  let result = $state<{ wpm: number; accuracy: number; pb: boolean } | null>(null);

  let currentLang = $state(getLang());
  $effect(() => {
    const lang = getLang();
    if (lang !== currentLang) {
      currentLang = lang;
      start();
    }
  });

  function generateWords(amount: number) {
    const dict = DICTIONARIES[currentLang] || DICTIONARIES.en;
    const pool = Array.from(
      new Set([
        ...dict.words,
        ...dict.sentences.flatMap((s) => s.split(" ")),
      ].filter((w) => w.length > 0)),
    );

    const newWords = [];
    for (let i = 0; i < amount; i++) {
      if (useNumbers && Math.random() < 0.1) {
        newWords.push(Math.floor(Math.random() * 1000).toString());
      } else {
        const rawWord = pool[Math.floor(Math.random() * pool.length)];
        newWords.push(rawWord);
      }
    }
    return newWords;
  }

  function start() {
    const amount = mode === "words" ? count : 600;
    words = generateWords(amount);
    finished = false;
    result = null;
  }

  function onComplete(stats: {
    state: TypingState;
    errorsByKey: Record<string, number>;
  }) {
    const { wpm, accuracy } = computeStats(stats.state);
    const pb = wpm > freestyle.personalBestWpm;
    freestyle.saveRecord(wpm, accuracy);
    result = { wpm, accuracy, pb };
    finished = true;
  }

  function toggleMode(newMode: "words" | "time") {
    if (mode === newMode) return;
    mode = newMode;
    count = mode === "words" ? 25 : 30;
    start();
  }

  function setOptionCount(newCount: number) {
    if (count === newCount) return;
    count = newCount;
    start();
  }

  function toggleNumbers() {
    useNumbers = !useNumbers;
    start();
  }

  onMount(() => {
    freestyle.load();
    start();
  });
</script>

<svelte:head>
  <title>{t().freestyle.title} | {t().app.name}</title>
</svelte:head>

{#snippet testOptions(insideDisclosure: boolean)}
  <div class="flex flex-wrap items-center justify-center gap-1.5 p-2 text-sm {insideDisclosure ? "border-t border-[var(--border-subtle)]" : "rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--surface-elevated)]"}">
    <button
      type="button"
      aria-pressed={useNumbers}
      class="inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-badge)] px-3 py-1.5 font-mono text-xs font-semibold transition-colors {useNumbers
        ? 'bg-[var(--signal)] text-[var(--signal-fg)]'
        : 'text-[var(--ink-muted)] hover:bg-[var(--surface)] hover:text-[var(--ink)]'}"
      onclick={toggleNumbers}
    >
      <Hash weight="bold" aria-hidden="true" class="size-3.5" />
      <span>{t().ui.numbers}</span>
    </button>

    <span class="h-5 w-px bg-[var(--border-subtle)]" aria-hidden="true"></span>

    <button
      type="button"
      aria-pressed={mode === "time"}
      class="inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-badge)] px-3 py-1.5 font-mono text-xs font-semibold transition-colors {mode === 'time'
        ? 'bg-[var(--ink)] text-[var(--bg)]'
        : 'text-[var(--ink-muted)] hover:bg-[var(--surface)] hover:text-[var(--ink)]'}"
      onclick={() => toggleMode("time")}
    >
      <Clock weight="bold" aria-hidden="true" class="size-3.5" />
      <span>{t().ui.timeMode}</span>
    </button>
    <button
      type="button"
      aria-pressed={mode === "words"}
      class="inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-badge)] px-3 py-1.5 font-mono text-xs font-semibold transition-colors {mode === 'words'
        ? 'bg-[var(--ink)] text-[var(--bg)]'
        : 'text-[var(--ink-muted)] hover:bg-[var(--surface)] hover:text-[var(--ink)]'}"
      onclick={() => toggleMode("words")}
    >
      <TextAa weight="bold" aria-hidden="true" class="size-3.5" />
      <span>{t().ui.wordsMode}</span>
    </button>

    <span class="h-5 w-px bg-[var(--border-subtle)]" aria-hidden="true"></span>

    {#each mode === "time" ? [15, 30, 60, 120] : [10, 25, 50, 100] as val (val)}
      <button
        type="button"
        aria-pressed={count === val}
        class="min-h-11 min-w-11 rounded-[var(--radius-badge)] px-2.5 py-1.5 font-mono text-xs font-semibold tabular-nums transition-colors {count === val
          ? 'bg-[var(--signal)] text-[var(--signal-fg)]'
          : 'text-[var(--ink-muted)] hover:bg-[var(--surface)] hover:text-[var(--ink)]'}"
        onclick={() => setOptionCount(val)}
      >
        {val}{mode === "time" ? "s" : ""}
      </button>
    {/each}
  </div>
{/snippet}

{#snippet renderResult(exitFullscreen: (() => Promise<void>) | undefined)}
  {#if result}
    <SessionResult title={t().freestyle.complete} {exitFullscreen}>
      <div class="mt-3 flex flex-col items-center gap-2">
        {#if result.pb}
          <p class="inline-flex items-center gap-1.5 rounded-[var(--radius-badge)] border border-[var(--signal-stem)]/40 bg-[var(--signal-soft)] px-3 py-1 font-mono text-xs font-semibold text-[var(--signal-text)]">
            <Trophy weight="fill" aria-hidden="true" class="size-3.5" />
            <span>{t().freestyle.newPb}</span>
          </p>
        {:else}
          <p class="text-sm font-medium text-[var(--ink-muted)]">
            {t().freestyle.keepPracticing}
          </p>
        {/if}
      </div>

      <div class="mx-auto my-5 grid w-full max-w-md grid-cols-2 gap-2 sm:gap-4">
        <div class="rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg)] p-2 sm:p-5">
          <span class="font-mono text-xs font-semibold text-[var(--ink-muted)]">{t().freestyle.speed}</span>
          <p class="mt-1 font-mono text-[clamp(1.35rem,6vw,3rem)] font-semibold tabular-nums tracking-[-0.03em] text-[var(--ink)]">
            {result.wpm}
          </p>
          <span class="font-mono text-xs text-[var(--ink-muted)]">{t().results.wpm}</span>
        </div>
        <div class="rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg)] p-2 sm:p-5">
          <span class="font-mono text-xs font-semibold text-[var(--ink-muted)]">{t().freestyle.accuracy}</span>
          <p class="mt-1 font-mono text-[clamp(1.35rem,6vw,3rem)] font-semibold tabular-nums tracking-[-0.03em] text-[var(--ink)]">
            {result.accuracy}<span class="text-2xl">%</span>
          </p>
          <span class="font-mono text-xs text-[var(--ink-muted)]">{t().ui.accShort}</span>
        </div>
      </div>

      <Button size="lg" onclick={start}>
        <ArrowsClockwise weight="bold" aria-hidden="true" class="size-4" />
        <span>{t().freestyle.typeAgain}</span>
      </Button>
    </SessionResult>
  {/if}
{/snippet}

<div class="mx-auto flex w-full max-w-4xl flex-col px-4 sm:px-8 {screenKeyboard ? 'gap-4 py-5 sm:gap-6 sm:py-8' : 'gap-6 py-10'}">
  <div class="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
    <div class="flex flex-col items-start gap-2">
      <span class="homing-bar" aria-hidden="true"></span>
      <h1 class="font-display text-3xl font-extrabold tracking-[-0.02em] text-[var(--ink)]">
        {t().freestyle.title}
      </h1>
      <p class="text-sm font-medium text-[var(--ink-muted)]">
        {t().freestyle.subtitle}
      </p>
    </div>

    {#if freestyle.loaded && freestyle.personalBestWpm > 0}
      <div class="inline-flex items-center gap-2 rounded-[var(--radius-badge)] border border-[var(--signal-stem)]/35 bg-[var(--signal-soft)] px-3 py-1.5 font-mono text-xs font-semibold text-[var(--signal-text)] tabular-nums">
        <Trophy weight="fill" aria-hidden="true" class="size-4" />
        <span>{t().freestyle.pb}: {freestyle.personalBestWpm} {t().results.wpm}</span>
      </div>
    {/if}
  </div>

  {#if !finished}
    {#if screenKeyboard}
      <details class="group rounded-[var(--radius-card)] border border-[var(--border-control)] bg-[var(--surface)]">
        <summary class="flex min-h-11 list-none items-center justify-between gap-3 rounded-[var(--radius-card)] px-3 py-2 text-sm font-semibold group-open:rounded-b-none [&::-webkit-details-marker]:hidden">
          {t().typing.testOptions}
          <CaretDown weight="bold" class="size-4 shrink-0 group-open:rotate-180" aria-hidden="true" />
        </summary>
        {@render testOptions(true)}
      </details>
    {:else}
      {@render testOptions(false)}
    {/if}
  {/if}

  {#if words.length > 0}
    <div in:fade={{ duration: 140 }}>
      <TypingSession
        allowFocusMode
        freestyle
        focusTitle={t().nav.freestyle}
        completion={finished && result ? renderResult : undefined}
        {words}
        timeLimit={mode === "time" ? count : undefined}
        {onComplete}
      />
    </div>

    {#if !finished}
      <div class="mt-2 flex justify-center">
        <Button variant="outline" class="min-h-11" onclick={start}>
          <ArrowsClockwise weight="bold" aria-hidden="true" class="size-3.5" />
          <span>{t().typing.newText}</span>
        </Button>
      </div>
    {/if}
  {/if}

  {#if freestyle.records.length > 0}
    <section class="mt-4 rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-5">
      <h2 class="mb-3 font-display text-base font-bold text-[var(--ink)]">
        {t().freestyle.history}
      </h2>
      <div class="grid grid-cols-3 gap-4 border-b border-[var(--border-subtle)] pb-2 font-mono text-xs font-semibold text-[var(--ink-muted)]">
        <span>{t().freestyle.date}</span>
        <span class="text-right">{t().results.wpm}</span>
        <span class="text-right">{t().freestyle.accuracy}</span>
      </div>
      <div class="flex max-h-56 flex-col overflow-y-auto">
        {#each freestyle.records.slice(0, 10) as record, i (`${record.timestamp}-${i}`)}
          <div class="grid grid-cols-3 gap-4 border-b border-[var(--border-subtle)]/50 py-2.5 font-mono text-xs tabular-nums last:border-0">
            <span class="text-[var(--ink-muted)]">
              {new Date(record.timestamp).toLocaleDateString()}
              {new Date(record.timestamp).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
            <span class="text-right font-semibold text-[var(--ink)]">{record.wpm}</span>
            <span class="text-right text-[var(--ink)]">{record.accuracy}%</span>
          </div>
        {/each}
      </div>
    </section>
  {/if}
</div>

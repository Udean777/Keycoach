<script lang="ts">
  import { untrack } from "svelte";
  import { page } from "$app/state";
  import { compileStages } from "$lib/core/curriculum";
  import { generateWords } from "$lib/core/generate";
  import { computeStats, type TypingState } from "$lib/engine/typing";
  import { progress } from "$lib/stores/progress.svelte.ts";
  import { srs } from "$lib/stores/srs.svelte.ts";
  import SessionResult from "$lib/components/SessionResult.svelte";
  import TypingSession from "$lib/components/TypingSession.svelte";
  import { t, getLang, stageTitle } from "$lib/i18n/i18n.svelte";
  import type { LessonMode } from "$lib/core/curriculum";
  import { Skeleton } from "$lib/components/ui/skeleton";
  import { Button } from "$lib/components/ui/button";
  import { Badge } from "$lib/components/ui/badge";
  import {
    Star,
    ArrowLeft,
    ArrowRight,
    Check,
    X,
    LockSimple,
    ArrowsClockwise,
  } from "phosphor-svelte";

  const lessons = compileStages();
  const order = lessons.map((l) => l.id);
  const matchedLesson = $derived(
    lessons.find((l) => l.id === page.params.id),
  );
  const lesson = $derived(matchedLesson ?? lessons[0]);
  const idx = $derived(order.indexOf(lesson.id));
  const nextLesson = $derived(idx + 1 < order.length ? lessons[idx + 1] : null);
  const targetAccuracy = 95;
  const targetWpm = $derived(lesson.mode === "drill" ? 25 : 20);

  let words = $state<string[]>([]);
  let started = $state(false);
  let loadError = $state<string | null>(null);
  const unlocked = $derived(
    !progress.loaded || progress.isUnlocked(lesson.id, order),
  );
  const prevLesson = $derived(idx > 0 ? lessons[idx - 1] : null);

  let result = $state<{
    wpm: number;
    accuracy: number;
    stars: number;
    missedKeys: { key: string; count: number }[];
  } | null>(null);

  function computeStars(
    wpm: number,
    accuracy: number,
    mode: LessonMode,
  ): number {
    const goalWpm = mode === "drill" ? 25 : 20;
    if (accuracy < 80) return 0;
    if (accuracy >= targetAccuracy && wpm >= goalWpm) return 3;
    if (accuracy >= targetAccuracy || wpm >= goalWpm) return 2;
    return 1;
  }

  function buildSession(): string[] {
    return generateWords({ lesson, lang: getLang(), srs: srs.states });
  }

  function onComplete(res: {
    state: TypingState;
    errorsByKey: Record<string, number>;
  }) {
    const stats = computeStats(res.state);
    const stars = computeStars(stats.wpm, stats.accuracy, lesson.mode);
    const missedKeys = Object.entries(res.errorsByKey)
      .filter(([, count]) => count > 0)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([key, count]) => ({ key, count }));

    result = { wpm: stats.wpm, accuracy: stats.accuracy, stars, missedKeys };
    const prev = progress.get(lesson.id);
    void progress.save(lesson.id, {
      lessonId: lesson.id,
      stars: Math.max(stars, prev?.stars ?? 0),
      bestWpm: Math.max(stats.wpm, prev?.bestWpm ?? 0),
      bestAccuracy: Math.max(stats.accuracy, prev?.bestAccuracy ?? 0),
      completedAt: Date.now(),
    });
  }

  function replay() {
    result = null;
    srs.beginSession();
    words = buildSession();
  }

  function loadStage(currentLesson = matchedLesson) {
    if (!currentLesson) return;
    const lang = getLang();
    loadError = null;
    result = null;
    words = [];
    started = false;
    let cancelled = false;
    void untrack(() => Promise.all([progress.load(), srs.load(lang)]))
      .then(() => {
        if (cancelled) return;
        srs.beginSession();
        srs.ensure(currentLesson.keys);
        words = generateWords({ lesson: currentLesson, lang, srs: srs.states });
        started = words.length > 0;
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("Failed loading lesson:", err);
        loadError = t().ui.loadError;
      });
    return () => {
      cancelled = true;
    };
  }

  $effect(() => {
    return loadStage(matchedLesson);
  });

</script>

{#snippet nextAction(stars: number)}
  {#if stars === 0}
    <Button class="min-h-11" onclick={replay}>
      <ArrowsClockwise weight="bold" aria-hidden="true" class="size-4" />
      <span>{t().lesson.again}</span>
    </Button>
  {:else if nextLesson}
    <Button
      class="min-h-11"
      href={`/lessons/${nextLesson.id}`}
    >
      <span>{t().lesson.next}: {stageTitle(nextLesson.id)}</span>
      <ArrowRight weight="bold" aria-hidden="true" class="size-4" />
    </Button>
  {:else}
    <Button class="min-h-11" href="/lessons">{t().lesson.back}</Button>
  {/if}
{/snippet}

{#snippet resultContent(summary: NonNullable<typeof result>)}
  <div class="mt-3 flex justify-center gap-2" role="img" aria-label={`${summary.stars} ${t().ui.starsOf3}`}>
    {#each [1, 2, 3] as slot, i}
      {#if slot <= summary.stars}
        <span class="animate-star-pop" style="--reveal-delay: {i * 140}ms">
          <Star weight="fill" aria-hidden="true" class="size-10 text-[var(--signal-text)]" />
        </span>
      {:else}
        <Star weight="regular" aria-hidden="true" class="size-10 text-[var(--border-control)]" />
      {/if}
    {/each}
  </div>

  {#if summary.stars === 0}
    <p class="mt-3 text-sm font-medium text-[var(--core-error)]">
      {t().ui.minPassNote}
    </p>
  {/if}

  <div class="mt-6 grid grid-cols-2 gap-3">
    <div class="rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg)] p-4">
      <p class="font-mono text-3xl font-semibold tabular-nums text-[var(--ink)]">
        {summary.wpm}
      </p>
      <p class="mt-1 font-mono text-xs font-medium text-[var(--ink-muted)]">
        {t().results.wpm}
      </p>
    </div>
    <div class="rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg)] p-4">
      <p class="font-mono text-3xl font-semibold tabular-nums text-[var(--ink)]">
        {summary.accuracy}%
      </p>
      <p class="mt-1 font-mono text-xs font-medium text-[var(--ink-muted)]">
        {t().results.accuracy}
      </p>
    </div>
  </div>

  {#if summary.missedKeys.length > 0}
    <div class="mt-5 rounded-[var(--radius-card)] border border-[var(--core-error)]/30 bg-[var(--core-error-soft)] p-4 text-left">
      <p class="font-mono text-xs font-semibold text-[var(--core-error)]">
        {t().ui.missedKeysHint}
      </p>
      <div class="mt-2.5 flex flex-wrap gap-2">
        {#each summary.missedKeys as item (item.key)}
          <span class="inline-flex items-center gap-2 rounded-[var(--radius-key)] border border-[var(--core-error)]/40 bg-[var(--surface-elevated)] px-2.5 py-1 font-mono text-xs font-semibold text-[var(--ink)]">
            <span class="uppercase">{item.key === " " ? "Space" : item.key}</span>
            <span class="text-[var(--core-error)] tabular-nums">{item.count}x</span>
          </span>
        {/each}
      </div>
    </div>
  {/if}

  <div class="mt-5 rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg)] p-5 text-left">
    <p class="mb-3 font-mono text-xs font-semibold text-[var(--ink-muted)]">
      {t().results.objectives}
    </p>
    <div class="flex flex-col gap-2.5">
      {#each [
        { passed: summary.accuracy >= 80, label: t().results.objAcc80 },
        { passed: summary.accuracy >= targetAccuracy, label: t().results.objAcc95 },
        { passed: summary.wpm >= targetWpm, label: t().results.objWpm.replace("{wpm}", String(targetWpm)) },
      ] as obj (obj.label)}
        <div class="flex items-center gap-3">
          <span
            class="grid size-6 shrink-0 place-items-center rounded-[var(--radius-badge)] border {obj.passed
              ? 'border-[var(--core-mastery)] bg-[var(--core-mastery)] text-[var(--core-mastery-fg)]'
              : 'border-[var(--border-control)] bg-[var(--surface)] text-[var(--ink-muted)]'}"
          >
            {#if obj.passed}
              <Check weight="bold" aria-hidden="true" class="size-3.5" />
            {:else}
              <X weight="bold" aria-hidden="true" class="size-3.5" />
            {/if}
          </span>
          <span class="text-sm font-semibold {obj.passed ? 'text-[var(--ink)]' : 'text-[var(--ink-muted)]'}">
            {obj.label}
          </span>
        </div>
      {/each}
    </div>
  </div>

  <div class="mt-7 flex flex-wrap justify-center gap-3">
    {@render nextAction(summary.stars)}
    {#if summary.stars > 0}
      <Button class="min-h-11" variant="outline" onclick={replay}>
        <ArrowsClockwise weight="bold" aria-hidden="true" class="size-4" />
        <span>{t().lesson.again}</span>
      </Button>
    {/if}
    {#if summary.missedKeys.length > 0}
      <Button class="min-h-11" variant="outline" href="/review">{t().nav.review}</Button>
    {/if}
  </div>
{/snippet}

{#snippet renderResult(exitFullscreen: (() => Promise<void>) | undefined)}
  {#if result}
    <SessionResult title={t().lesson.done} {exitFullscreen}>
      {@render resultContent(result)}
    </SessionResult>
  {/if}
{/snippet}

<div class="mx-auto w-full max-w-4xl px-4 py-10 sm:px-8">
  {#if !matchedLesson}
    <div class="mx-auto max-w-md rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-8 text-center">
      <h1 class="font-display text-2xl font-bold text-[var(--ink)]">
        {t().ui.stageNotFound}
      </h1>
      <p class="mt-2 text-sm text-[var(--ink-muted)]">
        {t().ui.stageNotFoundDesc}
      </p>
      <div class="mt-6">
        <Button href="/lessons" size="lg">{t().lesson.back}</Button>
      </div>
    </div>
  {:else if !unlocked}
    <div class="mx-auto max-w-md rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-8 text-center">
      <LockSimple weight="bold" aria-hidden="true" class="mx-auto mb-3 size-8 text-[var(--ink-muted)]" />
      <h1 class="font-display text-2xl font-bold text-[var(--ink)]">
        {t().ui.lockedStageTitle}: {stageTitle(lesson.id)}
      </h1>
      <p class="mt-2 text-sm text-[var(--ink-muted)]">
        {t().ui.lockedStageDesc}
      </p>
      <div class="mt-6 flex flex-wrap justify-center gap-3">
        {#if prevLesson}
          <Button href={`/lessons/${prevLesson.id}`} size="lg">
            <span>{stageTitle(prevLesson.id)}</span>
            <ArrowRight weight="bold" aria-hidden="true" class="size-4" />
          </Button>
        {/if}
        <Button variant="outline" href="/lessons" size="lg">{t().lesson.back}</Button>
      </div>
    </div>
  {:else}
    <div class="mb-7 flex flex-col gap-3 border-b border-[var(--border-subtle)] pb-5">
      <a
        href="/lessons"
        class="inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]"
      >
        <ArrowLeft weight="bold" aria-hidden="true" class="size-3.5" />
        <span>{t().lesson.back}</span>
      </a>

      <div class="flex flex-wrap items-end justify-between gap-4">
        <div class="flex flex-col gap-2">
          <div class="flex flex-wrap items-center gap-2.5">
            <span class="font-mono text-xs font-semibold text-[var(--ink-muted)] tabular-nums">
              {String(idx + 1).padStart(2, "0")}/{lessons.length}
            </span>
            <h1 class="font-display text-2xl font-extrabold tracking-[-0.02em] text-[var(--ink)]">
              {stageTitle(lesson.id)}
            </h1>
            <Badge variant="default" class="capitalize">{lesson.mode}</Badge>
          </div>

          <div class="flex flex-wrap items-center gap-1.5">
            {#each lesson.focus.slice(0, 6) as key (key)}
              <span class="grid h-6 min-w-6 place-items-center rounded-[var(--radius-badge)] border border-[var(--border-control)] bg-[var(--surface-elevated)] px-1.5 font-mono text-xs font-semibold uppercase text-[var(--ink)]">
                {key}
              </span>
            {/each}
            {#if lesson.focus.length > 6}
              <span class="font-mono text-xs text-[var(--ink-muted)]">
                +{lesson.focus.length - 6}
              </span>
            {/if}
          </div>
        </div>

        <div class="flex items-center gap-2 font-mono text-xs font-medium text-[var(--ink-muted)]">
          <span>{t().ui.goalLabel}:</span>
          <span class="rounded-[var(--radius-badge)] border border-[var(--border-subtle)] bg-[var(--surface)] px-2 py-1 text-[var(--ink)] tabular-nums">
            {targetAccuracy}% {t().ui.accShort} · {targetWpm} WPM
          </span>
        </div>
      </div>
    </div>

    {#if loadError}
      <div
        role="alert"
        class="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] border border-[var(--core-error)]/40 bg-[var(--core-error-soft)] px-4 py-3 text-sm font-medium text-[var(--core-error)]"
      >
        <span>{loadError}</span>
        <button
          type="button"
          onclick={() => loadStage(matchedLesson)}
          class="rounded-[var(--radius-badge)] border border-[var(--core-error)] px-3 py-1 text-xs font-bold"
        >
          {t().ui.retry}
        </button>
      </div>
    {:else if started}
      <TypingSession
        allowFocusMode
        focusTitle={stageTitle(lesson.id)}
        completion={result ? renderResult : undefined}
        focusGoal={{ wpm: targetWpm, accuracy: targetAccuracy }}
        {words}
        focusKeys={lesson.focus}
        learnedKeys={lesson.keys}
        boxed={lesson.mode === "drill"}
        showHandGuide={true}
        {onComplete}
      />
    {:else}
      <div class="mt-8 flex flex-col gap-4" aria-busy="true" aria-label={t().ui.preparingDrill}>
        <div class="flex justify-between">
          <Skeleton class="h-5 w-28 rounded-[var(--radius-badge)]" />
          <Skeleton class="h-5 w-28 rounded-[var(--radius-badge)]" />
        </div>
        <div class="flex flex-col gap-3 rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-8">
          <Skeleton class="h-6 w-full rounded-[var(--radius-badge)]" />
          <Skeleton class="h-6 w-5/6 rounded-[var(--radius-badge)]" />
          <Skeleton class="h-6 w-2/3 rounded-[var(--radius-badge)]" />
        </div>
      </div>
    {/if}
  {/if}
</div>

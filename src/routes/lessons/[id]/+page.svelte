<script lang="ts">
  import { untrack } from "svelte";
  import { page } from "$app/state";
  import { compileStages } from "$lib/core/curriculum";
  import { generateWords } from "$lib/core/generate";
  import { computeStats, type TypingState } from "$lib/engine/typing";
  import { progress } from "$lib/stores/progress.svelte.ts";
  import { srs } from "$lib/stores/srs.svelte.ts";
  import TypingSession from "$lib/components/TypingSession.svelte";
  import { t, getLang } from "$lib/i18n/i18n.svelte";
  import type { LessonMode } from "$lib/core/curriculum";
  import { Skeleton } from "$lib/components/ui/skeleton";
  import { Button } from "$lib/components/ui/button";
  import { Badge } from "$lib/components/ui/badge";
  import {
    Star,
    ArrowLeft,
    ArrowRight,
    Check,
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
  let focusActive = $state(false);
  const resultTitleId = $props.id();
  let resultHeading = $state<HTMLHeadingElement>();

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
    if (accuracy >= targetAccuracy && wpm >= goalWpm) return 3;
    if (accuracy >= 80) return 2;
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
    words = buildSession();
  }

  $effect(() => {
    const currentLesson = matchedLesson;
    if (!currentLesson) return;
    const lang = getLang();
    let cancelled = false;
    result = null;
    words = [];
    void untrack(() => Promise.all([progress.load(), srs.load(lang)])).then(() => {
      if (cancelled) return;
      srs.ensure(currentLesson.keys);
      words = generateWords({ lesson: currentLesson, lang, srs: srs.states });
    });
    return () => {
      cancelled = true;
    };
  });

  $effect(() => {
    if (result && !focusActive) resultHeading?.focus();
  });
</script>

{#snippet nextAction(keepFocus: boolean)}
  {#if nextLesson}
    <Button
      class="min-h-11"
      href={`/lessons/${nextLesson.id}`}
      data-sveltekit-keepfocus={keepFocus || undefined}
      data-sveltekit-noscroll={keepFocus || undefined}
    >
      <span>{t().lesson.next}: {nextLesson.id}</span>
      <ArrowRight weight="bold" aria-hidden="true" class="size-4" />
    </Button>
  {:else}
    <Button class="min-h-11" href="/lessons">{t().lesson.back}</Button>
  {/if}
{/snippet}

{#snippet resultContent(summary: NonNullable<typeof result>, exitFocus?: () => void)}
  <div class="mb-4 flex justify-center gap-2" role="img" aria-label={`${summary.stars} of 3 stars earned`}>
    {#each [1, 2, 3] as slot, i}
      {#if slot <= summary.stars}
        <span class="animate-star-pop" style="--reveal-delay: {i * 140}ms">
          <Star weight="fill" aria-hidden="true" class="size-10 text-[var(--signal)]" />
        </span>
      {:else}
        <Star weight="regular" aria-hidden="true" class="size-10 text-[var(--border-control)]" />
      {/if}
    {/each}
  </div>

  <h2 id={resultTitleId} bind:this={resultHeading} tabindex="-1" class="mx-auto w-fit font-display text-2xl font-extrabold tracking-[-0.02em] text-[var(--ink)]">
    {t().lesson.done}
  </h2>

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

  {#if !exitFocus && summary.missedKeys.length > 0}
    <div class="mt-5 rounded-[var(--radius-card)] border border-[var(--core-error)]/30 bg-[var(--core-error-soft)] p-4 text-left">
      <p class="font-mono text-xs font-semibold text-[var(--core-error)]">
        Keys to watch from this run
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

  {#if !exitFocus}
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
              {/if}
            </span>
            <span class="text-sm font-semibold {obj.passed ? 'text-[var(--ink)]' : 'text-[var(--ink-muted)]'}">
              {obj.label}
            </span>
          </div>
        {/each}
      </div>
    </div>
  {/if}

  <div class="mt-7 flex flex-wrap justify-center gap-3">
    {#if exitFocus}
      {@render nextAction(true)}
    {/if}
    <Button class="min-h-11" variant="outline" onclick={replay}>
      <ArrowsClockwise weight="bold" aria-hidden="true" class="size-4" />
      <span>{t().lesson.again}</span>
    </Button>
    {#if exitFocus}
      <Button class="min-h-11" variant="ghost" onclick={exitFocus}>{t().typing.exitFocus}</Button>
    {:else}
      {#if summary.missedKeys.length > 0}
        <Button variant="outline" href="/review">{t().nav.review}</Button>
      {/if}
      {@render nextAction(false)}
    {/if}
  </div>
{/snippet}

{#snippet resultOverlay(exitFocus: () => void)}
  {#if result}
    <div class="p-5 text-center sm:p-7">
      {@render resultContent(result, exitFocus)}
    </div>
  {/if}
{/snippet}

<div class="mx-auto w-full max-w-4xl px-4 py-10 sm:px-8">
  {#if !matchedLesson}
    <div class="mx-auto max-w-md rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-8 text-center">
      <h1 class="font-display text-2xl font-bold text-[var(--ink)]">
        Stage not found
      </h1>
      <p class="mt-2 text-sm text-[var(--ink-muted)]">
        The stage "{page.params.id}" does not exist in the 13-stage curriculum.
      </p>
      <div class="mt-6">
        <Button href="/lessons" size="lg">{t().lesson.back}</Button>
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
          <div class="flex items-center gap-2.5">
            <span class="font-mono text-xs font-semibold text-[var(--ink-muted)] tabular-nums">
              {String(idx + 1).padStart(2, "0")}/{lessons.length}
            </span>
            <h1 class="font-display text-2xl font-extrabold tracking-[-0.02em] text-[var(--ink)]">
              {lesson.id}
            </h1>
            <Badge variant="default" class="capitalize">{lesson.mode}</Badge>
          </div>

          <div class="flex flex-wrap items-center gap-1.5">
            {#each lesson.focus.slice(0, 12) as key (key)}
              <span class="grid h-6 min-w-6 place-items-center rounded-[var(--radius-badge)] border border-[var(--border-control)] bg-[var(--surface-elevated)] px-1.5 font-mono text-xs font-semibold uppercase text-[var(--ink)]">
                {key}
              </span>
            {/each}
            {#if lesson.focus.length > 12}
              <span class="font-mono text-xs text-[var(--ink-muted)]">
                +{lesson.focus.length - 12}
              </span>
            {/if}
          </div>
        </div>

        <div class="flex items-center gap-2 font-mono text-xs font-medium text-[var(--ink-muted)]">
          <span>3-Star Goal:</span>
          <span class="rounded-[var(--radius-badge)] border border-[var(--border-subtle)] bg-[var(--surface)] px-2 py-1 text-[var(--ink)] tabular-nums">
            {targetAccuracy}% ACC · {targetWpm} WPM
          </span>
        </div>
      </div>
    </div>

    {#if result && !focusActive}
      <section class="animate-result-in mx-auto max-w-xl rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-6 text-center sm:p-8">
        {@render resultContent(result)}
      </section>
    {:else if words.length || focusActive}
      <TypingSession
        allowFocusMode
        focusTitle={lesson.id}
        focusGoal={{ wpm: targetWpm, accuracy: targetAccuracy }}
        bind:focusActive
        completionTitleId={resultTitleId}
        completionOverlay={result ? resultOverlay : undefined}
        {words}
        focusKeys={lesson.focus}
        learnedKeys={lesson.keys}
        boxed={lesson.mode === "drill"}
        showHandGuide={true}
        {onComplete}
      />
    {:else}
      <div class="mt-8 flex flex-col gap-4" aria-busy="true" aria-label="Preparing typing drill">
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

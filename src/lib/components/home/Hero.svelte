<script lang="ts">
  import { t, stageTitle } from "$lib/i18n/i18n.svelte";
  import { Button } from "$lib/components/ui/button";
  import { Progress } from "$lib/components/ui/progress";
  import { ArrowsClockwise, Star, ArrowRight } from "phosphor-svelte";
  import { reveal } from "$lib/actions/reveal";
  import { progress } from "$lib/stores/progress.svelte.ts";
  import type { CompiledLesson } from "$lib/core/curriculum";

  let {
    next,
    dueCount,
    total,
    doneCount,
    shownPct,
  }: {
    next: CompiledLesson | undefined;
    dueCount: number;
    total: number;
    doneCount: number;
    shownPct: number;
  } = $props();

  const earnedStars = $derived(
    Object.values(progress.lessons).reduce((acc, p) => acc + (p?.stars ?? 0), 0),
  );
  const maxStars = $derived(total * 3);
  const targetLessonId = $derived(next ? next.id : "left-home");
  const focusPreview = $derived(
    (next?.focus ?? ["a", "s", "d", "f"]).slice(0, 6),
  );
</script>

<section
  class="reveal grid items-center gap-10 py-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-14 lg:py-20"
  use:reveal
>
  <div class="reveal-stagger flex min-w-0 flex-col items-start gap-5">
    <h1
      class="reveal-child font-display text-[clamp(2.25rem,4.2vw+0.75rem,3.6rem)] font-extrabold leading-[1.06] tracking-[-0.03em] text-[var(--ink)] [overflow-wrap:anywhere]"
      style="--i: 0"
    >
      {t().home.heroTitle}
    </h1>

    <p
      class="reveal-child max-w-lg text-base font-medium leading-relaxed text-[var(--ink-muted)] sm:text-lg"
      style="--i: 1"
    >
      {t().app.tagline}
    </p>

    <div
      class="reveal-child mt-2 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center"
      style="--i: 2"
    >
      <Button href={`/lessons/${targetLessonId}`} size="lg" class="w-full sm:w-auto">
        {#if next}
          <span>{t().home.continue}: {stageTitle(next.id)}</span>
        {:else}
          <span>{t().home.start}</span>
        {/if}
        <ArrowRight weight="bold" aria-hidden="true" class="size-4" />
      </Button>

      {#if dueCount > 0}
        <Button variant="outline" href="/review" size="lg" class="w-full sm:w-auto">
          <ArrowsClockwise weight="bold" aria-hidden="true" class="size-4 text-[var(--core-error)]" />
          <span>{dueCount} {t().home.dueReviews}</span>
        </Button>
      {/if}
    </div>
  </div>

  <div
    class="reveal overflow-hidden rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--surface-elevated)]"
    style="--i: 1"
    use:reveal
  >
    <div class="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--surface)] px-5 py-3">
      <div class="flex items-center gap-2.5">
        <span class="homing-bar" aria-hidden="true"></span>
        <span class="font-mono text-xs font-semibold text-[var(--ink)]">
          {t().home.overallProgress}
        </span>
      </div>
      <span class="font-mono text-xs font-medium text-[var(--ink-muted)] tabular-nums">
        {doneCount}/{total} {t().home.lesson}
      </span>
    </div>

    <div class="p-5 sm:p-6">
      <div class="flex items-end justify-between gap-4">
        <div class="font-mono text-5xl font-semibold leading-none tracking-[-0.03em] text-[var(--ink)] tabular-nums sm:text-6xl">
          {shownPct}<span class="text-2xl font-medium text-[var(--ink-muted)] sm:text-3xl">%</span>
        </div>

        <div class="inline-flex items-center gap-1.5 rounded-[var(--radius-badge)] border border-[var(--signal-stem)]/35 bg-[var(--signal-soft)] px-2.5 py-1">
          <Star weight="fill" aria-hidden="true" class="size-4 text-[var(--signal-text)]" />
          <span class="font-mono text-xs font-semibold text-[var(--signal-text)] tabular-nums">
            {earnedStars}/{maxStars}
          </span>
        </div>
      </div>

      <Progress value={shownPct} class="mt-5 h-2.5 w-full" />

      <p class="mt-3 text-sm font-medium text-[var(--ink-muted)]">
        {doneCount === total ? t().home.allDone : t().home.keepPracticing}
      </p>

      <div class="mt-5 border-t border-[var(--border-subtle)] pt-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <span class="font-display text-sm font-semibold text-[var(--ink)]">
            {stageTitle(targetLessonId)}
          </span>
          <div role="group" class="flex flex-wrap items-center gap-1.5" aria-label={t().ui.nextStageKeys}>
            {#each focusPreview as key (key)}
              <span
                class="grid h-8 min-w-8 place-items-center rounded-[var(--radius-badge)] border border-[var(--border-control)] bg-[var(--bg)] px-2 font-mono text-xs font-semibold uppercase text-[var(--ink)] shadow-[0_2px_0_0_var(--border-control)]"
              >
                {key}
              </span>
            {/each}
          </div>
        </div>
      </div>
    </div>
  </div>
</section>

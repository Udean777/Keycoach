<script lang="ts">
  import { onMount } from "svelte";
  import { Check, ArrowsClockwise, ArrowRight } from "phosphor-svelte";
  import { compileStages } from "$lib/core/curriculum";
  import { generateWords } from "$lib/core/generate";
  import { dueKeys } from "$lib/srs/srs";
  import { progress } from "$lib/stores/progress.svelte.ts";
  import { srs } from "$lib/stores/srs.svelte.ts";
  import SessionResult from "$lib/components/SessionResult.svelte";
  import TypingSession from "$lib/components/TypingSession.svelte";
  import Keyboard from "$lib/components/Keyboard.svelte";
  import { computeStats, type TypingState } from "$lib/engine/typing";
  import { t, getLang } from "$lib/i18n/i18n.svelte";
  import { Skeleton } from "$lib/components/ui/skeleton";
  import { Button } from "$lib/components/ui/button";
  import { reveal } from "$lib/actions/reveal";

  const lessons = compileStages();
  const allKeys = lessons[lessons.length - 1].keys;

  let due = $state<string[]>([]);
  let words = $state<string[]>([]);
  let started = $state(false);
  let finished = $state(false);
  let resultStats = $state<{ wpm: number; accuracy: number } | null>(null);
  let loadError = $state<string | null>(null);
  let loaded = $derived(progress.loaded);

  function buildReview(): string[] {
    const lang = getLang();
    const reviewLesson = {
      id: "review",
      keys: allKeys,
      focus: due.length > 0 ? due : allKeys,
      mode: "drill" as const,
      count: 20,
    };
    return generateWords({ lesson: reviewLesson, lang, srs: srs.states });
  }

  async function init() {
    loadError = null;
    try {
      await progress.load();
      await srs.load(getLang());
      srs.beginSession();
      const now = Date.now();
      const dueList = dueKeys(srs.states, allKeys, now).map((s) => s.key);
      due = dueList;
      if (dueList.length > 0) {
        words = buildReview();
        started = true;
      } else {
        started = false;
      }
    } catch (err) {
      console.error("Failed loading review queue:", err);
      loadError = t().ui.loadError;
    }
  }

  function replay() {
    finished = false;
    resultStats = null;
    srs.beginSession();
    const freshDue = dueKeys(srs.states, allKeys, Date.now()).map((s) => s.key);
    due = freshDue;
    if (freshDue.length > 0) {
      words = buildReview();
      started = true;
    } else {
      started = false;
      words = [];
    }
  }

  onMount(init);
</script>

{#snippet renderResult(exitFullscreen: (() => Promise<void>) | undefined)}
  <SessionResult title={t().review.done} {exitFullscreen}>
    <div class="mt-3 mx-auto grid size-12 place-items-center rounded-[var(--radius-card)] bg-[var(--core-mastery-soft)] text-[var(--core-mastery)]">
      <Check weight="bold" aria-hidden="true" class="size-6" />
    </div>
    {#if resultStats}
      <div class="mx-auto mt-5 grid w-full max-w-xs grid-cols-2 gap-3">
        <div class="rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg)] p-3">
          <p class="font-mono text-2xl font-semibold tabular-nums text-[var(--ink)]">{resultStats.wpm}</p>
          <p class="mt-0.5 font-mono text-xs text-[var(--ink-muted)]">{t().results.wpm}</p>
        </div>
        <div class="rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg)] p-3">
          <p class="font-mono text-2xl font-semibold tabular-nums text-[var(--ink)]">{resultStats.accuracy}%</p>
          <p class="mt-0.5 font-mono text-xs text-[var(--ink-muted)]">{t().results.accuracy}</p>
        </div>
      </div>
    {/if}
    <div class="mt-6 flex flex-col items-center gap-2">
      <h3 class="font-mono text-xs font-semibold text-[var(--ink-muted)]">
        {t().ui.updatedHeatmapTitle}
      </h3>
      <div class="flex flex-wrap items-center justify-center gap-4 text-xs font-medium text-[var(--ink-muted)]">
        <span class="inline-flex items-center gap-1.5">
          <span class="size-3 rounded-[3px] border border-[var(--core-mastery)] bg-[var(--core-mastery-soft)]" aria-hidden="true"></span>
          {t().ui.mastered}
        </span>
        <span class="inline-flex items-center gap-1.5">
          <span class="size-3 rounded-[3px] border border-[var(--signal-text)] bg-[var(--signal-soft)]" aria-hidden="true"></span>
          {t().ui.learning}
        </span>
        <span class="inline-flex items-center gap-1.5">
          <span class="size-3 rounded-[3px] border border-[var(--core-error)] bg-[var(--core-error-soft)]" aria-hidden="true"></span>
          {t().ui.dueWeak}
        </span>
      </div>
    </div>
    <div class="pointer-events-none mx-auto mt-4 w-full max-w-3xl">
      <Keyboard learnedKeys={allKeys} showHeatmap={true} guideOnly />
    </div>
    <div class="mt-7 flex flex-wrap justify-center gap-3">
      <Button variant="outline" onclick={replay}>
        <ArrowsClockwise weight="bold" aria-hidden="true" class="size-4" />
        <span>{t().lesson.again}</span>
      </Button>
      <Button href="/lessons">
        <span>{t().nav.lessons}</span>
        <ArrowRight weight="bold" aria-hidden="true" class="size-4" />
      </Button>
    </div>
  </SessionResult>
{/snippet}

<div class="mx-auto w-full max-w-4xl px-4 py-12 sm:px-8">
  <div class="reveal mb-8 flex flex-col items-start gap-2 border-b border-[var(--border-subtle)] pb-5" use:reveal>
    <span class="homing-bar" aria-hidden="true"></span>
    <h1 class="font-display text-3xl font-extrabold tracking-[-0.02em] text-[var(--ink)]">
      {t().review.title}
    </h1>
    <p class="text-sm font-medium text-[var(--ink-muted)]">{t().review.subtitle}</p>
  </div>

  {#if loadError}
    <div
      role="alert"
      class="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] border border-[var(--core-error)]/40 bg-[var(--core-error-soft)] p-5 text-sm font-medium text-[var(--core-error)]"
    >
      <span>{loadError}</span>
      <Button variant="outline" size="sm" onclick={init}>{t().ui.reloadQueue}</Button>
    </div>
  {:else if !loaded}
    <div class="mt-8 flex flex-col gap-4" aria-busy="true" aria-label={t().ui.loadingReview}>
      <Skeleton class="h-6 w-48 rounded-[var(--radius-badge)]" />
      <Skeleton class="h-64 w-full rounded-[var(--radius-card)]" />
    </div>
  {:else if !started && !finished}
    {#if srs.states.size === 0}
      <div
        class="reveal flex flex-col items-center gap-4 rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-8 text-center"
        use:reveal
      >
        <span class="homing-bar" aria-hidden="true"></span>
        <h2 class="font-display text-xl font-bold text-[var(--ink)]">
          {t().ui.newToReviewTitle}
        </h2>
        <p class="max-w-md text-sm text-[var(--ink-muted)]">
          {t().ui.newToReviewDesc}
        </p>
        <div class="mt-2 flex flex-wrap justify-center gap-3">
          <Button href="/lessons/left-home">
            <span>{t().ui.startFirstLesson}</span>
            <ArrowRight weight="bold" aria-hidden="true" class="size-4" />
          </Button>
          <Button variant="outline" href="/lessons">
            <span>{t().nav.lessons}</span>
          </Button>
        </div>
      </div>
    {:else}
      <div
        class="reveal flex flex-col gap-6 rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-6 text-center sm:p-8"
        use:reveal
      >
        <div class="flex flex-col items-center gap-2">
          <h2 class="font-display text-lg font-bold text-[var(--ink)]">
            {t().ui.heatmapTitle}
          </h2>
          <div class="flex flex-wrap items-center justify-center gap-4 text-xs font-medium text-[var(--ink-muted)]">
            <span class="inline-flex items-center gap-1.5">
              <span class="size-3 rounded-[3px] border border-[var(--core-mastery)] bg-[var(--core-mastery-soft)]" aria-hidden="true"></span>
              {t().ui.mastered}
            </span>
            <span class="inline-flex items-center gap-1.5">
              <span class="size-3 rounded-[3px] border border-[var(--signal-text)] bg-[var(--signal-soft)]" aria-hidden="true"></span>
              {t().ui.learning}
            </span>
            <span class="inline-flex items-center gap-1.5">
              <span class="size-3 rounded-[3px] border border-[var(--core-error)] bg-[var(--core-error-soft)]" aria-hidden="true"></span>
              {t().ui.dueWeak}
            </span>
          </div>
        </div>

        <div class="pointer-events-none">
          <Keyboard learnedKeys={allKeys} showHeatmap={true} />
        </div>

        <div class="border-t border-[var(--border-subtle)] pt-6">
          <p class="text-sm font-semibold text-[var(--ink)]">{t().review.nothing}</p>
          <div class="mt-5 flex flex-wrap justify-center gap-3">
            <Button href="/lessons">
              <span>{t().nav.lessons}</span>
              <ArrowRight weight="bold" aria-hidden="true" class="size-4" />
            </Button>
            <Button variant="outline" href="/freestyle">
              <span>{t().nav.freestyle}</span>
            </Button>
          </div>
        </div>
      </div>
    {/if}
  {:else if due.length > 0}
    <div class="flex flex-col gap-6">
      <TypingSession
        allowFocusMode
        focusTitle={t().review.title}
        completion={finished ? renderResult : undefined}
        {words}
        focusKeys={due}
        learnedKeys={allKeys}
        boxed
        onComplete={(res: { state: TypingState }) => {
          const stats = computeStats(res.state);
          resultStats = { wpm: stats.wpm, accuracy: stats.accuracy };
          finished = true;
        }}
      />
    </div>
  {/if}
</div>

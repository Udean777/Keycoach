<script lang="ts">
  import { onMount } from "svelte";
  import { progress } from "$lib/stores/progress.svelte.ts";
  import { compileStages } from "$lib/core/curriculum";
  import { t } from "$lib/i18n/i18n.svelte";
  import { Skeleton } from "$lib/components/ui/skeleton";
  import { reveal } from "$lib/actions/reveal";
  import { Star, LockSimple, ArrowRight } from "phosphor-svelte";

  let loaded = $derived(progress.loaded);
  let loadError = $state<string | null>(null);
  const lessons = compileStages();
  const order = lessons.map((l) => l.id);

  const doneCount = $derived(
    Object.values(progress.lessons).filter((p) => (p.stars ?? 0) >= 1).length,
  );
  const earnedStars = $derived(
    Object.values(progress.lessons).reduce((acc, p) => acc + (p?.stars ?? 0), 0),
  );
  const nextId = $derived(
    lessons.find(
      (l) => progress.isUnlocked(l.id, order) && (progress.get(l.id)?.stars ?? 0) < 1,
    )?.id ?? null,
  );

  const zones = $derived([
    {
      label: t().home.leftHand,
      items: lessons.filter((l) => l.id.startsWith("left-")),
    },
    {
      label: t().home.rightHand,
      items: lessons.filter((l) => l.id.startsWith("right-")),
    },
    {
      label: t().lessons.title,
      items: lessons.filter(
        (l) => !l.id.startsWith("left-") && !l.id.startsWith("right-"),
      ),
    },
  ]);

  async function initLessons() {
    loadError = null;
    try {
      await progress.load();
    } catch (err) {
      console.error("Error initializing lessons page:", err);
      loadError = "Unable to load local lesson progress. Retry or start from Stage 1.";
    }
  }

  onMount(initLessons);
</script>

{#if !loaded}
  <div
    class="mx-auto w-full max-w-4xl px-4 py-12 sm:px-8"
    aria-busy="true"
    aria-label="Loading lessons"
  >
    <div class="mb-10 flex flex-col gap-2">
      <Skeleton class="h-8 w-44 rounded-[var(--radius-key)]" />
      <Skeleton class="h-4 w-72 rounded-[var(--radius-badge)]" />
    </div>
    <div class="flex flex-col gap-8">
      {#each { length: 3 } as _}
        <div class="flex flex-col gap-3">
          <Skeleton class="h-4 w-28 rounded-[var(--radius-badge)]" />
          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {#each { length: 4 } as _}
              <Skeleton class="h-28 w-full rounded-[var(--radius-card)]" />
            {/each}
          </div>
        </div>
      {/each}
    </div>
  </div>
{:else}
  <div class="mx-auto w-full max-w-4xl px-4 py-12 sm:px-8">
    {#if loadError}
      <div
        role="alert"
        class="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] border border-[var(--core-error)]/40 bg-[var(--core-error-soft)] px-4 py-3 text-sm font-medium text-[var(--core-error)]"
      >
        <span>{loadError}</span>
        <button
          type="button"
          onclick={initLessons}
          class="rounded-[var(--radius-badge)] border border-[var(--core-error)] px-3 py-1 text-xs font-bold"
        >
          Retry
        </button>
      </div>
    {/if}

    <section class="reveal mb-10 flex flex-col justify-between gap-4 border-b border-[var(--border-subtle)] pb-6 sm:flex-row sm:items-end" use:reveal>
      <div class="flex flex-col items-start gap-2">
        <span class="homing-bar" aria-hidden="true"></span>
        <h1 class="font-display text-3xl font-extrabold tracking-[-0.02em] text-[var(--ink)]">
          {t().lessons.title}
        </h1>
        <p class="text-sm font-medium text-[var(--ink-muted)]">
          {t().lessons.subtitle}
        </p>
      </div>

      <div class="flex items-center gap-3">
        <div class="rounded-[var(--radius-badge)] border border-[var(--border-subtle)] bg-[var(--surface)] px-3 py-1.5 font-mono text-xs font-semibold text-[var(--ink)] tabular-nums">
          {doneCount}/{lessons.length} {t().lessons.completed}
        </div>
        <div class="inline-flex items-center gap-1.5 rounded-[var(--radius-badge)] border border-[var(--signal-stem)]/35 bg-[var(--signal-soft)] px-3 py-1.5 font-mono text-xs font-semibold text-[var(--signal-text)] tabular-nums">
          <Star weight="fill" aria-hidden="true" class="size-3.5" />
          <span>{earnedStars}/{lessons.length * 3}</span>
        </div>
      </div>
    </section>

    <div class="flex flex-col gap-10">
      {#each zones as zone (zone.label)}
        <section class="flex flex-col gap-3">
          <h2 class="font-mono text-xs font-semibold text-[var(--ink-muted)]">
            {zone.label} ({zone.items.length})
          </h2>

          <div class="reveal-stagger grid grid-cols-1 gap-3.5 sm:grid-cols-2" use:reveal>
            {#each zone.items as lesson, i (lesson.id)}
              {@const stageNum = order.indexOf(lesson.id) + 1}
              {@const p = progress.get(lesson.id)}
              {@const unlocked = progress.isUnlocked(lesson.id, order)}
              {@const stars = p?.stars ?? 0}
              {@const isNext = lesson.id === nextId}
              <div class="reveal-child" style="--i: {i}">
                {#if unlocked}
                  <a
                    href={`/lessons/${lesson.id}`}
                    class="group flex min-h-[112px] flex-col justify-between gap-3 rounded-[var(--radius-card)] border-[1.5px] bg-[var(--surface-elevated)] p-4 transition-[transform,box-shadow,border-color] duration-[70ms] ease-[var(--ease-press)] [@media(hover:hover)]:hover:-translate-y-[1px] active:translate-y-[2px] {isNext
                      ? 'border-[var(--signal-stem)] shadow-[0_3px_0_0_var(--signal-stem)] active:shadow-[0_1px_0_0_var(--signal-stem)]'
                      : stars >= 1
                        ? 'border-[var(--core-mastery)]/65 shadow-[0_3px_0_0_var(--core-mastery-stem)] active:shadow-[0_1px_0_0_var(--core-mastery-stem)]'
                        : 'border-[var(--border-control)] shadow-[0_3px_0_0_var(--border-control)] active:shadow-[0_1px_0_0_var(--border-control)]'}"
                  >
                    <div class="flex items-start justify-between gap-3">
                      <div class="flex items-center gap-3">
                        <span
                          class="grid size-10 shrink-0 place-items-center rounded-[var(--radius-key)] border font-mono text-sm font-semibold tabular-nums {stars >= 1
                            ? 'border-[var(--core-mastery)]/40 bg-[var(--core-mastery-soft)] text-[var(--core-mastery)]'
                            : isNext
                              ? 'border-[var(--signal-stem)] bg-[var(--signal)] text-[var(--signal-fg)]'
                              : 'border-[var(--border-control)] bg-[var(--surface)] text-[var(--ink)]'}"
                        >
                          {String(stageNum).padStart(2, "0")}
                        </span>
                        <div class="min-w-0">
                          <p class="font-display text-base font-bold leading-tight text-[var(--ink)]">
                            {lesson.id}
                          </p>
                          <p class="mt-0.5 font-mono text-xs text-[var(--ink-muted)] capitalize">
                            {lesson.mode}
                          </p>
                        </div>
                      </div>

                      <div class="flex shrink-0 flex-col items-end gap-1">
                        {#if stars > 0}
                          <span class="flex items-center gap-0.5" aria-label={`${stars} of 3 stars`}>
                            {#each [1, 2, 3] as slot}
                              <Star
                                weight={slot <= stars ? "fill" : "regular"}
                                aria-hidden="true"
                                class="size-3.5 {slot <= stars
                                  ? 'text-[var(--signal-text)]'
                                  : 'text-[var(--border-control)]'}"
                              />
                            {/each}
                          </span>
                          <span class="font-mono text-xs font-medium text-[var(--ink-muted)] tabular-nums">
                            {p?.bestWpm ?? 0} WPM · {p?.bestAccuracy ?? 0}%
                          </span>
                        {:else}
                          <span class="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[var(--signal-text)]">
                            <span>{t().home.start}</span>
                            <ArrowRight weight="bold" aria-hidden="true" class="size-3.5" />
                          </span>
                        {/if}
                      </div>
                    </div>

                    <div class="flex flex-wrap items-center gap-1.5">
                      {#each lesson.focus.slice(0, 7) as k, j (j)}
                        <span
                          class="grid h-6 min-w-6 place-items-center rounded-[var(--radius-badge)] border border-[var(--border-control)] bg-[var(--bg)] px-1.5 font-mono text-xs font-semibold uppercase text-[var(--ink)]"
                        >
                          {k}
                        </span>
                      {/each}
                      {#if lesson.focus.length > 7}
                        <span class="grid h-6 min-w-6 place-items-center rounded-[var(--radius-badge)] border border-[var(--border-subtle)] bg-[var(--surface)] px-1.5 font-mono text-xs text-[var(--ink-muted)]">
                          +{lesson.focus.length - 7}
                        </span>
                      {/if}
                    </div>
                  </a>
                {:else}
                  <div
                    aria-disabled="true"
                    class="flex min-h-[112px] cursor-not-allowed flex-col justify-between gap-3 rounded-[var(--radius-card)] border border-dashed border-[var(--border-subtle)] bg-[var(--surface)] p-4 opacity-70"
                  >
                    <div class="flex items-start justify-between gap-3">
                      <div class="flex items-center gap-3">
                        <span class="grid size-10 shrink-0 place-items-center rounded-[var(--radius-key)] border border-[var(--border-subtle)] bg-[var(--bg)] font-mono text-sm font-semibold text-[var(--ink-muted)] tabular-nums">
                          {String(stageNum).padStart(2, "0")}
                        </span>
                        <div class="min-w-0">
                          <p class="font-display text-base font-bold leading-tight text-[var(--ink-muted)]">
                            {lesson.id}
                          </p>
                          <p class="mt-0.5 font-mono text-xs text-[var(--ink-muted)] capitalize">
                            {lesson.mode}
                          </p>
                        </div>
                      </div>
                      <span class="inline-flex items-center gap-1 font-mono text-xs text-[var(--ink-muted)]">
                        <LockSimple weight="bold" aria-hidden="true" class="size-3.5" />
                        <span>{t().lessons.locked}</span>
                      </span>
                    </div>

                    <div class="flex flex-wrap items-center gap-1.5">
                      {#each lesson.focus.slice(0, 6) as k, j (j)}
                        <span class="grid h-6 min-w-6 place-items-center rounded-[var(--radius-badge)] border border-[var(--border-subtle)] bg-[var(--bg)] px-1.5 font-mono text-xs uppercase text-[var(--ink-muted)]">
                          {k}
                        </span>
                      {/each}
                    </div>
                  </div>
                {/if}
              </div>
            {/each}
          </div>
        </section>
      {/each}
    </div>
  </div>
{/if}

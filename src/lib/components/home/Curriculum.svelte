<script lang="ts">
  import { t } from "$lib/i18n/i18n.svelte";
  import { progress } from "$lib/stores/progress.svelte.ts";
  import { LockSimple, Star } from "phosphor-svelte";
  import { reveal } from "$lib/actions/reveal";
  import type { CompiledLesson } from "$lib/core/curriculum";

  let {
    lessons,
    doneCount,
  }: {
    lessons: CompiledLesson[];
    doneCount: number;
  } = $props();

  const order = $derived(lessons.map((x) => x.id));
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
      label: t().nav.lessons,
      items: lessons.filter(
        (l) => !l.id.startsWith("left-") && !l.id.startsWith("right-"),
      ),
    },
  ]);

  const nextId = $derived(
    lessons.find(
      (l) => progress.isUnlocked(l.id, order) && (progress.get(l.id)?.stars ?? 0) < 1,
    )?.id ?? null,
  );
</script>

<section class="py-12 lg:py-20">
  <div class="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
    <div class="flex flex-col items-start gap-2">
      <span class="homing-bar" aria-hidden="true"></span>
      <h2 class="font-display text-2xl font-bold tracking-[-0.02em] text-[var(--ink)] sm:text-3xl [overflow-wrap:anywhere]">
        {t().nav.lessons}
      </h2>
    </div>
    <span class="font-mono text-xs font-semibold text-[var(--ink-muted)] tabular-nums">
      {doneCount}/{lessons.length} {t().lessons.completed}
    </span>
  </div>

  <div class="flex flex-col gap-8">
    {#each zones as zone (zone.label)}
      <div class="flex flex-col gap-3">
        <h3 class="font-mono text-xs font-semibold text-[var(--ink-muted)]">
          {zone.label} ({zone.items.length})
        </h3>
        <ol class="reveal-stagger grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3" use:reveal>
          {#each zone.items as lesson, i (lesson.id)}
            {@const p = progress.get(lesson.id)}
            {@const open = progress.isUnlocked(lesson.id, order)}
            {@const stars = p?.stars ?? 0}
            {@const isNext = lesson.id === nextId}
            <li class="reveal-child" style="--i: {i}">
              {#if open}
                <a
                  href={`/lessons/${lesson.id}`}
                  class="group relative flex min-h-[116px] flex-col gap-3 rounded-[var(--radius-card)] border-[1.5px] bg-[var(--surface-elevated)] p-4 transition-[transform,box-shadow,border-color] duration-[70ms] ease-[var(--ease-press)] [@media(hover:hover)]:hover:-translate-y-[1px] active:translate-y-[2px] {isNext
                    ? 'border-[var(--signal-stem)] shadow-[0_3px_0_0_var(--signal-stem)] active:shadow-[0_1px_0_0_var(--signal-stem)]'
                    : stars >= 1
                      ? 'border-[var(--core-mastery)]/60 shadow-[0_3px_0_0_var(--core-mastery-stem)] active:shadow-[0_1px_0_0_var(--core-mastery-stem)]'
                      : 'border-[var(--border-control)] shadow-[0_3px_0_0_var(--border-control)] active:shadow-[0_1px_0_0_var(--border-control)]'}"
                >
                  <div class="flex items-center justify-between gap-2">
                    <span class="font-mono text-xs font-semibold text-[var(--ink-muted)] tabular-nums">
                      {String(order.indexOf(lesson.id) + 1).padStart(2, "0")}
                    </span>
                    {#if isNext}
                      <span class="homing-bar" aria-hidden="true"></span>
                    {:else}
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
                    {/if}
                  </div>

                  <span class="font-display text-base font-bold tracking-[-0.01em] text-[var(--ink)] [overflow-wrap:anywhere]">
                    {lesson.id}
                  </span>

                  <div class="mt-auto flex flex-wrap gap-1.5">
                    {#each lesson.focus.slice(0, 6) as k, j (j)}
                      <span
                        class="grid h-7 min-w-7 place-items-center rounded-[var(--radius-badge)] border border-[var(--border-control)] bg-[var(--bg)] px-1.5 font-mono text-xs font-semibold uppercase text-[var(--ink)]"
                      >
                        {k}
                      </span>
                    {/each}
                    {#if lesson.focus.length > 6}
                      <span class="grid h-7 min-w-7 place-items-center rounded-[var(--radius-badge)] border border-[var(--border-subtle)] bg-[var(--surface)] px-1.5 font-mono text-xs font-semibold text-[var(--ink-muted)]">
                        +{lesson.focus.length - 6}
                      </span>
                    {/if}
                  </div>
                </a>
              {:else}
                <div
                  aria-disabled="true"
                  class="flex min-h-[116px] cursor-not-allowed flex-col gap-3 rounded-[var(--radius-card)] border border-dashed border-[var(--border-subtle)] bg-[var(--surface)] p-4 opacity-70"
                >
                  <div class="flex items-center justify-between gap-2">
                    <span class="font-mono text-xs font-semibold text-[var(--ink-muted)] tabular-nums">
                      {String(order.indexOf(lesson.id) + 1).padStart(2, "0")}
                    </span>
                    <LockSimple weight="bold" aria-hidden="true" class="size-4 text-[var(--ink-muted)]" />
                  </div>
                  <span class="font-display text-base font-bold tracking-[-0.01em] text-[var(--ink-muted)]">
                    {lesson.id}
                  </span>
                  <span class="mt-auto font-mono text-xs text-[var(--ink-muted)]">
                    {t().lessons.locked}
                  </span>
                </div>
              {/if}
            </li>
          {/each}
        </ol>
      </div>
    {/each}
  </div>
</section>

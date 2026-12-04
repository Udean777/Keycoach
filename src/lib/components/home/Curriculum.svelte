<script lang="ts">
  import { t, stageTitle } from "$lib/i18n/i18n.svelte";
  import { progress } from "$lib/stores/progress.svelte.ts";
  import { Button } from "$lib/components/ui/button";
  import { ArrowRight, CheckCircle } from "phosphor-svelte";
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
      id: "left",
      label: t().zones.left,
      items: lessons.filter((l) => l.id.startsWith("left-")),
    },
    {
      id: "right",
      label: t().zones.right,
      items: lessons.filter((l) => l.id.startsWith("right-")),
    },
    {
      id: "full",
      label: t().zones.full,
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

<section class="py-12 lg:py-16">
  <div class="mb-8 flex flex-wrap items-end justify-between gap-4">
    <div class="flex flex-col items-start gap-2">
      <span class="homing-bar" aria-hidden="true"></span>
      <h2 class="font-display text-2xl font-bold tracking-[-0.02em] text-[var(--ink)] sm:text-3xl [overflow-wrap:anywhere]">
        {t().nav.lessons}
      </h2>
      <p class="font-mono text-xs font-semibold text-[var(--ink-muted)] tabular-nums">
        {doneCount}/{lessons.length} {t().lessons.completed}
      </p>
    </div>

    <Button variant="outline" href="/lessons">
      <span>{t().nav.lessons}</span>
      <ArrowRight weight="bold" aria-hidden="true" class="size-4" />
    </Button>
  </div>

  <div class="reveal-stagger grid grid-cols-1 gap-4 md:grid-cols-3" use:reveal>
    {#each zones as zone, i (zone.id)}
      {@const zoneDone = zone.items.filter((l) => (progress.get(l.id)?.stars ?? 0) >= 1).length}
      {@const nextInZone = zone.items.find((l) => l.id === nextId) ?? zone.items.find((l) => progress.isUnlocked(l.id, order))}
      <div
        class="reveal-child flex flex-col gap-4 rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-5"
        style="--i: {i}"
      >
        <div class="flex items-center justify-between gap-2">
          <h3 class="font-display text-lg font-bold text-[var(--ink)]">
            {zone.label}
          </h3>
          <span class="font-mono text-xs font-semibold text-[var(--ink-muted)] tabular-nums">
            {zoneDone}/{zone.items.length}
          </span>
        </div>

        <ul class="flex flex-col gap-1.5 text-sm">
          {#each zone.items as lesson (lesson.id)}
            {@const done = (progress.get(lesson.id)?.stars ?? 0) >= 1}
            {@const isNext = lesson.id === nextId}
            <li class="flex items-center justify-between gap-2 text-[var(--ink-muted)]">
              <span class={isNext ? "font-semibold text-[var(--ink)]" : ""}>
                {stageTitle(lesson.id)}
              </span>
              {#if done}
                <CheckCircle weight="fill" aria-hidden="true" class="size-4 shrink-0 text-[var(--core-mastery)]" />
              {:else if isNext}
                <span class="rounded-[var(--radius-badge)] bg-[var(--signal-soft)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--signal-text)]">
                  {t().ui.nextBadge}
                </span>
              {/if}
            </li>
          {/each}
        </ul>

        {#if nextInZone}
          <Button
            href={`/lessons/${nextInZone.id}`}
            variant={nextInZone.id === nextId ? "default" : "outline"}
            class="mt-auto w-full"
          >
            <span>{stageTitle(nextInZone.id)}</span>
            <ArrowRight weight="bold" aria-hidden="true" class="size-4" />
          </Button>
        {/if}
      </div>
    {/each}
  </div>
</section>

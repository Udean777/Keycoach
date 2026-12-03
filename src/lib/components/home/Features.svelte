<script lang="ts">
  import { t } from "$lib/i18n/i18n.svelte";
  import { Keyboard, Brain, Trophy } from "phosphor-svelte";
  import { reveal } from "$lib/actions/reveal";

  const features = [
    {
      icon: Keyboard,
      title: () => t().home.feature1Title,
      desc: () => t().home.feature1Desc,
    },
    {
      icon: Brain,
      title: () => t().home.feature2Title,
      desc: () => t().home.feature2Desc,
    },
    {
      icon: Trophy,
      title: () => t().home.feature3Title,
      desc: () => t().home.feature3Desc,
    },
  ];
</script>

<section class="py-12 lg:py-20">
  <div class="grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-start lg:gap-14">
    <div class="reveal flex flex-col items-start gap-3 lg:sticky lg:top-24" use:reveal>
      <span class="homing-bar" aria-hidden="true"></span>
      <h2 class="font-display text-2xl font-bold tracking-[-0.02em] text-[var(--ink)] sm:text-3xl lg:text-4xl [overflow-wrap:anywhere]">
        {t().home.featureSectionTitle}
      </h2>
      <p class="max-w-sm text-sm font-medium leading-relaxed text-[var(--ink-muted)]">
        {t().home.featureTagline}
      </p>
    </div>

    <div
      class="reveal divide-y divide-[var(--border-subtle)] rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--surface-elevated)]"
      use:reveal
    >
      {#each features as f, i (i)}
        <div class="reveal-child flex items-start gap-4 p-5 sm:p-6" style="--i: {i}">
          <span
            class="grid size-11 shrink-0 place-items-center rounded-[var(--radius-key)] border border-[var(--border-control)] bg-[var(--surface)] text-[var(--ink)] shadow-[0_2px_0_0_var(--border-control)]"
          >
            <f.icon weight="duotone" aria-hidden="true" class="size-5" />
          </span>
          <div class="min-w-0">
            <h3 class="font-display text-lg font-bold tracking-[-0.01em] text-[var(--ink)]">
              {f.title()}
            </h3>
            <p class="mt-1 text-sm font-medium leading-relaxed text-[var(--ink-muted)]">
              {f.desc()}
            </p>
          </div>
        </div>
      {/each}
    </div>
  </div>
</section>

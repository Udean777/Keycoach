<script lang="ts">
  import { onMount } from "svelte";
  import { progress } from "$lib/stores/progress.svelte.ts";
  import { srs } from "$lib/stores/srs.svelte.ts";
  import { compileStages } from "$lib/core/curriculum";
  import { dueKeys } from "$lib/srs/srs";
  import { keyboardMode } from "$lib/stores/keyboard-mode.svelte";
  import { t, getLang } from "$lib/i18n/i18n.svelte";
  import { Button } from "$lib/components/ui/button";
  import { Skeleton } from "$lib/components/ui/skeleton";
  import Hero from "$lib/components/home/Hero.svelte";
  import Features from "$lib/components/home/Features.svelte";
  import Curriculum from "$lib/components/home/Curriculum.svelte";

  let loaded = $derived(progress.loaded);
  let loadError = $state<string | null>(null);
  let shownPct = $state(0);

  const lessons = compileStages();
  const total = lessons.length;
  const order = lessons.map((x) => x.id);

  const doneCount = $derived(
    Object.values(progress.lessons).filter((p) => (p.stars ?? 0) >= 1).length,
  );
  const pct = $derived(total === 0 ? 0 : Math.round((doneCount / total) * 100));
  const next = $derived(
    lessons.find(
      (l) =>
        progress.isUnlocked(l.id, order) &&
        (progress.get(l.id)?.stars ?? 0) < 1,
    ),
  );
  const dueCount = $derived(
    dueKeys(srs.states, lessons[lessons.length - 1]?.keys ?? [], Date.now()).length,
  );

  $effect(() => {
    if (!loaded) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduce) {
      shownPct = pct;
      return;
    }
    const start = performance.now();
    const dur = 600;
    let raf = 0;
    const step = (t: number) => {
      const e = Math.min(1, (t - start) / dur);
      const eased = 1 - Math.pow(1 - e, 3);
      shownPct = Math.round(eased * pct);
      if (e < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  });

  async function initHome() {
    loadError = null;
    try {
      await progress.load();
      await srs.load(getLang());
    } catch (err) {
      console.error("Error initializing homepage:", err);
      loadError = t().ui.loadError;
    }
  }

  onMount(initHome);
</script>

{#if keyboardMode.current === "screen"}
  <section class="mx-auto flex w-full max-w-2xl flex-col items-start gap-4 px-4 py-12 sm:px-8">
    <span class="homing-bar" aria-hidden="true"></span>
    <h1 class="font-display text-3xl font-bold">{t().nav.freestyle}</h1>
    <p class="text-[var(--ink-muted)]">{t().ui.screenModeNote}</p>
    <div class="mt-2 flex flex-wrap gap-3">
      <Button class="min-h-11" href="/freestyle">{t().typing.openFreestyle}</Button>
      <Button class="min-h-11" variant="outline" onclick={() => keyboardMode.set("physical")}>
        {t().typing.usePhysical}
      </Button>
    </div>
  </section>
{:else if !loaded}
  <div
    class="mx-auto flex w-full max-w-6xl flex-col gap-12 px-4 py-14 sm:px-8"
    aria-busy="true"
    aria-label={t().ui.loadingProgress}
  >
    <div class="grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
      <div class="flex flex-col gap-4">
        <Skeleton class="h-14 w-4/5 rounded-[var(--radius-key)]" />
        <Skeleton class="h-6 w-2/3 rounded-[var(--radius-badge)]" />
        <div class="mt-2 flex gap-3">
          <Skeleton class="h-12 w-48 rounded-[var(--radius-key)]" />
        </div>
      </div>
      <Skeleton class="h-64 w-full rounded-[var(--radius-card)]" />
    </div>
    <Skeleton class="h-72 w-full rounded-[var(--radius-card)]" />
  </div>
{:else}
  <div class="mx-auto flex w-full max-w-6xl flex-col px-4 sm:px-8">
    {#if loadError}
      <div
        role="alert"
        class="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] border border-[var(--core-error)]/40 bg-[var(--core-error-soft)] px-4 py-3 text-sm font-medium text-[var(--core-error)]"
      >
        <span>{loadError}</span>
        <button
          type="button"
          onclick={initHome}
          class="rounded-[var(--radius-badge)] border border-[var(--core-error)] px-3 py-1 text-xs font-bold hover:bg-[var(--core-error)] hover:text-[var(--core-error-fg)]"
        >
          {t().ui.retry}
        </button>
      </div>
    {/if}
    <Hero {next} {dueCount} {total} {doneCount} {shownPct} />
    <Features />
    <Curriculum {lessons} {doneCount} />
  </div>
{/if}

<script lang="ts">
  import { t } from "$lib/i18n/i18n.svelte";
  import { Button } from "$lib/components/ui/button";
  import { ArrowRight } from "phosphor-svelte";
  import { reveal } from "$lib/actions/reveal";
  import type { CompiledLesson } from "$lib/core/curriculum";

  let { next }: { next: CompiledLesson | undefined } = $props();
  const targetLessonId = $derived(next ? next.id : "left-home");
</script>

<section class="py-12 lg:py-20">
  <div
    class="reveal flex flex-col items-start justify-between gap-6 rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--surface)] p-6 sm:flex-row sm:items-center sm:p-10"
    use:reveal
  >
    <div class="flex max-w-xl flex-col items-start gap-3">
      <span class="homing-bar" aria-hidden="true"></span>
      <h2 class="font-display text-2xl font-bold leading-tight tracking-[-0.02em] text-[var(--ink)] sm:text-3xl [overflow-wrap:anywhere]">
        {t().home.ctaTitle}
      </h2>
      <p class="text-sm font-medium text-[var(--ink-muted)] sm:text-base">
        {t().home.subtitle}
      </p>
    </div>

    <Button href={`/lessons/${targetLessonId}`} size="lg" class="w-full shrink-0 sm:w-auto">
      <span>{next ? `${t().home.continue}: ${next.id}` : t().home.ctaBtn}</span>
      <ArrowRight weight="bold" aria-hidden="true" class="size-4" />
    </Button>
  </div>
</section>

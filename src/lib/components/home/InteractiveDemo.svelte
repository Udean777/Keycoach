<script lang="ts">
  import { t } from "$lib/i18n/i18n.svelte";
  import VirtualKeyboard from "$lib/components/Keyboard.svelte";
  import { reveal } from "$lib/actions/reveal";
</script>

<section class="py-10 lg:py-16">
  <div
    class="reveal overflow-hidden rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--surface-elevated)]"
    use:reveal
  >
    <div class="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--surface)] px-5 py-3.5 sm:px-6">
      <div class="flex items-center gap-2.5">
        <span class="homing-bar" aria-hidden="true"></span>
        <span class="font-mono text-xs font-semibold text-[var(--ink)]">
          {t().home.interactiveCoach}
        </span>
      </div>
      <div class="hidden items-center gap-1.5 sm:flex" aria-hidden="true">
        {#each ["a", "s", "d", "f", "j", "k", "l", ";"] as key (key)}
          <span
            class="grid h-6 min-w-6 place-items-center rounded-[var(--radius-badge)] border border-[var(--border-control)] bg-[var(--surface-elevated)] px-1 font-mono text-xs font-semibold uppercase text-[var(--ink)] shadow-[0_1.5px_0_0_var(--border-control)]"
          >
            {key}
          </span>
        {/each}
      </div>
    </div>

    <div class="grid gap-8 p-5 sm:p-7 lg:grid-cols-[minmax(0,0.45fr)_minmax(0,1.55fr)] lg:items-center lg:gap-10">
      <div class="flex flex-col gap-3 lg:border-r lg:border-[var(--border-subtle)] lg:pr-8">
        <h2 class="font-display text-2xl font-bold tracking-[-0.02em] text-[var(--ink)] [overflow-wrap:anywhere]">
          {t().home.subtitle}
        </h2>
        <p class="text-sm font-medium leading-relaxed text-[var(--ink-muted)]">
          {t().app.tagline}
        </p>
      </div>
      <div class="min-w-0">
        <VirtualKeyboard
          focusKeys={["f", "j", "d", "k"]}
          learnedKeys={["a", "s", "d", "f", "j", "k", "l", ";"]}
          target="f"
        />
      </div>
    </div>
  </div>
</section>

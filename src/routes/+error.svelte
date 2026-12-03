<script lang="ts">
  import { page } from "$app/state";
  import { Button } from "$lib/components/ui/button";
  import { t } from "$lib/i18n/i18n.svelte";
</script>

<div class="mx-auto flex w-full max-w-md flex-col items-center justify-center px-4 py-24 text-center">
  <div class="flex w-full flex-col items-center gap-4 rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-8">
    <span class="homing-bar" aria-hidden="true"></span>
    <span class="font-mono text-4xl font-semibold tabular-nums text-[var(--ink)]">
      {page.status}
    </span>
    <h1 class="font-display text-xl font-bold text-[var(--ink)]">
      {page.error?.message ?? "Page not found or an unexpected error occurred."}
    </h1>
    <div class="mt-3 flex flex-wrap justify-center gap-3">
      <Button href="/lessons">{t().nav.lessons}</Button>
      <Button variant="outline" href="/">{t().nav.home}</Button>
    </div>
  </div>
</div>

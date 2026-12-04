<script lang="ts">
  import { t } from "$lib/i18n/i18n.svelte";
  import { keyboardMode, type KeyboardMode } from "$lib/stores/keyboard-mode.svelte";

  const id = $props.id();
</script>

<div class="flex flex-wrap items-center gap-x-2 gap-y-1">
  <label for={id} class="text-sm font-semibold">{t().typing.keyboard}</label>
  <select
    {id}
    class="min-h-11 max-w-full rounded-[var(--radius-key)] border border-[var(--border-control)] bg-[var(--surface-elevated)] px-2 text-sm text-[var(--ink)]"
    value={keyboardMode.current}
    onchange={(event) => keyboardMode.set(event.currentTarget.value as KeyboardMode)}
  >
    <option value="screen">{t().typing.screen}</option>
    <option value="physical">{t().typing.physical}</option>
  </select>
</div>

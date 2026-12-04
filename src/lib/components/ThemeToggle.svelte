<script lang="ts">
  import { Button } from "$lib/components/ui/button";
  import { Sun, Moon } from "phosphor-svelte";
  import { toggleMode } from "mode-watcher";
  import { t } from "$lib/i18n/i18n.svelte";
</script>

<Button
  variant="outline"
  size="icon"
  onclick={toggleMode}
  class="relative shadow-[0_2px_0_0_var(--border-control)] [@media(hover:hover)]:hover:shadow-[0_3px_0_0_var(--border-control)] active:translate-y-[1px] active:shadow-[0_1px_0_0_var(--border-control)]"
  aria-label={t().ui.toggleTheme}
>
  <Moon
    weight="bold"
    aria-hidden="true"
    class="size-4 rotate-0 scale-100 transition-[transform,opacity] duration-150 dark:-rotate-90 dark:scale-0"
  />
  <Sun
    weight="bold"
    aria-hidden="true"
    class="absolute size-4 rotate-90 scale-0 transition-[transform,opacity] duration-150 dark:rotate-0 dark:scale-100"
  />
</Button>

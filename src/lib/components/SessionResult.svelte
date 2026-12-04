<script lang="ts">
  import { onMount, tick, type Snippet } from "svelte";
  import { X } from "phosphor-svelte";
  import { Button } from "$lib/components/ui/button";
  import { t } from "$lib/i18n/i18n.svelte";

  let { title, exitFullscreen, children }: {
    title: string;
    exitFullscreen?: () => Promise<void>;
    children: Snippet;
  } = $props();
  const titleId = $props.id();
  let open = $state(true);
  let dialog = $state<HTMLDialogElement>();
  let heading = $state<HTMLHeadingElement>();

  onMount(() => {
    dialog?.showModal();
    heading?.focus();
  });

  async function leaveFocus() {
    await exitFullscreen?.();
    heading?.focus();
  }

  function dismiss() {
    open = false;
  }
</script>

{#snippet headingAndResult()}
  <h2 id={titleId} bind:this={heading} tabindex="-1" class="mx-auto w-fit font-display text-2xl font-extrabold text-[var(--ink)]">
    {title}
  </h2>
  {@render children()}
  {#if exitFullscreen}
    <div class="mt-4">
      <Button variant="ghost" class="min-h-11 whitespace-normal" onclick={leaveFocus}>
        {t().typing.exitFocus}
      </Button>
    </div>
  {/if}
{/snippet}

{#if open}
  <dialog
    bind:this={dialog}
    aria-labelledby={titleId}
    onclose={dismiss}
    class="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-2xl overflow-auto overscroll-contain rounded-[var(--radius-card)] border border-[var(--border-control)] bg-[var(--surface-elevated)] p-4 text-center text-[var(--ink)] shadow-xl sm:p-6"
  >
    <button
      type="button"
      aria-label={t().typing.closeResults}
      onclick={() => dialog?.close()}
      class="mb-2 ml-auto grid size-11 place-items-center rounded-[var(--radius-key)] border border-[var(--border-control)] hover:bg-[var(--surface)]"
    >
      <X weight="bold" class="size-4" aria-hidden="true" />
    </button>
    {@render headingAndResult()}
  </dialog>
{/if}

<style>
  dialog::backdrop {
    background: color-mix(in oklch, var(--bg) 85%, transparent);
  }
</style>

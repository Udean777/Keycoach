<script lang="ts">
  import KeyboardModeSelect from "$lib/components/KeyboardModeSelect.svelte";
  import { onMount } from "svelte";
  import { langs, getLang, setLang, t } from "$lib/i18n/i18n.svelte";
  import { srs } from "$lib/stores/srs.svelte.ts";
  import { progress } from "$lib/stores/progress.svelte.ts";
  import type { Language } from "$lib/i18n/i18n.svelte";
  import { Check, WarningCircle } from "phosphor-svelte";
  import * as AlertDialog from "$lib/components/ui/alert-dialog";
  import { Button } from "$lib/components/ui/button";
  import { reveal } from "$lib/actions/reveal";

  const flagMap: Record<Language, string> = {
    en: "gb",
    id: "id",
    es: "es",
    de: "de",
    ru: "ru",
  };

  function pick(lang: Language) {
    setLang(lang);
    void srs.load(lang);
  }

  let resetOpen = $state(false);
  let resetting = $state(false);
  let resetFeedback = $state<{ ok: boolean; text: string } | null>(null);
  let currentSoundTheme = $state("mechanical");
  let typingFont = $state<"ibm" | "atkinson">("ibm");

  async function handleReset() {
    resetting = true;
    resetFeedback = null;
    try {
      await Promise.all([progress.reset(), srs.reset()]);
      resetFeedback = { ok: true, text: t().ui.resetSuccess };
    } catch {
      resetFeedback = { ok: false, text: t().ui.resetError };
    } finally {
      resetting = false;
      resetOpen = false;
    }
  }

  function setTypingFont(font: "ibm" | "atkinson") {
    typingFont = font;
    if (typeof window === "undefined") return;
    localStorage.setItem("typingFont", font);
    if (font === "atkinson") {
      document.documentElement.dataset.typingFont = "atkinson";
      if (!document.getElementById("atkinson-mono-font")) {
        const link = document.createElement("link");
        link.id = "atkinson-mono-font";
        link.rel = "stylesheet";
        link.href =
          "https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Mono:wght@400;700&display=swap";
        document.head.appendChild(link);
      }
    } else {
      delete document.documentElement.dataset.typingFont;
    }
  }

  onMount(() => {
    currentSoundTheme = localStorage.getItem("soundTheme") || "mechanical";
    const savedFont = localStorage.getItem("typingFont");
    typingFont = savedFont === "atkinson" ? "atkinson" : "ibm";
  });
</script>

<div class="mx-auto w-full max-w-2xl px-4 py-12 sm:px-8">
  <div class="reveal mb-10 flex flex-col items-start gap-2 border-b border-[var(--border-subtle)] pb-5" use:reveal>
    <span class="homing-bar" aria-hidden="true"></span>
    <h1 class="font-display text-3xl font-extrabold tracking-[-0.02em] text-[var(--ink)]">
      {t().settings.title}
    </h1>
    <p class="text-sm font-medium text-[var(--ink-muted)]">
      {t().settings.preferences}
    </p>
  </div>

  <div class="mb-10"><KeyboardModeSelect /></div>

  <section class="flex flex-col gap-3">
    <h2 class="font-display text-lg font-bold text-[var(--ink)]">
      {t().settings.language}
    </h2>
    <div class="flex flex-col gap-2">
      {#each langs as l (l.id)}
        {@const selected = getLang() === l.id}
        <button
          type="button"
          onclick={() => pick(l.id)}
          aria-pressed={selected}
          class="flex min-h-12 w-full items-center justify-between rounded-[var(--radius-key)] border-[1.5px] px-4 py-3 text-sm font-semibold transition-[transform,box-shadow,border-color,background-color] duration-[70ms] active:translate-y-[1px] {selected
            ? 'border-[var(--signal-stem)] bg-[var(--signal-soft)] text-[var(--ink)] shadow-[0_2px_0_0_var(--signal-stem)]'
            : 'border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--ink)] hover:border-[var(--border-control)]'}"
        >
          <span class="flex items-center gap-3">
            <img
              src="https://flagcdn.com/w40/{flagMap[l.id]}.png"
              width="24"
              height="16"
              alt=""
              class="rounded-[2px]"
            />
            <span>{l.label}</span>
          </span>
          {#if selected}
            <span class="grid size-6 place-items-center rounded-[var(--radius-badge)] bg-[var(--signal)] text-[var(--signal-fg)]">
              <Check weight="bold" aria-hidden="true" class="size-3.5" />
            </span>
          {/if}
        </button>
      {/each}
    </div>
  </section>

  <section class="mt-10 flex flex-col gap-3">
    <h2 class="font-display text-lg font-bold text-[var(--ink)]">
      {t().ui.typingFontTitle}
    </h2>
    <div class="flex flex-col gap-2">
      {#each [
        {
          id: "ibm" as const,
          label: t().ui.fontIbmLabel,
          desc: t().ui.fontIbmDesc,
        },
        {
          id: "atkinson" as const,
          label: t().ui.fontAtkinsonLabel,
          desc: t().ui.fontAtkinsonDesc,
        },
      ] as fontOpt (fontOpt.id)}
        {@const selected = typingFont === fontOpt.id}
        <button
          type="button"
          onclick={() => setTypingFont(fontOpt.id)}
          aria-pressed={selected}
          class="flex min-h-12 w-full items-center justify-between gap-4 rounded-[var(--radius-key)] border-[1.5px] px-4 py-3 text-left transition-[transform,box-shadow,border-color,background-color] duration-[70ms] active:translate-y-[1px] {selected
            ? 'border-[var(--signal-stem)] bg-[var(--signal-soft)] text-[var(--ink)] shadow-[0_2px_0_0_var(--signal-stem)]'
            : 'border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--ink)] hover:border-[var(--border-control)]'}"
        >
          <span class="flex flex-col gap-0.5">
            <span class="text-sm font-semibold">{fontOpt.label}</span>
            <span class="text-xs text-[var(--ink-muted)]">{fontOpt.desc}</span>
          </span>
          {#if selected}
            <span class="grid size-6 shrink-0 place-items-center rounded-[var(--radius-badge)] bg-[var(--signal)] text-[var(--signal-fg)]">
              <Check weight="bold" aria-hidden="true" class="size-3.5" />
            </span>
          {/if}
        </button>
      {/each}
    </div>
  </section>

  <section class="mt-10 flex flex-col gap-3">
    <h2 class="font-display text-lg font-bold text-[var(--ink)]">
      {t().settings.soundTheme}
    </h2>
    <div class="flex flex-col gap-2">
      {#each [
        { id: "mechanical", label: t().settings.soundMech },
        { id: "arcade", label: t().settings.soundArcade },
        { id: "typewriter", label: t().settings.soundType },
        { id: "silent", label: t().settings.soundSilent },
      ] as theme (theme.id)}
        {@const selected = currentSoundTheme === theme.id}
        <button
          type="button"
          onclick={() => {
            if (typeof window !== "undefined") {
              localStorage.setItem("soundTheme", theme.id);
              currentSoundTheme = theme.id;
            }
          }}
          aria-pressed={selected}
          class="flex min-h-12 w-full items-center justify-between rounded-[var(--radius-key)] border-[1.5px] px-4 py-3 text-sm font-semibold transition-[transform,box-shadow,border-color,background-color] duration-[70ms] active:translate-y-[1px] {selected
            ? 'border-[var(--signal-stem)] bg-[var(--signal-soft)] text-[var(--ink)] shadow-[0_2px_0_0_var(--signal-stem)]'
            : 'border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--ink)] hover:border-[var(--border-control)]'}"
        >
          <span>{theme.label}</span>
          {#if selected}
            <span class="grid size-6 place-items-center rounded-[var(--radius-badge)] bg-[var(--signal)] text-[var(--signal-fg)]">
              <Check weight="bold" aria-hidden="true" class="size-3.5" />
            </span>
          {/if}
        </button>
      {/each}
    </div>
  </section>

  <section class="mt-12 rounded-[var(--radius-card)] border border-[var(--core-error)]/40 bg-[var(--core-error-soft)] p-5 sm:p-6">
    <div class="flex items-start gap-3">
      <WarningCircle weight="bold" aria-hidden="true" class="mt-0.5 size-5 shrink-0 text-[var(--core-error)]" />
      <div class="flex flex-col gap-1">
        <h2 class="font-display text-lg font-bold text-[var(--ink)]">
          {t().settings.resetTitle}
        </h2>
        <p class="text-sm text-[var(--ink-muted)]">{t().settings.resetDesc}</p>
      </div>
    </div>

    <div class="mt-5">
      <AlertDialog.Root bind:open={resetOpen}>
        <AlertDialog.Trigger class="w-full sm:w-auto">
          {#snippet child({ props })}
            <Button {...props} variant="destructive" class="w-full sm:w-auto">
              {t().settings.reset}
            </Button>
          {/snippet}
        </AlertDialog.Trigger>
        <AlertDialog.Content>
          <AlertDialog.Header>
            <AlertDialog.Title>{t().settings.resetConfirm}</AlertDialog.Title>
            <AlertDialog.Description>
              {t().settings.resetConfirmDesc}
            </AlertDialog.Description>
          </AlertDialog.Header>
          <AlertDialog.Footer>
            <AlertDialog.Cancel disabled={resetting}>{t().settings.cancel}</AlertDialog.Cancel>
            <AlertDialog.Action
              disabled={resetting}
              onclick={handleReset}
            >
              {t().settings.reset}
            </AlertDialog.Action>
          </AlertDialog.Footer>
        </AlertDialog.Content>
      </AlertDialog.Root>
    </div>

    {#if resetFeedback}
      <p
        role="status"
        class="mt-3 text-xs font-semibold {resetFeedback.ok ? 'text-[var(--core-mastery)]' : 'text-[var(--core-error)]'}"
      >
        {resetFeedback.text}
      </p>
    {/if}
  </section>
</div>

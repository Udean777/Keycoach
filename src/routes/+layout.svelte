<script lang="ts">
  import "./layout.css";

  import {
    House,
    GraduationCap,
    ArrowsClockwise,
    Keyboard,
    GearSix,
    X,
    List,
  } from "phosphor-svelte";
  import { page } from "$app/state";
  import { ModeWatcher } from "mode-watcher";
  import KeyboardModeSelect from "$lib/components/KeyboardModeSelect.svelte";
  import { keyboardMode } from "$lib/stores/keyboard-mode.svelte";
  import { Button } from "$lib/components/ui/button";
  import ThemeToggle from "$lib/components/ThemeToggle.svelte";
  import * as Select from "$lib/components/ui/select";
  import { t, langs, getLang, setLang, stageTitle } from "$lib/i18n/i18n.svelte";
  import { srs } from "$lib/stores/srs.svelte.ts";
  import { compileStages } from "$lib/core/curriculum";
  import { dueKeys } from "$lib/srs/srs";
  import { onMount } from "svelte";
  import { fly } from "svelte/transition";
  import type { Language } from "$lib/i18n/i18n.svelte";

  const flagMap: Record<Language, string> = {
    en: "gb",
    id: "id",
    es: "es",
    de: "de",
    ru: "ru",
  };

  const allLessonKeys = compileStages().at(-1)?.keys ?? [];
  const dueCount = $derived(
    dueKeys(srs.states, allLessonKeys, Date.now()).length,
  );

  function applyTypingFontPreference() {
    if (typeof document === "undefined") return;
    const pref = localStorage.getItem("typingFont") || "ibm";
    if (pref === "atkinson") {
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
    void srs.load(getLang());
    applyTypingFontPreference();
  });

  $effect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = getLang();
    }
  });

  const name = () => t().app.name;
  const tagline = () => t().app.tagline;
  const path = () => page.url.pathname;
  const origin = () => page.url.origin;

  const seo = () => {
    const p = path();
    if (p === "/")
      return { title: `${name()} | ${tagline()}`, desc: tagline() };
    if (p === "/lessons")
      return {
        title: `${t().lessons.title} | ${name()}`,
        desc: t().lessons.subtitle,
      };
    if (p === "/review")
      return {
        title: `${t().review.title} | ${name()}`,
        desc: t().review.subtitle,
      };
    if (p === "/freestyle")
      return {
        title: `${t().freestyle.title} | ${name()}`,
        desc: t().freestyle.subtitle,
      };
    if (p === "/settings")
      return {
        title: `${t().settings.title} | ${name()}`,
        desc: t().settings.language,
      };
    if (p.startsWith("/lessons/")) {
      const stageId = p.slice("/lessons/".length);
      return {
        title: `${stageTitle(stageId)} | ${name()}`,
        desc: t().lesson.goals,
      };
    }
    return { title: name(), desc: tagline() };
  };
  const canonical = () => origin() + path();
  const jsonText = () =>
    JSON.stringify({
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: name(),
      description: tagline(),
      url: origin(),
    });

  const links = [
    { href: "/", label: () => t().nav.home, icon: House },
    { href: "/lessons", label: () => t().nav.lessons, icon: GraduationCap },
    { href: "/review", label: () => t().nav.review, icon: ArrowsClockwise },
    { href: "/freestyle", label: () => t().nav.freestyle, icon: Keyboard },
    { href: "/settings", label: () => t().settings.title, icon: GearSix },
  ];

  function needsPhysicalKeyboard(href: string) {
    return href === "/review" || href === "/lessons" || href.startsWith("/lessons/");
  }

  const visibleLinks = $derived(links.filter(
    ({ href }) => keyboardMode.current === "physical" || !needsPhysicalKeyboard(href),
  ));
  const showKeyboardGate = $derived(
    keyboardMode.current === "screen" && needsPhysicalKeyboard(page.url.pathname),
  );

  function isActive(href: string): boolean {
    const current = page.url.pathname;
    if (href === "/") return current === "/";
    return current === href || current.startsWith(`${href}/`);
  }

  let { children } = $props();
  let menuOpen = $state(false);
  let menuTrigger = $state<HTMLButtonElement | null>(null);
  let mobileNav = $state<HTMLElement | null>(null);

  function openMenu() {
    menuOpen = true;
    queueMicrotask(() => {
      const firstLink = mobileNav?.querySelector<HTMLElement>("a, button");
      firstLink?.focus();
    });
  }

  function closeMenu(restoreFocus = false) {
    if (!menuOpen) return;
    menuOpen = false;
    if (restoreFocus) {
      queueMicrotask(() => menuTrigger?.focus());
    }
  }

  function handleWindowKeydown(e: KeyboardEvent) {
    if (e.key === "Escape" && menuOpen) {
      e.preventDefault();
      closeMenu(true);
    }
  }
</script>

<svelte:window onkeydown={handleWindowKeydown} />

<svelte:head>
  <title>{seo().title}</title>
  <meta name="description" content={seo().desc} />
  <meta name="robots" content="index, follow" />
  <link rel="canonical" href={canonical()} />

  <meta property="og:type" content="website" />
  <meta property="og:site_name" content={name()} />
  <meta property="og:title" content={seo().title} />
  <meta property="og:description" content={seo().desc} />
  <meta property="og:url" content={canonical()} />
  <meta property="og:image" content="{origin()}/og.webp" />
  <meta property="og:image:width" content="1376" />
  <meta property="og:image:height" content="768" />
  <meta property="og:image:alt" content={name()} />

  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content={seo().title} />
  <meta name="twitter:description" content={seo().desc} />
  <meta name="twitter:image" content="{origin()}/og.webp" />

  <script type="application/ld+json">
{jsonText()}
  </script>
</svelte:head>
<ModeWatcher />

<div class="flex min-h-screen flex-col overflow-x-clip bg-[var(--bg)] text-[var(--ink)]">
  <a
    href="#main-content"
    class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-[var(--radius-key)] focus:border-[1.5px] focus:border-[var(--border-control)] focus:bg-[var(--surface-elevated)] focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-[var(--ink)] focus:shadow-[0_3px_0_0_var(--border-control)]"
  >
    {t().ui.skipToContent}
  </a>
  <header class="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg)]">
    <div class="mx-auto flex min-h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 py-2 sm:px-8">
      <a
        href="/"
        class="group flex min-h-11 items-center gap-2.5 rounded-[var(--radius-key)] font-display font-extrabold tracking-[-0.02em] text-[var(--ink)]"
      >
        <span
          class="grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-[var(--radius-key)] border-[1.5px] border-[var(--signal-stem)] bg-[var(--signal)] shadow-[0_2px_0_0_var(--signal-stem)] transition-transform duration-[70ms] ease-[var(--ease-press)] group-active:translate-y-[1px] group-active:shadow-none"
        >
          <img
            src="/logo.webp"
            alt=""
            width="32"
            height="32"
            class="h-full w-full object-cover"
          />
        </span>
        <span class="text-lg">{t().app.name}</span>
      </a>

      <nav aria-label={t().ui.mainNav} class="hidden items-center gap-1 lg:flex">
        {#each visibleLinks as link (link.href)}
          {@const active = isActive(link.href)}
          <a
            href={link.href}
            aria-current={active ? "page" : undefined}
            class="relative flex min-h-11 items-center gap-2 rounded-[var(--radius-key)] px-3.5 py-2 text-sm font-semibold transition-colors {active
              ? 'text-[var(--ink)]'
              : 'text-[var(--ink-muted)] hover:bg-[var(--surface)] hover:text-[var(--ink)]'}"
          >
            <link.icon weight="bold" aria-hidden="true" class="size-4 shrink-0" />
            <span>{link.label()}</span>
            {#if link.href === "/review" && dueCount > 0}
              <span
                class="inline-flex min-w-5 items-center justify-center rounded-[var(--radius-badge)] border border-[var(--core-error)]/40 bg-[var(--core-error-soft)] px-1.5 py-0.5 font-mono text-xs font-semibold leading-none text-[var(--core-error)] tabular-nums"
              >
                {dueCount}
              </span>
            {/if}
            {#if active}
              <span
                class="homing-bar absolute bottom-1 left-1/2 -translate-x-1/2"
                aria-hidden="true"
              ></span>
            {/if}
          </a>
        {/each}
      </nav>

      <div class="flex items-center gap-2">
        <ThemeToggle />

        <Select.Root
          type="single"
          name="language"
          value={getLang()}
          onValueChange={(val) => {
            const lang = val as (typeof langs)[number]["id"];
            setLang(lang);
            void srs.load(lang);
          }}
        >
          <Select.Trigger
            aria-label={t().settings.language}
            class="h-11 min-w-12 justify-center rounded-[var(--radius-key)] border-[1.5px] border-[var(--border-control)] bg-[var(--surface-elevated)] px-2.5 shadow-[0_2px_0_0_var(--border-control)] sm:h-10"
          >
            <img
              src="https://flagcdn.com/w40/{flagMap[getLang()]}.png"
              width="20"
              height="14"
              alt={getLang().toUpperCase()}
              class="rounded-[2px]"
            />
          </Select.Trigger>
          <Select.Content side="bottom" align="end">
            {#each langs as l (l.id)}
              <Select.Item value={l.id} label={l.label}>
                <div class="mr-2 flex items-center">
                  <img
                    src="https://flagcdn.com/w40/{flagMap[l.id]}.png"
                    width="20"
                    height="14"
                    alt=""
                    class="rounded-[2px]"
                  />
                </div>
                {l.label}
              </Select.Item>
            {/each}
          </Select.Content>
        </Select.Root>

        <button
          bind:this={menuTrigger}
          type="button"
          onclick={() => (menuOpen ? closeMenu(true) : openMenu())}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          aria-label={menuOpen ? t().ui.closeMenu : t().ui.openMenu}
          class="grid size-11 place-items-center rounded-[var(--radius-key)] border-[1.5px] border-[var(--border-control)] bg-[var(--surface-elevated)] text-[var(--ink)] shadow-[0_2px_0_0_var(--border-control)] active:translate-y-[1px] active:shadow-none lg:hidden"
        >
          {#if menuOpen}
            <X weight="bold" aria-hidden="true" class="size-5" />
          {:else}
            <List weight="bold" aria-hidden="true" class="size-5" />
          {/if}
        </button>
      </div>
    </div>

    {#if menuOpen}
      <nav
        bind:this={mobileNav}
        id="mobile-nav"
        aria-label={t().ui.mobileNav}
        transition:fly={{ y: -8, duration: 160 }}
        class="border-t border-[var(--border-subtle)] bg-[var(--bg)] lg:hidden"
      >
        <div class="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-3 sm:px-8">
          {#each visibleLinks as link (link.href)}
            {@const active = isActive(link.href)}
            <a
              href={link.href}
              aria-current={active ? "page" : undefined}
              onclick={() => closeMenu(false)}
              class="flex min-h-11 items-center justify-between rounded-[var(--radius-key)] px-3 py-2.5 text-sm font-semibold transition-colors {active
                ? 'bg-[var(--surface)] text-[var(--ink)]'
                : 'text-[var(--ink-muted)] hover:bg-[var(--surface)] hover:text-[var(--ink)]'}"
            >
              <span class="flex items-center gap-3">
                <link.icon weight="bold" aria-hidden="true" class="size-4 shrink-0" />
                <span>{link.label()}</span>
              </span>
              <span class="flex items-center gap-2">
                {#if link.href === "/review" && dueCount > 0}
                  <span
                    class="inline-flex min-w-5 items-center justify-center rounded-[var(--radius-badge)] border border-[var(--core-error)]/40 bg-[var(--core-error-soft)] px-1.5 py-0.5 font-mono text-xs font-semibold leading-none text-[var(--core-error)] tabular-nums"
                  >
                    {dueCount}
                  </span>
                {/if}
                {#if active}
                  <span class="homing-bar" aria-hidden="true"></span>
                {/if}
              </span>
            </a>
          {/each}
          <div class="px-3 pt-2"><KeyboardModeSelect /></div>
        </div>
      </nav>
    {/if}
  </header>

  <main id="main-content" class="flex-1">
    {#if showKeyboardGate}
      <section class="mx-auto flex max-w-2xl flex-col items-start gap-4 px-4 py-12 sm:px-8">
        <h1 class="font-display text-3xl font-bold">
          {page.url.pathname === "/review" ? t().nav.review : t().nav.lessons}
        </h1>
        <p>{t().typing.required}</p>
        <div class="flex flex-wrap gap-3">
          <Button class="min-h-11" onclick={() => keyboardMode.set("physical")}>
            {t().typing.usePhysical}
          </Button>
          <Button class="min-h-11" variant="outline" href="/freestyle">
            {t().typing.openFreestyle}
          </Button>
        </div>
      </section>
    {:else}
      {@render children()}
    {/if}
  </main>

  <footer class="mt-auto border-t border-[var(--border-subtle)] bg-[var(--surface)] py-7">
    <div class="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-5 px-4 text-center sm:flex-row sm:px-8 sm:text-left">
      <div class="flex flex-col items-center gap-2 sm:flex-row sm:gap-3">
        <a
          href="/"
          class="flex items-center gap-2 font-display text-base font-extrabold tracking-[-0.02em] text-[var(--ink)]"
        >
          <span
            class="grid h-6 w-6 place-items-center overflow-hidden rounded-[6px] border border-[var(--signal-stem)] bg-[var(--signal)] shadow-[0_1.5px_0_0_var(--signal-stem)]"
          >
            <img
              src="/logo.webp"
              alt=""
              width="24"
              height="24"
              class="h-full w-full object-cover"
            />
          </span>
          <span>{t().app.name}</span>
        </a>
        <span class="hidden text-[var(--border-control)] sm:inline" aria-hidden="true">/</span>
        <span class="text-xs font-medium text-[var(--ink-muted)]">{t().app.tagline}</span>
      </div>

      <div class="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-semibold text-[var(--ink-muted)]">
        {#each visibleLinks.slice(1) as link (link.href)}
          <a href={link.href} class="transition-colors hover:text-[var(--ink)]">
            {link.label()}
          </a>
        {/each}
        <span class="hidden text-[var(--border-control)] sm:inline" aria-hidden="true">/</span>
        <span>© {new Date().getFullYear()} {t().app.name}</span>
      </div>
    </div>
  </footer>
</div>

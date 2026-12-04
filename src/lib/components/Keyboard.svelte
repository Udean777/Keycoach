<script lang="ts">
  import { onMount } from "svelte";
  import { LAYOUTS, type LayoutName, type KeyboardType } from "$lib/core/keyboardLayouts";
  import {
    FINGERS,
    FINGER_COLORS,
    getFingerForKey,
    getFingerLabel,
    getHomeKeyForFinger,
    getPhysicalKeyForCharacter,
    getShiftedCharacter,
    getRequiredShift,
    type Finger,
  } from "$lib/core/fingers";
  import { getLang, t } from "$lib/i18n/i18n.svelte";
  import { SlidersHorizontal } from "phosphor-svelte";
  import KeyboardHands, { type LegendCutout } from "./KeyboardHands.svelte";
  import {
    createHandPoses,
    type HandPose,
    type KeyPosition,
    type ShiftTarget,
  } from "$lib/core/handPoses";
  import * as Select from "$lib/components/ui/select";
  import { srs } from "$lib/stores/srs.svelte.ts";

  interface Props {
    focusKeys?: string[];
    learnedKeys?: string[];
    pressed?: Set<string>;
    target?: string | null;
    showHeatmap?: boolean;
    layout?: LayoutName;
    step?: number;
    guideOnly?: boolean;
    inputFeedback?: boolean;
    hideFingerHint?: boolean;
  }
  let {
    focusKeys = [],
    learnedKeys = [],
    pressed = new Set<string>(),
    target = null,
    showHeatmap = false,
    layout = $bindable<LayoutName>("qwerty"),
    step = 0,
    guideOnly = false,
    inputFeedback = false,
    hideFingerHint = false,
  }: Props = $props();

  let keyboardType: KeyboardType = $state("windows");
  let showFingerZones = $state(true);
  let showHandsOverlay = $state(true);
  let keyboardSurface = $state<HTMLDivElement | null>(null);
  let previewKey = $state<string | null>(null);
  let previewShift = $state(false);
  let previewTick = $state(0);
  const previewDisabled = $derived(guideOnly && !inputFeedback);
  const guideTarget = $derived((previewDisabled ? null : previewKey) ?? target);
  const requiredShift = $derived(
    inputFeedback && previewKey === null ? null : getRequiredShift(guideTarget, layout),
  );
  const showShifted = $derived((!previewDisabled && previewShift) || requiredShift !== null);
  const guideKey = $derived(
    inputFeedback && guideTarget === "Backspace" ? "backspace" : getPhysicalKeyForCharacter(guideTarget, layout),
  );
  const handsEnabled = $derived((guideOnly || showHandsOverlay) && !showHeatmap);
  let handsOverlay = $state<{
    width: number;
    height: number;
    poses: HandPose[];
    step: number;
    cutouts: LegendCutout[];
  } | null>(null);

  onMount(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("showHandsOverlay");
      if (saved === "false") showHandsOverlay = false;
    }
  });

  function toggleHands(event: MouseEvent) {
    showHandsOverlay = !showHandsOverlay;
    if (typeof window !== "undefined") {
      localStorage.setItem("showHandsOverlay", String(showHandsOverlay));
    }
    if (event.detail > 0) (event.currentTarget as HTMLButtonElement).blur();
  }

  const homingKeys = $derived(
    new Set(
      [
        getHomeKeyForFinger("left-index", layout)?.toLocaleLowerCase(),
        getHomeKeyForFinger("right-index", layout)?.toLocaleLowerCase(),
      ].filter((k): k is string => Boolean(k)),
    ),
  );

  $effect(() => {
    void (inputFeedback ? step : target);
    void layout;
    void previewDisabled;
    previewKey = null;
    previewShift = false;
  });

  function keyDisplay(key: string): string {
    return showShifted ? getShiftedCharacter(key, layout) ?? key : key;
  }

  function toggleSymbols(event: MouseEvent) {
    const physical = getPhysicalKeyForCharacter(previewKey, layout);
    previewShift = !previewShift;
    previewKey = physical
      ? previewShift
        ? getShiftedCharacter(physical, layout) ?? physical
        : physical
      : null;
    if (event.detail > 0) (event.currentTarget as HTMLButtonElement).blur();
  }

  function previewPose(key: string, event: MouseEvent) {
    previewKey = event.shiftKey
      ? getShiftedCharacter(key, layout) ?? key
      : keyDisplay(key);
    previewTick += 1;
    if (event.detail > 0) (event.currentTarget as HTMLButtonElement).blur();
  }

  const guideCopy = $derived(
    {
      en: {
        hint: "Click any key to preview its finger.",
        preview: "Preview",
        resume: "Back to lesson",
        space: "Space",
        zones: "Zones",
        hands: "Hands",
      },
      id: {
        hint: "Klik tombol untuk melihat posisi jari.",
        preview: "Contoh",
        resume: "Kembali ke latihan",
        space: "Spasi",
        zones: "Zona",
        hands: "Tangan",
      },
      es: {
        hint: "Haz clic en una tecla para ver la posición.",
        preview: "Vista previa",
        resume: "Volver a la lección",
        space: "Espacio",
        zones: "Zonas",
        hands: "Manos",
      },
      de: {
        hint: "Klicke auf eine Taste für die Fingerposition.",
        preview: "Vorschau",
        resume: "Zurück zur Übung",
        space: "Leertaste",
        zones: "Zonen",
        hands: "Hände",
      },
      ru: {
        hint: "Нажмите клавишу, чтобы увидеть палец.",
        preview: "Пример",
        resume: "Вернуться к уроку",
        space: "Пробел",
        zones: "Зоны",
        hands: "Руки",
      },
    }[getLang()],
  );

  const legendPairs = $derived([
    { color: "var(--finger-pinky)", finger: "left-pinky" as Finger, label: { en: "Pinky", id: "Kelingking", es: "Meñique", de: "Kleiner", ru: "Мизинец" }[getLang()] },
    { color: "var(--finger-ring)", finger: "left-ring" as Finger, label: { en: "Ring", id: "Manis", es: "Anular", de: "Ring", ru: "Безымянный" }[getLang()] },
    { color: "var(--finger-middle)", finger: "left-middle" as Finger, label: { en: "Middle", id: "Tengah", es: "Medio", de: "Mittel", ru: "Средний" }[getLang()] },
    { color: "var(--finger-index)", finger: "left-index" as Finger, label: { en: "Index (F/J)", id: "Telunjuk (F/J)", es: "Índice (F/J)", de: "Zeige (F/J)", ru: "Указат. (А/О)" }[getLang()] },
    { color: "var(--finger-thumb)", finger: "thumb" as Finger, label: { en: "Thumb", id: "Ibu jari", es: "Pulgar", de: "Daumen", ru: "Большой" }[getLang()] },
  ]);

  function clearPreview(event: KeyboardEvent) {
    if (inputFeedback) return;
    if (
      event.target instanceof Element &&
      event.target.closest("button, input, textarea, select, [role='combobox']")
    )
      return;
    if (event.key.length === 1 || event.key === "Backspace") {
      previewKey = null;
      previewShift = false;
    }
  }

  const shortModifier: Record<string, string> = {
    backspace: "⌫",
    tab: "⇥",
    caps: "⇪",
    enter: "↵",
    shift: "⇧",
    control: "⌃",
    option: "⌥",
    command: "⌘",
    menu: "☰",
  };

  const rows = $derived(LAYOUTS[layout].rows);
  const learnKeys = $derived(new Set(learnedKeys));
  const focus = $derived(new Set(focusKeys));

  $effect(() => {
    const currentTarget = guideTarget;
    const currentLayout = layout;
    const currentKeyboardType = keyboardType;
    const currentStep = step + previewTick;
    const shiftSide = requiredShift;
    const currentPressed = pressed;
    const surface = keyboardSurface;
    const physicalKey = guideKey;
    const finger = getFingerForKey(currentTarget, currentLayout);
    void currentKeyboardType;

    if (!surface || typeof window === "undefined" || !handsEnabled) {
      handsOverlay = null;
      return;
    }

    const updatePosition = () => {
      const surfaceWidth =
        surface.clientWidth || surface.getBoundingClientRect().width;
      const surfaceHeight =
        surface.clientHeight || surface.getBoundingClientRect().height;
      if (surfaceWidth <= 0 || surfaceHeight <= 0) return;

      const liveKeyNodes = Array.from(
        surface.querySelectorAll<HTMLElement>("[data-finger-key]"),
      );
      const surfaceBox = surface.getBoundingClientRect();

      const keyBoxInSurface = (node: HTMLElement) => {
        if (!node.isConnected || node.offsetWidth <= 0 || node.offsetHeight <= 0)
          return null;
        let left = 0;
        let top = 0;
        let cursor: HTMLElement | null = node;
        let reachedSurface = false;
        while (cursor) {
          left += cursor.offsetLeft;
          top += cursor.offsetTop;
          const parent = cursor.offsetParent as HTMLElement | null;
          if (parent === surface) {
            reachedSurface = true;
            break;
          }
          cursor = parent;
        }
        if (reachedSurface) {
          return {
            left,
            top,
            width: node.offsetWidth,
            height: node.offsetHeight,
          };
        }
        const rect = node.getBoundingClientRect();
        return {
          left: rect.left - surfaceBox.left,
          top: rect.top - surfaceBox.top,
          width: rect.width,
          height: rect.height,
        };
      };

      const keyRectInSurface = (key: string | null): KeyPosition | null => {
        if (!key) return null;
        const lower = key.toLocaleLowerCase();
        const node = liveKeyNodes.find(
          (el) => el.dataset.fingerKey?.toLocaleLowerCase() === lower,
        );
        if (!node) return null;
        const box = keyBoxInSurface(node);
        if (!box) return null;
        // Anchor fingertips on the lower tactile pad (78% height) so fingers sit
        // cleanly below the top-aligned letter legends instead of covering them.
        const yFactor = lower === " " ? 0.56 : 0.78;
        return {
          x: box.left + box.width / 2,
          y: box.top + box.height * yFactor,
          width: box.width,
          height: box.height,
        };
      };

      const space = keyRectInSurface(" ");
      if (!space) {
        handsOverlay = null;
        return;
      }

      const targetLower = physicalKey?.toLocaleLowerCase() ?? null;
      const shiftKeyLower =
        shiftSide === "left" ? "shift" : shiftSide === "right" ? "shift-right" : null;

      // Build letter-window cutouts for the SVG mask: 100% clear window on the
      // target key, required Shift, and currently pressed keys; soft window on all other keys.
      const cutouts: LegendCutout[] = [];
      for (const node of liveKeyNodes) {
        const keyId = node.dataset.fingerKey?.toLocaleLowerCase() ?? "";
        if (!keyId || keyId === " ") continue;
        const box = keyBoxInSurface(node);
        if (!box) continue;
        const isPriority =
          keyId === targetLower ||
          keyId === shiftKeyLower ||
          currentPressed.has(keyId);
        const padX = isPriority ? 1 : Math.max(2, box.width * 0.08);
        const legendHeight = isPriority ? box.height * 0.66 : box.height * 0.58;
        cutouts.push({
          x: box.left + padX,
          y: box.top + 1,
          width: Math.max(4, box.width - padX * 2),
          height: Math.max(8, legendHeight),
          priority: isPriority,
        });
      }

      const targetPosition = physicalKey ? keyRectInSurface(physicalKey) : null;
      const home: Partial<Record<Finger, KeyPosition>> = {};
      for (const homeFinger of FINGERS) {
        if (homeFinger === "thumb") continue;
        const point = keyRectInSurface(
          getHomeKeyForFinger(homeFinger, currentLayout),
        );
        if (point) home[homeFinger] = point;
      }
      const shiftPosition = shiftSide
        ? keyRectInSurface(shiftSide === "left" ? "shift" : "shift-right")
        : null;
      const shift: ShiftTarget | null =
        shiftSide && shiftPosition
          ? { finger: `${shiftSide}-pinky`, position: shiftPosition }
          : null;
      handsOverlay = {
        width: surfaceWidth,
        height: surfaceHeight,
        poses: createHandPoses(home, space, targetPosition, finger, shift),
        step: currentStep,
        cutouts,
      };
    };

    updatePosition();

    const initialKeyNodes = Array.from(
      surface.querySelectorAll<HTMLElement>("[data-finger-key]"),
    );
    let frame = 0;
    const observer =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(() => {
            window.cancelAnimationFrame(frame);
            frame = window.requestAnimationFrame(updatePosition);
          });
    observer?.observe(surface);
    for (const keyNode of initialKeyNodes) observer?.observe(keyNode);

    return () => {
      window.cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  });

  function cls(k: string): string {
    const isModifier = k.length > 1 && k !== " ";
    let base =
      "keyboard-key relative flex min-w-0 justify-center rounded-[6px] sm:rounded-[var(--radius-key)] font-mono transition-[background-color,border-color,color,box-shadow] duration-[70ms] ease-[var(--ease-press)] select-none";

    if (isModifier) {
      base += " items-center text-[9px] sm:text-[11px] font-medium lowercase";
    } else if (k === " ") {
      base += " items-center";
    } else {
      // Sculpted top-aligned keycap legend keeps the upper 55% clear of fingers
      base += " items-start pt-[2px] sm:pt-1.5 text-xs sm:text-sm font-bold uppercase";
    }

    const targetKey = guideKey;
    if (
      (requiredShift === "left" && k === "shift") ||
      (requiredShift === "right" && k === "shift-right")
    ) {
      return `${base} guide-key`;
    }
    if (targetKey && targetKey.toLocaleLowerCase() === k.toLocaleLowerCase()) {
      return `${base} guide-key`;
    }
    if (pressed.has(k.toLocaleLowerCase())) {
      return `${base} pressed-key`;
    }
    if (showHeatmap && !isModifier) {
      const state = srs.states.get(k);
      if (state) {
        if (state.box >= 3) {
          return `${base} heatmap-mastered`;
        }
        if (state.box === 0 && state.errorCount > 0) {
          return `${base} heatmap-weak`;
        }
        if (state.box === 1 || state.box === 2) {
          return `${base} heatmap-learning`;
        }
      }
    }

    const finger = getFingerForKey(k, layout);
    const zoneClass = finger && showFingerZones ? "finger-zone" : "";
    if (focus.has(k)) {
      return `${base} ${zoneClass} keycap-focus`;
    }
    if (learnKeys.has(k)) {
      return `${base} ${zoneClass} keycap-normal`;
    }
    if (isModifier) {
      return `${base} keycap-mod`;
    }
    return `${base} ${zoneClass} keycap-normal`;
  }

  function fingerStyle(key: string): string | undefined {
    const finger = getFingerForKey(key, layout);
    return finger ? `--finger-color: ${FINGER_COLORS[finger]}` : undefined;
  }

  function fingerTitle(key: string): string | undefined {
    const finger = getFingerForKey(key, layout);
    return finger
      ? `${key === " " ? guideCopy.space : key}: ${getFingerLabel(finger, getLang())}`
      : undefined;
  }
</script>

<svelte:window onkeydown={clearPreview} />

{#snippet modifierLabel(key: string)}
  <span class="key-legend relative z-30 sm:hidden" aria-hidden="true">{shortModifier[key] ?? key}</span>
  <span class="key-legend relative z-30 hidden sm:inline">{key}</span>
{/snippet}

{#snippet homingIndicator(key: string)}
  {#if homingKeys.has(key.toLocaleLowerCase())}
    <span
      class="pointer-events-none absolute bottom-[4px] left-1/2 z-30 h-[2px] w-3 -translate-x-1/2 rounded-full bg-current opacity-65"
      aria-hidden="true"
    ></span>
  {/if}
{/snippet}

<div class="mx-auto flex w-full max-w-4xl flex-col gap-3">
  {#if !guideOnly}
    <details class="group rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--surface)]/60">
      <summary class="flex min-h-10 list-none items-center justify-between gap-2 px-3 py-1.5 font-mono text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--ink)] [&::-webkit-details-marker]:hidden">
        <span class="inline-flex items-center gap-2">
          <SlidersHorizontal weight="bold" aria-hidden="true" class="size-3.5" />
          <span>{t().ui.keyboardOptions}</span>
          <span class="text-[var(--ink)]">· {Object.values(LAYOUTS).find((l) => l.id === layout)?.name ?? layout}</span>
        </span>
        <span class="text-[11px]">{guideCopy.hint}</span>
      </summary>
      <div class="flex flex-wrap items-center gap-3 border-t border-[var(--border-subtle)] p-2.5 text-xs">
        <div class="flex items-center gap-1.5">
          <label for="kbd-layout-select" class="font-mono text-[11px] font-semibold text-[var(--ink-muted)]">
            {t().ui.layoutLabel}
          </label>
          <Select.Root
            type="single"
            name="layout"
            value={layout}
            onValueChange={(val) => (layout = val as LayoutName)}
          >
            <Select.Trigger
              id="kbd-layout-select"
              aria-label={t().ui.layoutLabel}
              class="h-9 w-[144px] rounded-[var(--radius-key)] border-[var(--border-control)] bg-[var(--surface-elevated)] font-mono text-xs"
            >
              {Object.values(LAYOUTS).find((l) => l.id === layout)?.name ?? t().ui.layoutLabel}
            </Select.Trigger>
            <Select.Content>
              {#each Object.values(LAYOUTS) as l (l.id)}
                <Select.Item value={l.id}>{l.name}</Select.Item>
              {/each}
            </Select.Content>
          </Select.Root>
        </div>

        <div class="flex items-center gap-1.5">
          <label for="kbd-os-select" class="font-mono text-[11px] font-semibold text-[var(--ink-muted)]">
            {t().ui.osLabel}
          </label>
          <Select.Root
            type="single"
            name="os"
            value={keyboardType}
            onValueChange={(val) => (keyboardType = val as KeyboardType)}
          >
            <Select.Trigger
              id="kbd-os-select"
              aria-label={t().ui.osLabel}
              class="h-9 w-[128px] rounded-[var(--radius-key)] border-[var(--border-control)] bg-[var(--surface-elevated)] font-mono text-xs"
            >
              {keyboardType === "windows" ? "Windows / PC" : "Mac / Apple"}
            </Select.Trigger>
            <Select.Content>
              <Select.Item value="windows">Windows / PC</Select.Item>
              <Select.Item value="mac">Mac / Apple</Select.Item>
            </Select.Content>
          </Select.Root>
        </div>

        <button
          type="button"
          onclick={toggleSymbols}
          aria-pressed={previewShift}
          aria-label={t().ui.shiftSymbols}
          title={t().ui.shiftSymbols}
          class="min-h-9 rounded-[var(--radius-key)] border px-3 font-mono text-xs font-semibold transition-colors {previewShift
            ? 'border-[var(--signal-stem)] bg-[var(--signal-soft)] text-[var(--signal-text)]'
            : 'border-[var(--border-control)] bg-[var(--surface-elevated)] text-[var(--ink-muted)] hover:text-[var(--ink)]'}"
        >
          123 / !@#
        </button>

        {#if !showHeatmap}
          <button
            type="button"
            onclick={(e) => {
              showFingerZones = !showFingerZones;
              if (e.detail > 0) e.currentTarget.blur();
            }}
            aria-pressed={showFingerZones}
            class="min-h-9 rounded-[var(--radius-key)] border border-[var(--border-control)] px-3 font-mono text-xs font-semibold transition-colors {showFingerZones
              ? 'bg-[var(--surface-elevated)] text-[var(--ink)]'
              : 'bg-[var(--surface)] text-[var(--ink-muted)]'}"
          >
            {guideCopy.zones}
          </button>

          <button
            type="button"
            onclick={toggleHands}
            aria-pressed={showHandsOverlay}
            class="min-h-9 rounded-[var(--radius-key)] border border-[var(--border-control)] px-3 font-mono text-xs font-semibold transition-colors {showHandsOverlay
              ? 'bg-[var(--surface-elevated)] text-[var(--ink)]'
              : 'bg-[var(--surface)] text-[var(--ink-muted)]'}"
          >
            {guideCopy.hands}
          </button>
        {/if}
      </div>
    </details>
  {/if}

  {#if (!guideOnly && (!hideFingerHint || previewKey !== null)) || inputFeedback}
    <div
      class="flex min-h-5 flex-wrap items-center justify-between gap-2 px-1 text-xs text-[var(--ink-muted)]"
      aria-live="polite"
    >
      {#if !inputFeedback && previewKey !== null}
        <button
          type="button"
          class="font-semibold text-[var(--ink)] underline underline-offset-4"
          onclick={(event) => {
            previewKey = null;
            if (event.detail > 0) event.currentTarget.blur();
          }}
        >
          {guideCopy.resume}
        </button>
      {:else}
        <span></span>
      {/if}
      {#if (!inputFeedback || previewKey !== null) && guideTarget && getFingerForKey(guideTarget, layout)}
        <span class="font-mono font-semibold text-[var(--ink)]">
          {previewKey !== null ? `${guideCopy.preview}: ` : ""}{guideTarget === " "
            ? guideCopy.space
            : guideTarget.toLocaleUpperCase()} · {getFingerLabel(
            getFingerForKey(guideTarget, layout)!,
            getLang(),
          )}{requiredShift ? " + Shift" : ""}
        </span>
      {/if}
    </div>
  {/if}

  <div aria-hidden={previewDisabled || undefined} class="overflow-x-auto rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--surface)] p-2 sm:p-4">
    <div
      bind:this={keyboardSurface}
      class="keyboard-surface relative flex min-w-0 flex-col gap-1.5 sm:gap-2"
      class:with-hands={handsEnabled}
      class:guide-only={previewDisabled}
    >
      <div class="flex gap-1 sm:gap-1.5">
        {#each rows[0] as k}
          <button
            type="button"
            disabled={previewDisabled}
            onclick={(event) => previewPose(k, event)}
            aria-label={fingerTitle(keyDisplay(k))}
            class={cls(k)}
            data-finger-key={k.toLocaleLowerCase()}
            style={`flex: 1; ${fingerStyle(k) ?? ""}`}
            title={fingerTitle(keyDisplay(k))}
          >
            <span class="key-legend relative z-30 leading-none">{keyDisplay(k)}</span>
          </button>
        {/each}
        <div class={cls("backspace")} data-finger-key={inputFeedback ? "backspace" : undefined} style="flex: 2" aria-label="backspace">
          {@render modifierLabel("backspace")}
        </div>
      </div>

      <div class="flex gap-1 sm:gap-1.5">
        <div class={cls("tab")} style="flex: 1.5" aria-label="tab">
          {@render modifierLabel("tab")}
        </div>
        {#each rows[1] as k}
          <button
            type="button"
            disabled={previewDisabled}
            onclick={(event) => previewPose(k, event)}
            aria-label={fingerTitle(keyDisplay(k))}
            class={cls(k)}
            data-finger-key={k.toLocaleLowerCase()}
            style={`flex: ${k === "\\" ? 1.5 : 1}; ${fingerStyle(k) ?? ""}`}
            title={fingerTitle(keyDisplay(k))}
          >
            <span class="key-legend relative z-30 leading-none">{keyDisplay(k)}</span>
          </button>
        {/each}
      </div>

      <div class="flex gap-1 sm:gap-1.5">
        <div class={cls("caps")} style="flex: 1.75" aria-label="caps">
          {@render modifierLabel("caps")}
        </div>
        {#each rows[2] as k}
          <button
            type="button"
            disabled={previewDisabled}
            onclick={(event) => previewPose(k, event)}
            aria-label={fingerTitle(keyDisplay(k))}
            class={cls(k)}
            data-finger-key={k.toLocaleLowerCase()}
            style={`flex: 1; ${fingerStyle(k) ?? ""}`}
            title={fingerTitle(keyDisplay(k))}
          >
            <span class="key-legend relative z-30 leading-none">{keyDisplay(k)}</span>
            {@render homingIndicator(k)}
          </button>
        {/each}
        <div class={cls("enter")} style="flex: 2.25" aria-label="enter">
          {@render modifierLabel("enter")}
        </div>
      </div>

      <div class="flex gap-1 sm:gap-1.5">
        <button
          type="button"
          disabled={previewDisabled}
          onclick={toggleSymbols}
          aria-label="Left Shift"
          class={cls("shift")}
          data-finger-key="shift"
          style="flex: 2.25"
        >
          {@render modifierLabel("shift")}
        </button>
        {#each rows[3] as k}
          <button
            type="button"
            disabled={previewDisabled}
            onclick={(event) => previewPose(k, event)}
            aria-label={fingerTitle(keyDisplay(k))}
            class={cls(k)}
            data-finger-key={k.toLocaleLowerCase()}
            style={`flex: 1; ${fingerStyle(k) ?? ""}`}
            title={fingerTitle(keyDisplay(k))}
          >
            <span class="key-legend relative z-30 leading-none">{keyDisplay(k)}</span>
          </button>
        {/each}
        <button
          type="button"
          disabled={previewDisabled}
          onclick={toggleSymbols}
          aria-label="Right Shift"
          class={cls("shift-right")}
          data-finger-key="shift-right"
          style="flex: 2.75"
        >
          {@render modifierLabel("shift")}
        </button>
      </div>

      <div class="flex gap-1 sm:gap-1.5">
        {#if keyboardType === "mac"}
          <div class={cls("control")} style="flex: 1.25" aria-label="control">
            {@render modifierLabel("control")}
          </div>
          <div class={cls("option")} style="flex: 1.25" aria-label="option">
            {@render modifierLabel("option")}
          </div>
          <div class={cls("command")} style="flex: 1.5" aria-label="command">
            {@render modifierLabel("command")}
          </div>
          <button
            type="button"
            disabled={previewDisabled}
            onclick={(event) => previewPose(" ", event)}
            aria-label={fingerTitle(" ")}
            class={cls(" ")}
            data-finger-key=" "
            style={`flex: 5.75; ${fingerStyle(" ") ?? ""}`}
            title={fingerTitle(" ")}
          ></button>
          <div class={cls("command-right")} style="flex: 1.5" aria-label="command">
            {@render modifierLabel("command")}
          </div>
          <div class={cls("option-right")} style="flex: 1.25" aria-label="option">
            {@render modifierLabel("option")}
          </div>
          <div class={cls("control-right")} style="flex: 1.25" aria-label="control">
            {@render modifierLabel("control")}
          </div>
        {:else}
          <div class={cls("ctrl")} style="flex: 1.25">
            <span class="key-legend relative z-30">ctrl</span>
          </div>
          <div class={cls("win")} style="flex: 1.25">
            <span class="key-legend relative z-30">win</span>
          </div>
          <div class={cls("alt")} style="flex: 1.25">
            <span class="key-legend relative z-30">alt</span>
          </div>
          <button
            type="button"
            disabled={previewDisabled}
            onclick={(event) => previewPose(" ", event)}
            aria-label={fingerTitle(" ")}
            class={cls(" ")}
            data-finger-key=" "
            style={`flex: 6.25; ${fingerStyle(" ") ?? ""}`}
            title={fingerTitle(" ")}
          ></button>
          <div class={cls("alt-right")} style="flex: 1.25">
            <span class="key-legend relative z-30">alt</span>
          </div>
          <div class={cls("win-right")} style="flex: 1.25">
            <span class="key-legend relative z-30">win</span>
          </div>
          <div class={cls("menu")} style="flex: 1.25" aria-label="menu">
            {@render modifierLabel("menu")}
          </div>
          <div class={cls("ctrl-right")} style="flex: 1.25">
            <span class="key-legend relative z-30">ctrl</span>
          </div>
        {/if}
      </div>

      {#if handsOverlay}
        <KeyboardHands
          poses={handsOverlay.poses}
          width={handsOverlay.width}
          height={handsOverlay.height}
          step={handsOverlay.step}
          cutouts={handsOverlay.cutouts}
        />
      {/if}
    </div>
  </div>

  {#if !guideOnly && !showHeatmap && showFingerZones}
    <div
      class="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 px-1 font-mono text-xs text-[var(--ink-muted)]"
      aria-label={getLang() === "id" ? "Legenda zona jari" : "Symmetric finger zone legend"}
    >
      {#each legendPairs as pair (pair.finger)}
        <span class="inline-flex items-center gap-1.5 whitespace-nowrap">
          <span
            class="h-2.5 w-4 rounded-[3px] border border-[var(--ink)]/20"
            style="background-color: {pair.color}"
            aria-hidden="true"
          ></span>
          <span>{pair.label}</span>
        </span>
      {/each}
    </div>
  {/if}
</div>

<style>
  .keyboard-surface {
    container-type: inline-size;
    padding-bottom: 4px;
  }

  .keyboard-surface.with-hands {
    padding-bottom: clamp(56px, 14vw, 148px);
  }

  .guide-only button:disabled {
    cursor: default;
  }

  .keyboard-key {
    height: clamp(24px, 6.2cqw, 50px);
  }

  .keycap-normal {
    background: var(--surface-elevated);
    color: var(--ink);
    border: 1.5px solid var(--border-control);
    box-shadow: 0 3px 0 0 var(--border-control);
  }

  .keycap-focus {
    background: var(--surface-elevated);
    color: var(--ink);
    border: 1.5px solid var(--ink);
    box-shadow: 0 3px 0 0 var(--ink);
  }

  .keycap-mod {
    background: var(--bg);
    color: var(--ink-muted);
    border: 1px solid var(--border-control);
    box-shadow: 0 2px 0 0 var(--border-control);
  }

  /* Scoped Okabe-Ito subtle bottom zone bar + light tint */
  .finger-zone {
    background: color-mix(in oklch, var(--finger-color) 11%, var(--surface-elevated));
    border-bottom: 3px solid var(--finger-color);
  }

  /* Active target key: Escape-Key Signal Amber, guaranteed clear legend above hand mask */
  .keyboard-surface :global(.guide-key) {
    background: var(--signal);
    border: 1.5px solid var(--signal-stem);
    color: var(--signal-fg);
    box-shadow: 0 3px 0 0 var(--signal-stem);
  }

  /* Physical key press depression: shift legend down without trapping z-index in a stacking context */
  .keyboard-surface :global(.pressed-key) {
    background: var(--ink);
    border: 1.5px solid var(--ink);
    color: var(--bg);
    box-shadow: 0 1px 0 0 var(--ink);
  }
  .keyboard-surface :global(.pressed-key .key-legend) {
    transform: translateY(1.5px);
  }

  /* SRS Key Mastery Heatmap states (with non-color top/corner cues) */
  .keyboard-surface :global(.heatmap-mastered) {
    background: var(--core-mastery-soft);
    border: 1.5px solid var(--core-mastery);
    border-top-width: 3px;
    color: var(--core-mastery);
    box-shadow: 0 2px 0 0 var(--core-mastery);
  }

  .keyboard-surface :global(.heatmap-learning) {
    background: var(--signal-soft);
    border: 1.5px dashed var(--signal-text);
    color: var(--signal-text);
    box-shadow: 0 2px 0 0 var(--signal-text);
  }

  .keyboard-surface :global(.heatmap-weak) {
    background: var(--core-error-soft);
    border: 1.5px solid var(--core-error);
    border-bottom-width: 3px;
    color: var(--core-error);
    box-shadow: 0 2px 0 0 var(--core-error);
  }

  button:focus-visible {
    outline: 2px solid var(--focus-ring);
    outline-offset: 2px;
  }
</style>

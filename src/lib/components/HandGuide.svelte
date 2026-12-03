<script lang="ts">
  import {
    getFingerForKey,
    getFingerLabel,
    getRequiredShift,
    FINGER_COLORS,
  } from "$lib/core/fingers";
  import type { LayoutName } from "$lib/core/keyboardLayouts";
  import { getLang } from "$lib/i18n/i18n.svelte";

  interface Props {
    target: string | null;
    layout: LayoutName;
    done: boolean;
  }

  let { target, layout, done }: Props = $props();
  const finger = $derived(getFingerForKey(target, layout));
  const labels = {
    en: {
      title: "Next finger",
      press: "Use",
      space: "Space",
      thumb: "either thumb",
      done: "Session complete",
      ready: "Ready for next combo",
    },
    id: {
      title: "Jari berikutnya",
      press: "Gunakan",
      space: "Spasi",
      thumb: "salah satu ibu jari",
      done: "Sesi selesai",
      ready: "Siap untuk kombinasi berikutnya",
    },
    es: {
      title: "Siguiente dedo",
      press: "Usa",
      space: "Espacio",
      thumb: "cualquiera de los pulgares",
      done: "Sesión completa",
      ready: "Listo para la siguiente combinación",
    },
    de: {
      title: "Nächster Finger",
      press: "Nutze",
      space: "Leertaste",
      thumb: "einen der Daumen",
      done: "Sitzung beendet",
      ready: "Bereit für die nächste Kombination",
    },
    ru: {
      title: "Следующий палец",
      press: "Нажмите",
      space: "Пробел",
      thumb: "любым большим пальцем",
      done: "Сессия завершена",
      ready: "Готово к следующей комбинации",
    },
  };
  const copy = $derived(labels[getLang()]);
</script>

<div
  class="mx-auto flex w-full max-w-4xl flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--surface)] px-4 py-2.5"
  aria-live="polite"
>
  <span class="font-mono text-xs font-semibold text-[var(--ink-muted)]">
    {copy.title}
  </span>
  {#if target && finger}
    <div class="flex min-w-0 items-center gap-2.5 text-sm font-semibold text-[var(--ink)]">
      <span
        class="grid h-7 min-w-7 place-items-center rounded-[var(--radius-badge)] border border-[var(--border-control)] bg-[var(--surface-elevated)] px-2 font-mono text-xs font-semibold uppercase text-[var(--ink)] shadow-[0_2px_0_0_var(--border-control)]"
      >
        {target === " " ? copy.space : target}
      </span>
      <span
        class="size-3 shrink-0 rounded-[3px] border border-[var(--ink)]/20"
        style={`background-color: ${FINGER_COLORS[finger]}`}
        aria-hidden="true"
      ></span>
      <span>
        {copy.press} {finger === "thumb" ? copy.thumb : getFingerLabel(finger, getLang())}{getRequiredShift(target, layout) ? " + Shift" : ""}
      </span>
    </div>
  {:else if done}
    <span class="font-mono text-xs text-[var(--core-mastery)]">{copy.done}</span>
  {:else}
    <span class="font-mono text-xs text-[var(--ink-muted)]">{copy.ready}</span>
  {/if}
</div>

import { browser } from "$app/environment";

export type KeyboardMode = "screen" | "physical";

const storageKey = "keycoach_keyboard_mode";

function initialMode(): KeyboardMode {
  if (!browser) return "physical";
  try {
    const saved = sessionStorage.getItem(storageKey);
    if (saved === "screen" || saved === "physical") return saved;
  } catch {
    // The mode can still be changed for the current page.
  }

  const touch = navigator.maxTouchPoints > 0;
  const handheld = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  const desktopModeIPad = navigator.platform === "MacIntel" && touch;
  return handheld || desktopModeIPad || (touch && matchMedia("(pointer: coarse)").matches)
    ? "screen"
    : "physical";
}

let current = $state<KeyboardMode>(initialMode());

export const keyboardMode = {
  get current() {
    return current;
  },
  set(mode: KeyboardMode) {
    current = mode;
    try {
      sessionStorage.setItem(storageKey, mode);
    } catch {
      // Storage may be disabled.
    }
  },
};

import { LAYOUTS, type LayoutName } from "./keyboardLayouts";
import type { LanguageCode } from "./dictionaries";

export const FINGERS = [
  "left-pinky",
  "left-ring",
  "left-middle",
  "left-index",
  "right-index",
  "right-middle",
  "right-ring",
  "right-pinky",
  "thumb",
] as const;

export type Finger = (typeof FINGERS)[number];

const ROW_FINGERS: Finger[][] = [
  ["left-pinky", "left-pinky", "left-ring", "left-middle", "left-index", "left-index", "right-index", "right-index", "right-middle", "right-ring", "right-pinky", "right-pinky", "right-pinky"],
  ["left-pinky", "left-ring", "left-middle", "left-index", "left-index", "right-index", "right-index", "right-middle", "right-ring", "right-pinky", "right-pinky", "right-pinky", "right-pinky"],
  ["left-pinky", "left-ring", "left-middle", "left-index", "left-index", "right-index", "right-index", "right-middle", "right-ring", "right-pinky", "right-pinky"],
  ["left-pinky", "left-ring", "left-middle", "left-index", "left-index", "right-index", "right-index", "right-middle", "right-ring", "right-pinky"],
];

const HOME_ROW_INDEX: Partial<Record<Exclude<Finger, "thumb">, number>> = {
  "left-pinky": 0,
  "left-ring": 1,
  "left-middle": 2,
  "left-index": 3,
  "right-index": 6,
  "right-middle": 7,
  "right-ring": 8,
  "right-pinky": 9,
};

export const FINGER_COLORS: Record<Finger, string> = {
  "left-pinky": "var(--finger-pinky)",
  "left-ring": "var(--finger-ring)",
  "left-middle": "var(--finger-middle)",
  "left-index": "var(--finger-index)",
  "right-index": "var(--finger-index)",
  "right-middle": "var(--finger-middle)",
  "right-ring": "var(--finger-ring)",
  "right-pinky": "var(--finger-pinky)",
  thumb: "var(--finger-thumb)",
};

const FINGER_LABELS: Record<LanguageCode, Record<Finger, string>> = {
  en: {
    "left-pinky": "Left pinky", "left-ring": "Left ring finger", "left-middle": "Left middle finger", "left-index": "Left index finger",
    "right-index": "Right index finger", "right-middle": "Right middle finger", "right-ring": "Right ring finger", "right-pinky": "Right pinky", thumb: "Thumb",
  },
  id: {
    "left-pinky": "Kelingking kiri", "left-ring": "Jari manis kiri", "left-middle": "Jari tengah kiri", "left-index": "Telunjuk kiri",
    "right-index": "Telunjuk kanan", "right-middle": "Jari tengah kanan", "right-ring": "Jari manis kanan", "right-pinky": "Kelingking kanan", thumb: "Ibu jari",
  },
  es: {
    "left-pinky": "Meñique izquierdo", "left-ring": "Anular izquierdo", "left-middle": "Medio izquierdo", "left-index": "Índice izquierdo",
    "right-index": "Índice derecho", "right-middle": "Medio derecho", "right-ring": "Anular derecho", "right-pinky": "Meñique derecho", thumb: "Pulgar",
  },
  de: {
    "left-pinky": "Linker kleiner Finger", "left-ring": "Linker Ringfinger", "left-middle": "Linker Mittelfinger", "left-index": "Linker Zeigefinger",
    "right-index": "Rechter Zeigefinger", "right-middle": "Rechter Mittelfinger", "right-ring": "Rechter Ringfinger", "right-pinky": "Rechter kleiner Finger", thumb: "Daumen",
  },
  ru: {
    "left-pinky": "Левый мизинец", "left-ring": "Левый безымянный", "left-middle": "Левый средний", "left-index": "Левый указательный",
    "right-index": "Правый указательный", "right-middle": "Правый средний", "right-ring": "Правый безымянный", "right-pinky": "Правый мизинец", thumb: "Большой палец",
  },
};

const US_SHIFTED_KEYS: Record<string, string> = {
  "`": "~", "1": "!", "2": "@", "3": "#", "4": "$", "5": "%", "6": "^", "7": "&", "8": "*", "9": "(", "0": ")",
  "-": "_", "=": "+", "[": "{", "]": "}", "\\": "|", ";": ":", "'": '"', ",": "<", ".": ">", "/": "?",
};
const LOCAL_SHIFTED_KEYS: Partial<Record<LayoutName, Record<string, string>>> = {
  azerty: { "&": "1", "é": "2", '"': "3", "'": "4", "(": "5", "-": "6", "è": "7", "_": "8", "ç": "9", "à": "0", ")": "°", "=": "+", "^": "¨", "$": "£", "*": "µ", "ù": "%", ",": "?", ";": ".", ":": "/", "!": "§" },
  qwertz: { "^": "°", "1": "!", "2": '"', "3": "§", "4": "$", "5": "%", "6": "&", "7": "/", "8": "(", "9": ")", "0": "=", "ß": "?", "´": "`", "+": "*", "#": "'", "<": ">", ",": ";", ".": ":", "-": "_" },
  'qwerty-es': { "º": "ª", "1": "!", "2": '"', "3": "·", "4": "$", "5": "%", "6": "&", "7": "/", "8": "(", "9": ")", "0": "=", "'": "?", "¡": "¿", "`": "^", "+": "*", "´": "¨", "<": ">", ",": ";", ".": ":", "-": "_" },
  jcuken: { "1": "!", "2": '"', "3": "№", "4": ";", "5": "%", "6": ":", "7": "?", "8": "*", "9": "(", "0": ")", "-": "_", "=": "+", "\\": "/", ".": "," },
};

export function getShiftedCharacter(key: string, layout: LayoutName): string | null {
  const shifted = (LOCAL_SHIFTED_KEYS[layout] ?? US_SHIFTED_KEYS)[key];
  if (shifted) return shifted;
  const upper = key.toLocaleUpperCase();
  return upper !== key && upper.length === 1 ? upper : null;
}

export function getRequiredShift(key: string | null, layout: LayoutName): 'left' | 'right' | null {
  const physical = getPhysicalKeyForCharacter(key, layout);
  const finger = getFingerForKey(key, layout);
  if (!key || !physical || !finger || finger === 'thumb' || getShiftedCharacter(physical, layout) !== key) return null;
  return finger.startsWith('left') ? 'right' : 'left';
}

export function getFingerLabel(finger: Finger, lang: LanguageCode): string {
  return FINGER_LABELS[lang][finger];
}

export function getHomeKeyForFinger(finger: Exclude<Finger, "thumb">, layout: LayoutName): string | null {
  const index = HOME_ROW_INDEX[finger];
  return index === undefined ? null : LAYOUTS[layout].rows[2]?.[index] ?? null;
}

export function getPhysicalKeyForCharacter(key: string | null, layout: LayoutName): string | null {
  if (!key) return null;
  if (key === " ") return key;

  const rows = LAYOUTS[layout].rows;
  const normalized = key.toLocaleLowerCase();
  const match = rows.flat().find((candidate) => candidate.toLocaleLowerCase() === normalized);
  if (match) return match;

  return rows.flat().find(candidate => getShiftedCharacter(candidate, layout) === key) ?? null;
}

/** Assign a character to the finger at its physical position in the selected layout. */
export function getFingerForKey(key: string | null, layout: LayoutName): Finger | null {
  const physicalKey = getPhysicalKeyForCharacter(key, layout);
  if (!physicalKey) return null;
  if (physicalKey === " ") return "thumb";

  const normalized = physicalKey.toLocaleLowerCase();
  const rows = LAYOUTS[layout].rows;
  for (let rowIndex = 0; rowIndex < rows.length; rowIndex++) {
    const keyIndex = rows[rowIndex].findIndex((candidate) => candidate.toLocaleLowerCase() === normalized);
    if (keyIndex >= 0) {
      // ISO keyboards add a key before Z/Y on the bottom row.
      const assignments = rowIndex === 3 && rows[rowIndex].length === 11
        ? ["left-pinky" as Finger, ...ROW_FINGERS[3]]
        : ROW_FINGERS[rowIndex];
      return assignments?.[keyIndex] ?? null;
    }
  }
  return null;
}

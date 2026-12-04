export type KeyboardType = "windows" | "mac";
export type LayoutName =
  | "qwerty"
  | "dvorak"
  | "colemak"
  | "azerty"
  | "qwertz"
  | "workman"
  | "qwerty-es"
  | "jcuken";

export interface KeyboardLayout {
  id: LayoutName;
  name: string;
  rows: string[][];
}

export const LAYOUTS: Record<LayoutName, KeyboardLayout> = {
  qwerty: {
    id: "qwerty",
    name: "QWERTY (US)",
    rows: [
      ["`", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "="],
      ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p", "[", "]", "\\"],
      ["a", "s", "d", "f", "g", "h", "j", "k", "l", ";", "'"],
      ["z", "x", "c", "v", "b", "n", "m", ",", ".", "/"],
    ],
  },
  dvorak: {
    id: "dvorak",
    name: "Dvorak",
    rows: [
      ["`", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "[", "]"],
      ["'", ",", ".", "p", "y", "f", "g", "c", "r", "l", "/", "=", "\\"],
      ["a", "o", "e", "u", "i", "d", "h", "t", "n", "s", "-"],
      [";", "q", "j", "k", "x", "b", "m", "w", "v", "z"],
    ],
  },
  colemak: {
    id: "colemak",
    name: "Colemak",
    rows: [
      ["`", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "="],
      ["q", "w", "f", "p", "g", "j", "l", "u", "y", ";", "[", "]", "\\"],
      ["a", "r", "s", "t", "d", "h", "n", "e", "i", "o", "'"],
      ["z", "x", "c", "v", "b", "k", "m", ",", ".", "/"],
    ],
  },
  azerty: {
    id: "azerty",
    name: "AZERTY (FR)",
    rows: [
      ["²", "&", "é", '"', "'", "(", "-", "è", "_", "ç", "à", ")", "="],
      ["a", "z", "e", "r", "t", "y", "u", "i", "o", "p", "^", "$", "*"],
      ["q", "s", "d", "f", "g", "h", "j", "k", "l", "m", "ù"],
      ["w", "x", "c", "v", "b", "n", ",", ";", ":", "!"],
    ],
  },
  qwertz: {
    id: "qwertz",
    name: "QWERTZ (DE)",
    rows: [
      ["^", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "ß", "´"],
      ["q", "w", "e", "r", "t", "z", "u", "i", "o", "p", "ü", "+", "#"],
      ["a", "s", "d", "f", "g", "h", "j", "k", "l", "ö", "ä"],
      ["<", "y", "x", "c", "v", "b", "n", "m", ",", ".", "-"],
    ],
  },
  workman: {
    id: "workman",
    name: "Workman",
    rows: [
      ["`", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "="],
      ["q", "d", "r", "w", "b", "j", "f", "u", "p", ";", "[", "]", "\\"],
      ["a", "s", "h", "t", "g", "y", "n", "e", "o", "i", "'"],
      ["z", "x", "m", "c", "v", "k", "l", ",", ".", "/"],
    ],
  },
  "qwerty-es": {
    id: "qwerty-es",
    name: "QWERTY (ES)",
    rows: [
      ["º", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "'", "¡"],
      ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p", "`", "+", "ç"],
      ["a", "s", "d", "f", "g", "h", "j", "k", "l", "ñ", "´"],
      ["<", "z", "x", "c", "v", "b", "n", "m", ",", ".", "-"],
    ],
  },
  jcuken: {
    id: "jcuken",
    name: "JCUKEN (RU)",
    rows: [
      ["ё", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "="],
      ["й", "ц", "у", "к", "е", "н", "г", "ш", "щ", "з", "х", "ъ", "\\"],
      ["ф", "ы", "в", "а", "п", "р", "о", "л", "д", "ж", "э"],
      ["я", "ч", "с", "м", "и", "т", "ь", "б", "ю", "."],
    ],
  },
};

/** Map a physical US-QWERTY character to the corresponding character on `layout`. */
export function mapKeyFromQwerty(key: string, layout: LayoutName): string {
  if (layout === "qwerty") return key;
  const srcRows = LAYOUTS.qwerty.rows;
  const dstRows = LAYOUTS[layout]?.rows;
  if (!dstRows) return key;
  for (let r = 0; r < srcRows.length; r++) {
    const c = srcRows[r].indexOf(key);
    if (c !== -1 && dstRows[r]?.[c]) {
      return dstRows[r][c];
    }
  }
  return key;
}

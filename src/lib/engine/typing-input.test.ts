import { describe, expect, it } from "vitest";
import { committedKeys, isTypingInput } from "./typing-input";

describe("keyboard text input", () => {
  it("normalizes composed characters and preserves spaces and punctuation", () => {
    expect(committedKeys("cafe\u0301 42! я")).toEqual([
      "c", "a", "f", "é", " ", "4", "2", "!", " ", "я",
    ]);
  });

  it("filters control characters without discarding adjacent typing", () => {
    expect(committedKeys("\u200ba\nb\tc")).toEqual(["a", "b", "c"]);
  });

  it("accepts typed edits while rejecting paste, drop and autocorrect replacements", () => {
    expect(["insertText", "deleteContentBackward", "insertFromComposition"].every(isTypingInput)).toBe(true);
    expect(["insertFromPaste", "insertFromDrop", "insertReplacementText"].some(isTypingInput)).toBe(false);
  });
});

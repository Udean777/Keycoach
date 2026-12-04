export function isTypingInput(inputType: string): boolean {
  return inputType === "insertText"
    || inputType === "insertCompositionText"
    || inputType === "insertFromComposition"
    || inputType === "deleteCompositionText"
    || inputType === "deleteContentBackward";
}

// Normalize committed IME text before feeding the existing character-based engine.
export function committedKeys(text: string): string[] {
  return Array.from(text.normalize("NFC")).filter(
    (key) => key === " " || (key.length === 1 && !/[\p{C}\p{M}\s]/u.test(key)),
  );
}

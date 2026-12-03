// Reveal-on-view action: opacity + up-to-4px lift on mount/entry.
// Adds `.is-visible` once the element enters the viewport (one-shot, then unobserves).
export function reveal(node: HTMLElement): { destroy(): void } | void {
  if (
    typeof window === "undefined" ||
    !("IntersectionObserver" in window) ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    node.classList.add("is-visible");
    return undefined;
  }
  const io = new IntersectionObserver(
    (entries) => {
      if (entries[0]?.isIntersecting) {
        node.classList.add("is-visible");
        io.disconnect();
      }
    },
    { threshold: 0.01, rootMargin: "0px 0px 40px 0px" },
  );
  io.observe(node);
  return { destroy: () => io.disconnect() };
}

<script lang="ts">
  interface Props {
    words: string[];
    typedWords: string[];
    currentWordIndex: number;
    boxed?: boolean;
    errorTick?: number;
    compact?: boolean;
    compactCount?: number;
    promptId?: string;
    showCaret?: boolean;
  }
  let {
    words,
    typedWords,
    currentWordIndex,
    boxed = false,
    errorTick = 0,
    compact = false,
    compactCount = 8,
    promptId,
    showCaret = true,
  }: Props = $props();

  const firstVisibleWord = $derived(compact ? currentWordIndex : 0);
  const visibleWords = $derived(compact ? words.slice(firstVisibleWord, firstVisibleWord + compactCount) : words);
  let activeWordEl = $state<HTMLElement | null>(null);
  let scrollTop = $state(0);

  $effect(() => {
    if (compact || currentWordIndex === 0) {
      scrollTop = 0;
    } else if (activeWordEl) {
      const top = activeWordEl.offsetTop;
      const lh = activeWordEl.offsetHeight + 6;
      if (top >= scrollTop + lh * 2) {
        scrollTop = top - lh;
      } else if (top < scrollTop) {
        scrollTop = top;
      }
    }
  });

  function trackCurrent(node: HTMLElement, isCurrent: boolean) {
    if (isCurrent) activeWordEl = node;
    return {
      update(newIsCurrent: boolean) {
        if (newIsCurrent) activeWordEl = node;
      },
    };
  }
</script>

{#if boxed}
  {@const word = words[currentWordIndex] ?? ""}
  {@const typed = typedWords[currentWordIndex] ?? ""}
  {@const active = (() => {
    for (let i = 0; i < typed.length; i++) if (typed[i] !== word[i]) return i;
    return typed.length;
  })()}
  <p id={promptId} class="sr-only">{word}</p>
  <div class="flex flex-wrap justify-center gap-2 sm:gap-3" aria-hidden="true">
    {#each word.split("") as ch, ci (ci === active && typed[ci] !== undefined && typed[ci] !== ch ? `${ci}-w${errorTick}` : ci)}
      {@const typedCh = typed[ci]}
      {@const done = ci < active}
      {@const wrong = typedCh !== undefined && typedCh !== ch}
      {@const isCurrent = ci === active && !wrong}
      <div
        class="relative flex min-h-12 min-w-10 items-center px-2 py-1 sm:min-h-16 sm:min-w-14 justify-center rounded-[var(--radius-key)] border-2 font-[family-name:var(--font-typing)] text-3xl font-semibold transition-[transform,border-color,background-color,color] duration-100 {wrong
          ? 'animate-shake border-[var(--core-error)] bg-[var(--core-error-soft)] text-[var(--ink)] underline decoration-[var(--core-error)] decoration-2 underline-offset-4'
          : done
            ? 'border-[var(--core-mastery)] bg-[var(--core-mastery-soft)] text-[var(--ink)]'
            : isCurrent
              ? 'border-[var(--signal-stem)] bg-[var(--signal-soft)] text-[var(--ink)] shadow-[0_3px_0_0_var(--signal-stem)]'
              : 'border-[var(--border-control)] bg-[var(--bg)] text-[var(--ink-muted)]'}"
      >
        <span>{ch}</span>
        {#if isCurrent}
          <span
            class="homing-bar absolute bottom-1.5 left-1/2 -translate-x-1/2"
            aria-hidden="true"
          ></span>
        {/if}
      </div>
    {/each}
  </div>
{:else}
  {#if compact}
    <p id={promptId} class="sr-only">{visibleWords.join(" ")}</p>
    {#if promptId}
      <p class="sr-only" aria-live="polite">{words[currentWordIndex]}</p>
    {/if}
  {/if}
  <div
    class="word-view relative mx-auto w-full max-w-[52ch] select-none overflow-hidden font-[family-name:var(--font-typing)] text-[clamp(1.25rem,2.2vw,1.875rem)] font-medium leading-[1.65] tracking-[0.02em]"
    class:word-view-full={!compact}
    aria-hidden={compact ? "true" : undefined}
  >
    <div
      class="flex flex-wrap gap-x-3 gap-y-1 motion-safe:transition-transform motion-safe:duration-150 sm:gap-x-4"
      style="transform: translateY(-{scrollTop}px)"
    >
      {#each visibleWords as word, offset (firstVisibleWord + offset)}
        {@const wi = firstVisibleWord + offset}
        {@const typed = typedWords[wi] ?? ""}
        {@const isCurrent = wi === currentWordIndex}
        {@const wordState =
          wi < currentWordIndex ? "done" : isCurrent ? "current" : "future"}
        {@const activeCharIdx = (() => {
          if (!isCurrent) return -1;
          for (let i = 0; i < typed.length; i++) if (typed[i] !== word[i]) return i;
          return typed.length;
        })()}
        {@const wordWrong = wordState === "done" && typed !== word}
        <span class="inline-flex max-w-full flex-wrap" use:trackCurrent={isCurrent}>
          {#each word.split("") as ch, ci (isCurrent && typed[ci] !== undefined && typed[ci] !== ch ? `${ci}-w${errorTick}` : `${ci}`)}
            {@const tch = typed[ci]}
            <span
              class="relative rounded-[3px] transition-colors duration-75 {wordState === 'done'
                ? wordWrong
                  ? 'text-[var(--core-error)] underline decoration-[var(--core-error)] decoration-2 underline-offset-4'
                  : 'text-[var(--core-mastery)]'
                : isCurrent
                  ? tch === undefined
                    ? 'text-[var(--ink)]'
                    : tch === ch
                      ? 'text-[var(--core-mastery)]'
                      : 'animate-shake bg-[var(--core-error-soft)] text-[var(--ink)] underline decoration-[var(--core-error)] decoration-2 underline-offset-4'
                  : 'text-[var(--ink-muted)]'}"
            >
              {#if showCaret && isCurrent && ci === activeCharIdx}
                <span
                  class="absolute inset-x-0 bottom-[3px] h-[3px] rounded-[2px] bg-[var(--signal-text)]"
                  aria-hidden="true"
                ></span>
              {/if}
              {ch}
            </span>
          {/each}
          {#if typed.length > word.length}
            <span
              class="rounded-[3px] bg-[var(--core-error-soft)] text-[var(--ink)] underline decoration-[var(--core-error)] decoration-2 underline-offset-4"
            >
              {typed.slice(word.length)}
            </span>
          {/if}
        </span>
      {/each}
    </div>
  </div>
{/if}

<style>
  .word-view-full {
    min-height: 5.4em;
    max-height: 8.5em;
    mask-image: linear-gradient(to bottom, black 78%, transparent);
  }
</style>

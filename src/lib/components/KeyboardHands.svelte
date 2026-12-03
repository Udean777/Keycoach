<script lang="ts">
  import { onMount } from 'svelte';
  import { renderHand, type HandPose } from '$lib/core/handPoses';
  import { createHandMotion, advanceHandMotion, triggerFingerTransition, type HandMotion } from '$lib/core/handMotion';
  import { getLang } from '$lib/i18n/i18n.svelte';

  export interface LegendCutout {
    x: number;
    y: number;
    width: number;
    height: number;
    priority: boolean;
  }

  let {
    poses,
    width,
    height,
    step = 0,
    cutouts = [],
  }: {
    poses: HandPose[];
    width: number;
    height: number;
    step?: number;
    cutouts?: LegendCutout[];
  } = $props();
  let displayed = $state<HandPose[]>([]);
  let reducedMotion = $state(false);
  let pulseId = $state(0);
  let motion: HandMotion | null = null;
  let goal: HandPose[] = [];
  let frame = 0;
  let lastTime = 0;
  let lastSize = '';
  let lastSignature = '';
  const uid = `kh-${Math.random().toString(36).slice(2, 7)}`;
  const hands = $derived(displayed.map(renderHand));

  function poseSignature(list: HandPose[], currentStep: number): string {
    return `${currentStep}|` + list.map(p => {
      const tip = p.active >= 0 ? p.destinations[p.active] : null;
      return `${p.side}:${p.active}:${tip ? `${Math.round(tip.x)},${Math.round(tip.y)}` : 'rest'}`;
    }).join(';');
  }

  onMount(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => { reducedMotion = media.matches; };
    update();
    media.addEventListener('change', update);
    return () => { media.removeEventListener('change', update); cancelAnimationFrame(frame); };
  });

  function animate(time: number) {
    frame = 0;
    if (!motion) return;
    const elapsed = Math.min(0.05, Math.max(0, (time - lastTime) / 1000));
    lastTime = time;
    motion = advanceHandMotion(motion, goal, elapsed);
    displayed = motion.poses;
    if (!motion.settled) frame = requestAnimationFrame(animate);
  }

  $effect(() => {
    const prevGoal = goal;
    goal = poses;
    const size = `${width}:${height}`;
    const signature = poseSignature(poses, step);
    const sameSize = size === lastSize;

    if (reducedMotion || !motion || !sameSize) {
      cancelAnimationFrame(frame);
      frame = 0;
      motion = createHandMotion(goal);
      displayed = goal;
      lastSize = size;
      lastSignature = signature;
      return;
    }

    if (signature !== lastSignature) {
      motion = triggerFingerTransition(motion, prevGoal, goal);
      lastSignature = signature;
      pulseId += 1;
    }

    if (!frame) {
      lastTime = performance.now();
      frame = requestAnimationFrame(animate);
    }
  });
</script>

<svg
  class="keyboard-hands pointer-events-none absolute inset-0 z-20 overflow-visible"
  viewBox={`0 0 ${width} ${height}`}
  {width}
  {height}
  role="img"
  aria-label={getLang() === 'id' ? 'Panduan pose dua tangan dan sepuluh jari' : 'Two-hand typing pose guide'}
>
  <defs>
    {#each hands as hand (hand.side)}
      <linearGradient
        id={`${uid}-fade-grad-${hand.side}`}
        gradientUnits="userSpaceOnUse"
        x1="0"
        y1={hand.topY}
        x2="0"
        y2={hand.wristY}
      >
        <stop offset="0%" stop-color="white" stop-opacity="1" />
        <stop offset="78%" stop-color="white" stop-opacity="1" />
        <stop offset="100%" stop-color="white" stop-opacity="0" />
      </linearGradient>
      <mask id={`${uid}-fade-${hand.side}`} maskUnits="userSpaceOnUse" x={-width} y={-height} width={width * 3} height={height * 3}>
        <rect
          x={-width}
          y={-height}
          width={width * 3}
          height={height * 3}
          fill={`url(#${uid}-fade-grad-${hand.side})`}
        />
        <!-- Punch keycap letter windows out of the hand mask so legends stay readable. -->
        {#each cutouts as box}
          <rect
            x={box.x}
            y={box.y}
            width={box.width}
            height={box.height}
            rx={Math.min(6, box.height * 0.25)}
            fill="black"
            fill-opacity={box.priority ? 1 : 0.78}
          />
        {/each}
      </mask>

      <linearGradient
        id={`${uid}-palm-${hand.side}`}
        gradientUnits="userSpaceOnUse"
        x1={hand.palmGradL.x}
        y1={hand.palmGradL.y}
        x2={hand.palmGradR.x}
        y2={hand.palmGradR.y}
      >
        <stop offset="0%" stop-color="var(--hand-shadow)" stop-opacity="var(--hand-edge-shadow)" />
        <stop offset="22%" stop-color="var(--hand-body)" stop-opacity="var(--hand-mid-alpha)" />
        <stop offset="50%" stop-color="var(--hand-light)" stop-opacity="var(--hand-crest-alpha)" />
        <stop offset="78%" stop-color="var(--hand-body)" stop-opacity="var(--hand-mid-alpha)" />
        <stop offset="100%" stop-color="var(--hand-shadow)" stop-opacity="var(--hand-edge-shadow)" />
      </linearGradient>

      {#each hand.digits as digit (digit.id)}
        <linearGradient
          id={`${uid}-cyl-${digit.id}`}
          gradientUnits="userSpaceOnUse"
          x1={digit.cylL.x}
          y1={digit.cylL.y}
          x2={digit.cylR.x}
          y2={digit.cylR.y}
        >
          {#if digit.active}
            <stop offset="0%" stop-color="var(--guide-blue)" stop-opacity="0.24" />
            <stop offset="22%" stop-color="var(--guide-blue)" stop-opacity="0.09" />
            <stop offset="48%" stop-color="var(--hand-light)" stop-opacity="var(--hand-active-crest)" />
            <stop offset="76%" stop-color="var(--guide-blue)" stop-opacity="0.09" />
            <stop offset="100%" stop-color="var(--guide-blue)" stop-opacity="0.24" />
          {:else}
            <stop offset="0%" stop-color="var(--hand-shadow)" stop-opacity="var(--hand-flank-shadow)" />
            <stop offset="22%" stop-color="var(--hand-body)" stop-opacity="var(--hand-mid-alpha)" />
            <stop offset="48%" stop-color="var(--hand-light)" stop-opacity="var(--hand-crest-alpha)" />
            <stop offset="78%" stop-color="var(--hand-body)" stop-opacity="var(--hand-mid-alpha)" />
            <stop offset="100%" stop-color="var(--hand-shadow)" stop-opacity="var(--hand-flank-shadow)" />
          {/if}
        </linearGradient>

        <linearGradient
          id={`${uid}-arch-${digit.id}`}
          gradientUnits="userSpaceOnUse"
          x1={digit.archStart.x}
          y1={digit.archStart.y}
          x2={digit.archEnd.x}
          y2={digit.archEnd.y}
        >
          {#if digit.active}
            <stop offset="0%" stop-color="var(--guide-blue)" stop-opacity="0" />
            <stop offset="35%" stop-color="var(--guide-blue)" stop-opacity={(0.06 + digit.curl * 0.06).toFixed(3)} />
            <stop offset="85%" stop-color="var(--guide-blue)" stop-opacity={(0.14 + digit.curl * 0.11).toFixed(3)} />
            <stop offset="100%" stop-color="var(--guide-blue)" stop-opacity={(0.18 + digit.curl * 0.11).toFixed(3)} />
          {:else}
            <stop offset="0%" stop-color="var(--hand-shadow)" stop-opacity="0" />
            <stop offset="36%" stop-color="var(--hand-shadow)" stop-opacity={(0.04 + digit.curl * 0.06).toFixed(3)} />
            <stop offset="84%" stop-color="var(--hand-shadow)" stop-opacity={(0.10 + digit.curl * 0.10).toFixed(3)} />
            <stop offset="100%" stop-color="var(--hand-shadow)" stop-opacity={(0.13 + digit.curl * 0.11).toFixed(3)} />
          {/if}
        </linearGradient>
      {/each}

      <radialGradient id={`${uid}-dome-${hand.side}`} cx="50%" cy="42%" r="55%">
        <stop offset="0%" stop-color="var(--hand-light)" stop-opacity="var(--hand-dome-alpha)" />
        <stop offset="65%" stop-color="var(--hand-light)" stop-opacity="var(--hand-dome-mid)" />
        <stop offset="100%" stop-color="var(--hand-light)" stop-opacity="0" />
      </radialGradient>
    {/each}
  </defs>

  {#each hands as hand (hand.side)}
    {@const sign = hand.side === 'left' ? 1 : -1}
    <g
      data-hand={hand.side}
      mask={`url(#${uid}-fade-${hand.side})`}
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path
        d={hand.outline}
        transform={`translate(${(sign * 2.0 * hand.scale).toFixed(2)}, ${(5.2 * hand.scale).toFixed(2)})`}
        fill="var(--hand-shadow)"
        fill-opacity="var(--hand-cast-outer)"
        stroke="none"
      />

      <path
        d={hand.outline}
        fill={`url(#${uid}-palm-${hand.side})`}
        stroke="none"
      />

      {#each hand.digits as digit (digit.id)}
        <path
          class={digit.active ? 'finger-active' : undefined}
          d={digit.fillPath}
          fill={`url(#${uid}-cyl-${digit.id})`}
          stroke="none"
        />
        <path
          d={digit.distalSlopePath}
          fill={`url(#${uid}-arch-${digit.id})`}
          stroke="none"
        />
        <path
          d={digit.ridgeHighlight}
          fill="var(--hand-light)"
          fill-opacity="var(--hand-ridge-alpha)"
          stroke="none"
        />
        <ellipse
          cx={digit.pipCenter.x}
          cy={digit.pipCenter.y}
          rx={digit.radius * 0.48}
          ry={digit.radius * 0.32}
          transform={`rotate(${digit.angleDeg.toFixed(1)} ${digit.pipCenter.x.toFixed(2)} ${digit.pipCenter.y.toFixed(2)})`}
          fill={`url(#${uid}-dome-${hand.side})`}
        />
      {/each}

      {#if hand.palmHighlight}
        <path
          d={hand.palmHighlight}
          fill={`url(#${uid}-dome-${hand.side})`}
          opacity=".6"
          stroke="none"
        />
      {/if}

      {#if hand.webValleys}
        <path
          d={hand.webValleys}
          fill="var(--hand-shadow)"
          fill-opacity="var(--hand-valley-alpha)"
          stroke="none"
        />
      {/if}

      {#each hand.mcpDomes as dome}
        <ellipse
          cx={dome.cx}
          cy={dome.cy}
          rx={dome.rx}
          ry={dome.ry}
          transform={`rotate(${dome.angle.toFixed(1)} ${dome.cx.toFixed(2)} ${dome.cy.toFixed(2)})`}
          fill={`url(#${uid}-dome-${hand.side})`}
        />
      {/each}

      {#if hand.tip}
        {#if !reducedMotion && pulseId > 0}
          {#key `${hand.side}-${pulseId}`}
            <circle
              class="tip-ripple"
              cx={hand.tip.x}
              cy={hand.tip.y}
              r={11 * hand.scale}
              fill="none"
              stroke="var(--guide-blue)"
              stroke-width={Math.max(1.2, 1.8 * hand.scale)}
            />
          {/key}
        {/if}
        <circle
          class="finger-active"
          cx={hand.tip.x}
          cy={hand.tip.y}
          r={9 * hand.scale}
          fill="var(--guide-blue)"
          opacity=".22"
        />
      {/if}

      <path
        d={hand.contour}
        fill="none"
        stroke="var(--foreground)"
        stroke-opacity=".38"
        stroke-width={Math.max(1.0, 1.75 * hand.scale)}
      />

      {#if hand.overlapCreases}
        <path
          d={hand.overlapCreases}
          fill="none"
          stroke="var(--foreground)"
          stroke-opacity=".32"
          stroke-width={Math.max(0.9, 1.4 * hand.scale)}
        />
      {/if}

      {#if hand.creases}
        <path
          d={hand.creases}
          fill="none"
          stroke="var(--foreground)"
          stroke-opacity=".14"
          stroke-width={Math.max(0.6, 0.9 * hand.scale)}
        />
      {/if}

      {#if hand.nailPlates}
        <path
          d={hand.nailPlates}
          fill="var(--hand-light)"
          fill-opacity="var(--hand-nail-alpha)"
          stroke="none"
        />
      {/if}
      <path
        d={hand.nails}
        fill="none"
        stroke="var(--foreground)"
        stroke-opacity=".22"
        stroke-width={Math.max(0.7, 1.0 * hand.scale)}
      />
      {#if hand.nailGlints}
        <path
          d={hand.nailGlints}
          fill="none"
          stroke="var(--hand-light)"
          stroke-opacity="var(--hand-glint-alpha)"
          stroke-width={Math.max(0.6, 0.9 * hand.scale)}
        />
      {/if}

      {#if hand.highlight}
        <path
          class="finger-active"
          d={hand.highlight}
          fill="none"
          data-active-finger={hand.finger}
          stroke="var(--guide-blue)"
          stroke-width={Math.max(1.5, 2.3 * hand.scale)}
        />
      {/if}
    </g>
  {/each}
</svg>

<style>
  .keyboard-hands {
    --guide-blue: var(--signal-text);
    --hand-light: #FFFDF8;
    --hand-body: #EDE8DC;
    --hand-shadow: #1D1C1A;
    --hand-edge-shadow: 0.09;
    --hand-flank-shadow: 0.11;
    --hand-mid-alpha: 0.16;
    --hand-crest-alpha: 0.34;
    --hand-active-crest: 0.36;
    --hand-ridge-alpha: 0.28;
    --hand-dome-alpha: 0.32;
    --hand-dome-mid: 0.10;
    --hand-valley-alpha: 0.05;
    --hand-cast-outer: 0.05;
    --hand-nail-alpha: 0.22;
    --hand-glint-alpha: 0.45;
  }

  :global(.dark) .keyboard-hands {
    --guide-blue: var(--signal);
    --hand-light: #F2EFE9;
    --hand-body: #A8A399;
    --hand-shadow: #0D0D10;
    --hand-edge-shadow: 0.20;
    --hand-flank-shadow: 0.22;
    --hand-mid-alpha: 0.07;
    --hand-crest-alpha: 0.15;
    --hand-active-crest: 0.20;
    --hand-ridge-alpha: 0.12;
    --hand-dome-alpha: 0.16;
    --hand-dome-mid: 0.05;
    --hand-valley-alpha: 0.15;
    --hand-cast-outer: 0.14;
    --hand-nail-alpha: 0.10;
    --hand-glint-alpha: 0.28;
  }

  .finger-active {
    transition: opacity 150ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  .tip-ripple {
    transform-box: fill-box;
    transform-origin: center;
    animation: finger-tap-ripple 340ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
  }

  @keyframes finger-tap-ripple {
    0% {
      transform: scale(0.7);
      opacity: 0.5;
    }
    100% {
      transform: scale(1.6);
      opacity: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .tip-ripple {
      animation: none;
      opacity: 0;
    }
  }
</style>

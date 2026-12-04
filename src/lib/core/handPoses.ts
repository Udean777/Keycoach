import type { Finger } from './fingers';

export interface Point { x: number; y: number }
export interface KeyPosition extends Point { width: number; height: number }
type Side = 'left' | 'right';
export interface ShiftTarget { finger: Finger; position: KeyPosition }
export interface HandPose {
  side: Side;
  /** Five contact points, five knuckles, then the palm origin. */
  destinations: Point[];
  active: number;
  scale: number;
  pitch: number;
  reach: 'rest' | 'home' | 'upper' | 'number' | 'lower' | 'thumb';
}

// Hand proportions in key-pitch units (origin = pinky home key); minSpan/maxSpan bound natural flexion.
const anatomy = [
  { name: 'pinky',  x: -0.96, y: 2.28, restDx:  0.02, restDy: -0.05, radius: 0.34, length: 2.72, minSpan: 2.15, maxSpan: 2.70, maxSplay: 0.17 },
  { name: 'ring',   x: -0.18, y: 2.42, restDx:  0.02, restDy: -0.18, radius: 0.36, length: 3.12, minSpan: 2.48, maxSpan: 3.10, maxSplay: 0.13 },
  { name: 'middle', x:  0.72, y: 2.46, restDx:  0.02, restDy: -0.18, radius: 0.37, length: 3.24, minSpan: 2.58, maxSpan: 3.22, maxSplay: 0.13 },
  { name: 'index',  x:  1.88, y: 2.66, restDx:  0.04, restDy: -0.02, radius: 0.36, length: 3.18, minSpan: 2.52, maxSpan: 3.16, maxSplay: 0.19 },
  { name: 'thumb',  x:  2.88, y: 3.84, restDx:  0.00, restDy:  0.00, radius: 0.38, length: 2.18, minSpan: 1.62, maxSpan: 2.16, maxSplay: 0.16 },
] as const;

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(v, hi));
const add = (a: Point, b: Point): Point => ({ x: a.x + b.x, y: a.y + b.y });
const sub = (a: Point, b: Point): Point => ({ x: a.x - b.x, y: a.y - b.y });
const mul = (a: Point, n: number): Point => ({ x: a.x * n, y: a.y * n });
const mix = (a: Point, b: Point, t: number) => add(a, mul(sub(b, a), t));
const unit = (p: Point) => mul(p, 1 / (Math.hypot(p.x, p.y) || 1));
const xy = (p: Point) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`;

export function createHandPoses(home: Partial<Record<Finger, KeyPosition>>, space: KeyPosition,
  target: KeyPosition | null, finger: Finger | null, shift?: ShiftTarget | null): HandPose[] {
  return (['left', 'right'] as const).flatMap(side => {
    const sign = side === 'left' ? 1 : -1;
    const homes = anatomy.slice(0, 4).map(f => home[`${side}-${f.name}` as Finger]);
    if (!homes.every((p): p is KeyPosition => !!p)) return [];
    const origin = homes[0];
    const pitch = Math.abs(homes[3].x - origin.x) / 3;
    if (!pitch) return [];
    const local = (x: number, y: number) => ({ x: origin.x + sign * pitch * x, y: origin.y + pitch * y });
    const roots = anatomy.map(f => local(f.x, f.y));
    const thumb = local(3.54, 1.98);
    thumb.x = clamp(thumb.x, space.x - space.width * .42, space.x + space.width * .42);
    thumb.y = space.y;
    const rest = [
      ...homes.map(({ x, y }, i) => ({
        x: x + sign * pitch * anatomy[i].restDx,
        y: y + pitch * anatomy[i].restDy,
      })),
      thumb,
    ];
    const useShift = shift?.finger.startsWith(side);
    const goal = useShift ? shift!.position : target;
    const digit = useShift ? shift!.finger : finger;
    const active = goal ? anatomy.findIndex(f => digit === `${side}-${f.name}` ||
      (digit === 'thumb' && side === 'right' && f.name === 'thumb')) : -1;
    const delta = active >= 0 && goal ? sub(goal, rest[active]) : { x: 0, y: 0 };

    // Carry most of the reach with the palm so fingers stay strictly within
    // natural human proportions across upper, number, middle, and lower rows.
    const activeSpec = active >= 0 ? anatomy[active] : null;
    const maxResidualX = (activeSpec?.maxSplay ?? 0.16) * pitch;
    const maxResidualUp = (active === 4 ? 0.14 : 0.19) * pitch;
    const maxResidualDown = (active === 4 ? 0.14 : 0.19) * pitch;
    const palm = {
      x: delta.x - clamp(delta.x * (active === 4 ? 0.22 : 0.28), -maxResidualX, maxResidualX),
      y: delta.y - clamp(delta.y * 0.24, -maxResidualUp, maxResidualDown),
    };
    if (active >= 0 && goal && activeSpec) {
      const span = sub(goal, add(roots[active], palm));
      const distance = Math.hypot(span.x, span.y);
      const maxLimit = activeSpec.maxSpan * pitch;
      const minLimit = activeSpec.minSpan * pitch;
      if (distance > maxLimit) {
        Object.assign(palm, add(palm, mul(span, 1 - maxLimit / distance)));
      } else if (distance > 0.001 && distance < minLimit) {
        Object.assign(palm, add(palm, mul(span, 1 - minLimit / distance)));
      }
    }

    // Idle fingers gently counterbalance palm movement so the whole hand stays balanced.
    const passiveTuckY = active >= 0 && active < 4
      ? clamp(-palm.y * 0.12, -pitch * 0.12, pitch * 0.16)
      : 0;
    const tips = rest.map((p, i) => {
      if (i === active && goal) return { x: goal.x, y: goal.y };
      const carried = add(p, palm);
      if (i < 4 && passiveTuckY !== 0) {
        const coupling = Math.abs(i - active) === 1 ? 0.72 : 1;
        return { x: carried.x, y: carried.y + passiveTuckY * coupling };
      }
      return carried;
    });
    const row = origin.height ? delta.y / origin.height : 0;
    const reach: HandPose['reach'] = active < 0 ? 'rest' : active === 4 ? 'thumb'
      : row < -1.5 ? 'number' : row < -.45 ? 'upper' : row > .45 ? 'lower' : 'home';
    return [{ side, active, reach, pitch, scale: pitch / 44,
      destinations: [...tips, ...roots.map(p => add(p, palm)), add(origin, palm)] }];
  });
}

// Skeletal Bezier rig in left-hand pitch units; each point blends [digitIndex, weight] with residual weight on palm.

type Weights = readonly (readonly [number, number])[];
interface RigPoint { x: number; y: number; w: Weights }
interface RigMove { op: 'M'; p: RigPoint }
interface RigLine { op: 'L'; p: RigPoint }
interface RigCubic { op: 'C'; c1: RigPoint; c2: RigPoint; p: RigPoint }
type RigCmd = RigMove | RigLine | RigCubic;

const P = (x: number, y: number, w: Weights = []): RigPoint => ({ x, y, w });

const W_PALM: Weights = [];
const W0 = (t: number): Weights => [[0, t]];
const W1 = (t: number): Weights => [[1, t]];
const W2 = (t: number): Weights => [[2, t]];
const W3 = (t: number): Weights => [[3, t]];
const W4 = (t: number): Weights => [[4, t]];
const W01 = (a: number, b: number): Weights => [[0, a], [1, b]];
const W12 = (a: number, b: number): Weights => [[1, a], [2, b]];
const W23 = (a: number, b: number): Weights => [[2, a], [3, b]];
const W34 = (a: number, b: number): Weights => [[3, a], [4, b]];

// Outer hand contour; wrist ends at y = 5.45 pitch to fade inside the keyboard bottom padding.
const HAND_CONTOUR: readonly RigCmd[] = [
  // Radial wrist -> thenar heel -> outer thumb edge -> thumb tip
  { op: 'M', p: P(2.05, 5.45, W_PALM) },
  { op: 'C', c1: P(2.48, 5.10, W_PALM), c2: P(2.86, 4.78, W_PALM), p: P(3.16, 4.38, W4(0.18)) },
  { op: 'C', c1: P(3.46, 3.98, W4(0.35)), c2: P(3.46, 3.62, W4(0.55)), p: P(3.52, 2.74, W4(0.86)) },
  { op: 'C', c1: P(3.54, 2.46, W4(0.95)), c2: P(3.70, 2.04, W4(1.0)), p: P(3.60, 1.94, W4(1.0)) },
  // Thumb inner edge -> index-thumb cleft
  { op: 'C', c1: P(3.34, 1.66, W4(1.0)), c2: P(2.96, 1.99, W4(0.88)), p: P(2.72, 2.52, W4(0.68)) },
  { op: 'C', c1: P(2.49, 3.05, W4(0.45)), c2: P(2.64, 3.25, W4(0.28)), p: P(2.59, 3.46, W34(0.10, 0.20)) },
  { op: 'C', c1: P(2.55, 3.62, W34(0.10, 0.14)), c2: P(2.31, 4.08, W34(0.12, 0.08)), p: P(2.30, 4.01, W34(0.16, 0.06)) },
  // Index inner edge -> index tip -> middle-index cleft
  { op: 'C', c1: P(2.29, 3.92, W3(0.22)), c2: P(2.35, 3.48, W3(0.42)), p: P(2.40, 3.29, W3(0.56)) },
  { op: 'C', c1: P(2.45, 3.10, W3(0.68)), c2: P(2.56, 2.66, W3(0.82)), p: P(2.75, 2.26, W3(0.92)) },
  { op: 'C', c1: P(2.94, 1.86, W3(0.98)), c2: P(3.32, 0.94, W3(1.0)), p: P(3.36, 0.46, W3(1.0)) },
  { op: 'C', c1: P(3.40, -0.02, W3(1.0)), c2: P(3.07, -0.40, W3(1.0)), p: P(2.70, 0.01, W3(1.0)) },
  { op: 'C', c1: P(2.38, 0.47, W3(0.86)), c2: P(1.48, 2.52, W23(0.22, 0.30)), p: P(1.37, 2.60, W23(0.24, 0.24)) },
  // Middle inner edge -> middle tip -> ring-middle overlap notch
  { op: 'C', c1: P(1.26, 2.67, W23(0.32, 0.16)), c2: P(1.46, 2.00, W2(0.62)), p: P(1.57, 1.70, W2(0.76)) },
  { op: 'C', c1: P(1.69, 1.40, W2(0.86)), c2: P(1.70, 1.38, W2(0.90)), p: P(1.78, 1.25, W2(0.94)) },
  { op: 'C', c1: P(1.90, 1.06, W2(0.98)), c2: P(2.16, 1.05, W2(1.0)), p: P(2.30, 0.56, W2(1.0)) },
  { op: 'C', c1: P(2.44, 0.07, W2(1.0)), c2: P(2.28, -0.18, W2(1.0)), p: P(2.01, -0.21, W2(1.0)) },
  { op: 'C', c1: P(1.74, -0.23, W2(1.0)), c2: P(1.62, -0.01, W2(0.88)), p: P(1.46, 0.27, W12(0.35, 0.65)) },
  { op: 'L', p: P(1.38, 0.34, W12(0.50, 0.50)) },
  // Ring tip -> pinky-ring overlap notch
  { op: 'C', c1: P(1.42, 0.20, W12(0.78, 0.22)), c2: P(1.45, 0.14, W1(0.92)), p: P(1.43, 0.03, W1(0.98)) },
  { op: 'C', c1: P(1.41, -0.12, W1(1.0)), c2: P(1.26, -0.22, W1(1.0)), p: P(1.10, -0.24, W1(1.0)) },
  { op: 'C', c1: P(0.94, -0.26, W1(1.0)), c2: P(0.51, 0.01, W1(0.82)), p: P(0.41, 0.15, W01(0.50, 0.50)) },
  // Pinky tip -> outer pinky arch -> hypothenar edge -> ulnar wrist
  { op: 'C', c1: P(0.36, 0.10, W01(0.78, 0.22)), c2: P(0.31, 0.05, W0(0.94)), p: P(0.27, 0.01, W0(1.0)) },
  { op: 'C', c1: P(0.16, -0.12, W0(1.0)), c2: P(0.03, -0.14, W0(1.0)), p: P(-0.04, -0.07, W0(1.0)) },
  { op: 'C', c1: P(-0.11, 0.00, W0(0.98)), c2: P(-0.39, 0.36, W0(0.88)), p: P(-0.62, 0.88, W0(0.76)) },
  { op: 'C', c1: P(-0.86, 1.39, W0(0.56)), c2: P(-1.00, 1.56, W0(0.42)), p: P(-1.06, 1.68, W0(0.32)) },
  { op: 'C', c1: P(-1.12, 1.80, W0(0.24)), c2: P(-1.19, 2.04, W0(0.14)), p: P(-1.27, 2.24, W0(0.06)) },
  { op: 'C', c1: P(-1.35, 2.44, W_PALM), c2: P(-1.62, 4.10, W_PALM), p: P(-1.70, 4.78, W_PALM) },
  { op: 'C', c1: P(-1.74, 5.08, W_PALM), c2: P(-1.80, 5.28, W_PALM), p: P(-1.88, 5.45, W_PALM) },
];

// Authentic interior overlapping finger separation lines from hands.svg
const HAND_OVERLAP_CREASES: readonly (readonly RigCmd[])[] = [
  // Pinky-Ring curved dorsal overlap line
  [
    { op: 'M', p: P(-0.93, 2.74, W01(0.08, 0.08)) },
    { op: 'C', c1: P(-0.81, 2.55, W01(0.16, 0.16)), c2: P(-0.75, 2.32, W01(0.24, 0.24)), p: P(-0.70, 1.87, W01(0.38, 0.38)) },
    { op: 'C', c1: P(-0.64, 1.42, W01(0.45, 0.45)), c2: P(-0.62, 1.02, W01(0.48, 0.50)), p: P(-0.49, 0.87, W01(0.46, 0.54)) },
    { op: 'C', c1: P(-0.36, 0.72, W01(0.44, 0.56)), c2: P(0.32, 0.29, W01(0.48, 0.52)), p: P(0.41, 0.15, W01(0.50, 0.50)) },
  ],
  // Ring-Middle curved dorsal overlap line
  [
    { op: 'M', p: P(-0.08, 2.64, W12(0.08, 0.08)) },
    { op: 'C', c1: P(0.06, 2.50, W12(0.18, 0.18)), c2: P(0.20, 2.27, W12(0.28, 0.28)), p: P(0.37, 1.63, W12(0.42, 0.42)) },
    { op: 'C', c1: P(0.54, 0.99, W12(0.48, 0.48)), c2: P(0.74, 0.70, W12(0.48, 0.52)), p: P(0.88, 0.64, W12(0.48, 0.52)) },
    { op: 'C', c1: P(1.02, 0.57, W12(0.48, 0.52)), c2: P(1.16, 0.46, W12(0.50, 0.50)), p: P(1.38, 0.34, W12(0.50, 0.50)) },
  ],
];

// Per-finger exact contour & closed fill paths matching the 1:1 silhouette above,
// used for both individual semi-3D cylindrical shading and crisp active-finger highlight.
interface DigitRig {
  stroke: readonly RigCmd[];
  fill: readonly RigCmd[];
  slope: readonly RigCmd[];
  ridge: readonly RigCmd[];
  nail: readonly RigCmd[];
  nailPlate: readonly RigCmd[];
  nailGlint: readonly RigCmd[];
  pipCrease: readonly RigCmd[];
  cylL: RigPoint;
  cylR: RigPoint;
  archStart: RigPoint;
  archEnd: RigPoint;
  pipCenter: RigPoint;
  pipAngleOffset: number;
}

const DIGIT_RIGS: readonly DigitRig[] = [
  // 0: Pinky
  {
    stroke: [
      { op: 'M', p: P(-1.24, 2.18, W0(0.10)) },
      { op: 'C', c1: P(-1.16, 1.98, W0(0.20)), c2: P(-1.10, 1.78, W0(0.32)), p: P(-1.06, 1.68, W0(0.32)) },
      { op: 'C', c1: P(-1.00, 1.56, W0(0.42)), c2: P(-0.86, 1.39, W0(0.56)), p: P(-0.62, 0.88, W0(0.76)) },
      { op: 'C', c1: P(-0.39, 0.36, W0(0.88)), c2: P(-0.11, 0.00, W0(0.98)), p: P(-0.04, -0.07, W0(1.0)) },
      { op: 'C', c1: P(0.03, -0.14, W0(1.0)), c2: P(0.16, -0.12, W0(1.0)), p: P(0.27, 0.01, W0(1.0)) },
      { op: 'C', c1: P(0.31, 0.05, W0(0.94)), c2: P(0.36, 0.10, W01(0.78, 0.22)), p: P(0.41, 0.15, W01(0.50, 0.50)) },
      { op: 'C', c1: P(0.32, 0.29, W01(0.48, 0.52)), c2: P(-0.36, 0.72, W01(0.44, 0.56)), p: P(-0.49, 0.87, W01(0.46, 0.54)) },
      { op: 'C', c1: P(-0.62, 1.02, W01(0.48, 0.50)), c2: P(-0.64, 1.42, W01(0.45, 0.45)), p: P(-0.70, 1.87, W01(0.38, 0.38)) },
      { op: 'C', c1: P(-0.75, 2.18, W01(0.24, 0.24)), c2: P(-0.81, 2.42, W01(0.16, 0.16)), p: P(-0.88, 2.58, W01(0.10, 0.10)) },
    ],
    fill: [
      { op: 'M', p: P(-1.24, 2.18, W0(0.10)) },
      { op: 'C', c1: P(-1.16, 1.98, W0(0.20)), c2: P(-1.10, 1.78, W0(0.32)), p: P(-1.06, 1.68, W0(0.32)) },
      { op: 'C', c1: P(-1.00, 1.56, W0(0.42)), c2: P(-0.86, 1.39, W0(0.56)), p: P(-0.62, 0.88, W0(0.76)) },
      { op: 'C', c1: P(-0.39, 0.36, W0(0.88)), c2: P(-0.11, 0.00, W0(0.98)), p: P(-0.04, -0.07, W0(1.0)) },
      { op: 'C', c1: P(0.03, -0.14, W0(1.0)), c2: P(0.16, -0.12, W0(1.0)), p: P(0.27, 0.01, W0(1.0)) },
      { op: 'C', c1: P(0.31, 0.05, W0(0.94)), c2: P(0.36, 0.10, W01(0.78, 0.22)), p: P(0.41, 0.15, W01(0.50, 0.50)) },
      { op: 'C', c1: P(0.32, 0.29, W01(0.48, 0.52)), c2: P(-0.36, 0.72, W01(0.44, 0.56)), p: P(-0.49, 0.87, W01(0.46, 0.54)) },
      { op: 'C', c1: P(-0.62, 1.02, W01(0.48, 0.50)), c2: P(-0.64, 1.42, W01(0.45, 0.45)), p: P(-0.70, 1.87, W01(0.38, 0.38)) },
      { op: 'C', c1: P(-0.86, 2.38, W0(0.16)), c2: P(-1.12, 2.44, W0(0.12)), p: P(-1.24, 2.18, W0(0.10)) },
    ],
    slope: [
      { op: 'M', p: P(-0.62, 0.88, W0(0.76)) },
      { op: 'C', c1: P(-0.39, 0.36, W0(0.88)), c2: P(-0.11, 0.00, W0(0.98)), p: P(-0.04, -0.07, W0(1.0)) },
      { op: 'C', c1: P(0.03, -0.14, W0(1.0)), c2: P(0.16, -0.12, W0(1.0)), p: P(0.27, 0.01, W0(1.0)) },
      { op: 'C', c1: P(0.31, 0.05, W0(0.94)), c2: P(0.36, 0.10, W01(0.78, 0.22)), p: P(0.41, 0.15, W01(0.50, 0.50)) },
      { op: 'C', c1: P(0.32, 0.29, W01(0.48, 0.52)), c2: P(-0.36, 0.72, W01(0.44, 0.56)), p: P(-0.49, 0.87, W01(0.46, 0.54)) },
      { op: 'C', c1: P(-0.54, 0.92, W0(0.72)), c2: P(-0.59, 0.92, W0(0.74)), p: P(-0.62, 0.88, W0(0.76)) },
    ],
    ridge: [
      { op: 'M', p: P(-0.98, 1.92, W0(0.28)) },
      { op: 'C', c1: P(-0.88, 1.56, W0(0.46)), c2: P(-0.74, 1.18, W0(0.68)), p: P(-0.56, 0.86, W0(0.78)) },
      { op: 'C', c1: P(-0.44, 0.66, W0(0.84)), c2: P(-0.30, 0.60, W0(0.86)), p: P(-0.38, 0.92, W0(0.74)) },
      { op: 'C', c1: P(-0.52, 1.32, W0(0.54)), c2: P(-0.72, 1.72, W0(0.34)), p: P(-0.98, 1.92, W0(0.28)) },
    ],
    nail: [
      { op: 'M', p: P(-0.08, 0.11, W0(0.98)) },
      { op: 'C', c1: P(0.00, 0.22, W0(0.98)), c2: P(0.15, 0.22, W0(0.98)), p: P(0.22, 0.11, W0(0.98)) },
    ],
    nailPlate: [
      { op: 'M', p: P(-0.08, 0.11, W0(0.98)) },
      { op: 'C', c1: P(0.00, 0.22, W0(0.98)), c2: P(0.15, 0.22, W0(0.98)), p: P(0.22, 0.11, W0(0.98)) },
      { op: 'C', c1: P(0.14, -0.05, W0(1.0)), c2: P(0.00, -0.06, W0(1.0)), p: P(-0.08, 0.11, W0(0.98)) },
    ],
    nailGlint: [
      { op: 'M', p: P(-0.01, 0.04, W0(0.99)) },
      { op: 'C', c1: P(0.05, 0.00, W0(1.0)), c2: P(0.12, 0.01, W0(1.0)), p: P(0.16, 0.05, W0(0.99)) },
    ],
    pipCrease: [
      { op: 'M', p: P(-0.62, 0.98, W0(0.72)) },
      { op: 'C', c1: P(-0.54, 0.90, W0(0.74)), c2: P(-0.46, 0.89, W0(0.74)), p: P(-0.39, 0.94, W0(0.72)) },
    ],
    cylL: P(-0.92, 1.15, W0(0.64)),
    cylR: P(-0.22, 1.32, W0(0.60)),
    archStart: P(-0.54, 0.86, W0(0.76)),
    archEnd: P(0.08, -0.06, W0(1.0)),
    pipCenter: P(-0.56, 0.92, W0(0.74)),
    pipAngleOffset: -22,
  },

  // 1: Ring
  {
    stroke: [
      { op: 'M', p: P(-0.88, 2.58, W01(0.10, 0.10)) },
      { op: 'C', c1: P(-0.80, 2.38, W01(0.18, 0.18)), c2: P(-0.74, 2.16, W01(0.28, 0.28)), p: P(-0.70, 1.87, W01(0.38, 0.38)) },
      { op: 'C', c1: P(-0.64, 1.42, W01(0.45, 0.45)), c2: P(-0.62, 1.02, W01(0.48, 0.50)), p: P(-0.49, 0.87, W01(0.46, 0.54)) },
      { op: 'C', c1: P(-0.36, 0.72, W01(0.44, 0.56)), c2: P(0.32, 0.29, W01(0.48, 0.52)), p: P(0.41, 0.15, W01(0.50, 0.50)) },
      { op: 'C', c1: P(0.51, 0.01, W1(0.82)), c2: P(0.94, -0.26, W1(1.0)), p: P(1.10, -0.24, W1(1.0)) },
      { op: 'C', c1: P(1.26, -0.22, W1(1.0)), c2: P(1.41, -0.12, W1(1.0)), p: P(1.43, 0.03, W1(0.98)) },
      { op: 'C', c1: P(1.45, 0.14, W1(0.92)), c2: P(1.42, 0.20, W12(0.78, 0.22)), p: P(1.38, 0.34, W12(0.50, 0.50)) },
      { op: 'C', c1: P(1.16, 0.46, W12(0.50, 0.50)), c2: P(1.02, 0.57, W12(0.48, 0.52)), p: P(0.88, 0.64, W12(0.48, 0.52)) },
      { op: 'C', c1: P(0.74, 0.70, W12(0.48, 0.52)), c2: P(0.54, 0.99, W12(0.48, 0.48)), p: P(0.37, 1.63, W12(0.42, 0.42)) },
      { op: 'C', c1: P(0.20, 2.27, W12(0.28, 0.28)), c2: P(0.06, 2.50, W12(0.18, 0.18)), p: P(-0.08, 2.64, W12(0.08, 0.08)) },
    ],
    fill: [
      { op: 'M', p: P(-0.88, 2.58, W01(0.10, 0.10)) },
      { op: 'C', c1: P(-0.80, 2.38, W01(0.18, 0.18)), c2: P(-0.74, 2.16, W01(0.28, 0.28)), p: P(-0.70, 1.87, W01(0.38, 0.38)) },
      { op: 'C', c1: P(-0.64, 1.42, W01(0.45, 0.45)), c2: P(-0.62, 1.02, W01(0.48, 0.50)), p: P(-0.49, 0.87, W01(0.46, 0.54)) },
      { op: 'C', c1: P(-0.36, 0.72, W01(0.44, 0.56)), c2: P(0.32, 0.29, W01(0.48, 0.52)), p: P(0.41, 0.15, W01(0.50, 0.50)) },
      { op: 'C', c1: P(0.51, 0.01, W1(0.82)), c2: P(0.94, -0.26, W1(1.0)), p: P(1.10, -0.24, W1(1.0)) },
      { op: 'C', c1: P(1.26, -0.22, W1(1.0)), c2: P(1.41, -0.12, W1(1.0)), p: P(1.43, 0.03, W1(0.98)) },
      { op: 'C', c1: P(1.45, 0.14, W1(0.92)), c2: P(1.42, 0.20, W12(0.78, 0.22)), p: P(1.38, 0.34, W12(0.50, 0.50)) },
      { op: 'C', c1: P(1.16, 0.46, W12(0.50, 0.50)), c2: P(1.02, 0.57, W12(0.48, 0.52)), p: P(0.88, 0.64, W12(0.48, 0.52)) },
      { op: 'C', c1: P(0.74, 0.70, W12(0.48, 0.52)), c2: P(0.54, 0.99, W12(0.48, 0.48)), p: P(0.37, 1.63, W12(0.42, 0.42)) },
      { op: 'C', c1: P(0.20, 2.27, W12(0.28, 0.28)), c2: P(0.06, 2.50, W12(0.18, 0.18)), p: P(-0.08, 2.64, W12(0.08, 0.08)) },
      { op: 'C', c1: P(-0.34, 2.76, W1(0.14)), c2: P(-0.68, 2.76, W1(0.14)), p: P(-0.88, 2.58, W01(0.10, 0.10)) },
    ],
    slope: [
      { op: 'M', p: P(-0.32, 0.76, W1(0.74)) },
      { op: 'C', c1: P(0.06, 0.48, W1(0.82)), c2: P(0.32, 0.29, W01(0.48, 0.52)), p: P(0.41, 0.15, W01(0.50, 0.50)) },
      { op: 'C', c1: P(0.51, 0.01, W1(0.82)), c2: P(0.94, -0.26, W1(1.0)), p: P(1.10, -0.24, W1(1.0)) },
      { op: 'C', c1: P(1.26, -0.22, W1(1.0)), c2: P(1.41, -0.12, W1(1.0)), p: P(1.43, 0.03, W1(0.98)) },
      { op: 'C', c1: P(1.45, 0.14, W1(0.92)), c2: P(1.42, 0.20, W12(0.78, 0.22)), p: P(1.38, 0.34, W12(0.50, 0.50)) },
      { op: 'C', c1: P(1.16, 0.46, W12(0.50, 0.50)), c2: P(1.02, 0.57, W12(0.48, 0.52)), p: P(0.88, 0.64, W12(0.48, 0.52)) },
      { op: 'C', c1: P(0.46, 0.84, W1(0.74)), c2: P(-0.08, 0.94, W1(0.74)), p: P(-0.32, 0.76, W1(0.74)) },
    ],
    ridge: [
      { op: 'M', p: P(-0.56, 2.22, W1(0.28)) },
      { op: 'C', c1: P(-0.46, 1.72, W1(0.48)), c2: P(-0.32, 1.18, W1(0.72)), p: P(-0.10, 0.84, W1(0.80)) },
      { op: 'C', c1: P(0.14, 0.54, W1(0.86)), c2: P(0.40, 0.54, W1(0.86)), p: P(0.28, 0.96, W1(0.76)) },
      { op: 'C', c1: P(0.10, 1.48, W1(0.54)), c2: P(-0.18, 1.98, W1(0.32)), p: P(-0.56, 2.22, W1(0.28)) },
    ],
    nail: [
      { op: 'M', p: P(0.84, 0.04, W1(0.98)) },
      { op: 'C', c1: P(0.96, 0.16, W1(0.98)), c2: P(1.16, 0.16, W1(0.98)), p: P(1.26, 0.02, W1(0.98)) },
    ],
    nailPlate: [
      { op: 'M', p: P(0.84, 0.04, W1(0.98)) },
      { op: 'C', c1: P(0.96, 0.16, W1(0.98)), c2: P(1.16, 0.16, W1(0.98)), p: P(1.26, 0.02, W1(0.98)) },
      { op: 'C', c1: P(1.22, -0.15, W1(1.0)), c2: P(0.95, -0.18, W1(1.0)), p: P(0.84, 0.04, W1(0.98)) },
    ],
    nailGlint: [
      { op: 'M', p: P(0.94, -0.06, W1(0.99)) },
      { op: 'C', c1: P(1.03, -0.11, W1(1.0)), c2: P(1.13, -0.11, W1(1.0)), p: P(1.20, -0.05, W1(0.99)) },
    ],
    pipCrease: [
      { op: 'M', p: P(-0.18, 0.88, W1(0.74)) },
      { op: 'C', c1: P(-0.02, 0.78, W1(0.76)), c2: P(0.16, 0.78, W1(0.76)), p: P(0.30, 0.88, W1(0.74)) },
    ],
    cylL: P(-0.62, 1.24, W1(0.64)),
    cylR: P(0.42, 1.48, W1(0.60)),
    archStart: P(0.08, 0.78, W1(0.76)),
    archEnd: P(1.08, -0.22, W1(1.0)),
    pipCenter: P(0.04, 0.84, W1(0.76)),
    pipAngleOffset: -28,
  },

  // 2: Middle
  {
    stroke: [
      { op: 'M', p: P(-0.08, 2.64, W12(0.08, 0.08)) },
      { op: 'C', c1: P(0.06, 2.50, W12(0.18, 0.18)), c2: P(0.20, 2.27, W12(0.28, 0.28)), p: P(0.37, 1.63, W12(0.42, 0.42)) },
      { op: 'C', c1: P(0.54, 0.99, W12(0.48, 0.48)), c2: P(0.74, 0.70, W12(0.48, 0.52)), p: P(0.88, 0.64, W12(0.48, 0.52)) },
      { op: 'C', c1: P(1.02, 0.57, W12(0.48, 0.52)), c2: P(1.16, 0.46, W12(0.50, 0.50)), p: P(1.38, 0.34, W12(0.50, 0.50)) },
      { op: 'L', p: P(1.46, 0.27, W12(0.35, 0.65)) },
      { op: 'C', c1: P(1.62, -0.01, W2(0.88)), c2: P(1.74, -0.23, W2(1.0)), p: P(2.01, -0.21, W2(1.0)) },
      { op: 'C', c1: P(2.28, -0.18, W2(1.0)), c2: P(2.44, 0.07, W2(1.0)), p: P(2.30, 0.56, W2(1.0)) },
      { op: 'C', c1: P(2.16, 1.05, W2(1.0)), c2: P(1.90, 1.06, W2(0.98)), p: P(1.78, 1.25, W2(0.94)) },
      { op: 'C', c1: P(1.70, 1.38, W2(0.90)), c2: P(1.69, 1.40, W2(0.86)), p: P(1.57, 1.70, W2(0.76)) },
      { op: 'C', c1: P(1.46, 2.00, W2(0.62)), c2: P(1.26, 2.67, W23(0.32, 0.16)), p: P(1.37, 2.60, W23(0.24, 0.24)) },
    ],
    fill: [
      { op: 'M', p: P(-0.08, 2.64, W12(0.08, 0.08)) },
      { op: 'C', c1: P(0.06, 2.50, W12(0.18, 0.18)), c2: P(0.20, 2.27, W12(0.28, 0.28)), p: P(0.37, 1.63, W12(0.42, 0.42)) },
      { op: 'C', c1: P(0.54, 0.99, W12(0.48, 0.48)), c2: P(0.74, 0.70, W12(0.48, 0.52)), p: P(0.88, 0.64, W12(0.48, 0.52)) },
      { op: 'C', c1: P(1.02, 0.57, W12(0.48, 0.52)), c2: P(1.16, 0.46, W12(0.50, 0.50)), p: P(1.38, 0.34, W12(0.50, 0.50)) },
      { op: 'L', p: P(1.46, 0.27, W12(0.35, 0.65)) },
      { op: 'C', c1: P(1.62, -0.01, W2(0.88)), c2: P(1.74, -0.23, W2(1.0)), p: P(2.01, -0.21, W2(1.0)) },
      { op: 'C', c1: P(2.28, -0.18, W2(1.0)), c2: P(2.44, 0.07, W2(1.0)), p: P(2.30, 0.56, W2(1.0)) },
      { op: 'C', c1: P(2.16, 1.05, W2(1.0)), c2: P(1.90, 1.06, W2(0.98)), p: P(1.78, 1.25, W2(0.94)) },
      { op: 'C', c1: P(1.70, 1.38, W2(0.90)), c2: P(1.69, 1.40, W2(0.86)), p: P(1.57, 1.70, W2(0.76)) },
      { op: 'C', c1: P(1.46, 2.00, W2(0.62)), c2: P(1.26, 2.67, W23(0.32, 0.16)), p: P(1.37, 2.60, W23(0.24, 0.24)) },
      { op: 'C', c1: P(0.94, 2.86, W2(0.18)), c2: P(0.34, 2.84, W2(0.16)), p: P(-0.08, 2.64, W12(0.08, 0.08)) },
    ],
    slope: [
      { op: 'M', p: P(0.88, 0.64, W12(0.48, 0.52)) },
      { op: 'C', c1: P(1.02, 0.57, W12(0.48, 0.52)), c2: P(1.16, 0.46, W12(0.50, 0.50)), p: P(1.38, 0.34, W12(0.50, 0.50)) },
      { op: 'L', p: P(1.46, 0.27, W12(0.35, 0.65)) },
      { op: 'C', c1: P(1.62, -0.01, W2(0.88)), c2: P(1.74, -0.23, W2(1.0)), p: P(2.01, -0.21, W2(1.0)) },
      { op: 'C', c1: P(2.28, -0.18, W2(1.0)), c2: P(2.44, 0.07, W2(1.0)), p: P(2.30, 0.56, W2(1.0)) },
      { op: 'C', c1: P(2.16, 1.05, W2(1.0)), c2: P(1.90, 1.06, W2(0.98)), p: P(1.78, 1.25, W2(0.94)) },
      { op: 'C', c1: P(1.42, 1.04, W2(0.82)), c2: P(1.06, 0.86, W2(0.76)), p: P(0.88, 0.64, W12(0.48, 0.52)) },
    ],
    ridge: [
      { op: 'M', p: P(0.42, 2.34, W2(0.28)) },
      { op: 'C', c1: P(0.58, 1.82, W2(0.48)), c2: P(0.80, 1.26, W2(0.72)), p: P(1.06, 0.92, W2(0.82)) },
      { op: 'C', c1: P(1.30, 0.64, W2(0.88)), c2: P(1.52, 0.72, W2(0.88)), p: P(1.40, 1.12, W2(0.78)) },
      { op: 'C', c1: P(1.18, 1.66, W2(0.56)), c2: P(0.86, 2.12, W2(0.32)), p: P(0.42, 2.34, W2(0.28)) },
    ],
    nail: [
      { op: 'M', p: P(1.78, 0.14, W2(0.98)) },
      { op: 'C', c1: P(1.92, 0.25, W2(0.98)), c2: P(2.12, 0.24, W2(0.98)), p: P(2.21, 0.09, W2(0.98)) },
    ],
    nailPlate: [
      { op: 'M', p: P(1.78, 0.14, W2(0.98)) },
      { op: 'C', c1: P(1.92, 0.25, W2(0.98)), c2: P(2.12, 0.24, W2(0.98)), p: P(2.21, 0.09, W2(0.98)) },
      { op: 'C', c1: P(2.21, -0.10, W2(1.0)), c2: P(1.92, -0.15, W2(1.0)), p: P(1.78, 0.14, W2(0.98)) },
    ],
    nailGlint: [
      { op: 'M', p: P(1.88, 0.02, W2(0.99)) },
      { op: 'C', c1: P(1.98, -0.05, W2(1.0)), c2: P(2.08, -0.05, W2(1.0)), p: P(2.15, 0.01, W2(0.99)) },
    ],
    pipCrease: [
      { op: 'M', p: P(0.96, 1.04, W2(0.76)) },
      { op: 'C', c1: P(1.14, 0.94, W2(0.78)), c2: P(1.34, 0.96, W2(0.78)), p: P(1.48, 1.08, W2(0.76)) },
    ],
    cylL: P(0.42, 1.38, W2(0.64)),
    cylR: P(1.66, 1.66, W2(0.64)),
    archStart: P(1.16, 0.88, W2(0.80)),
    archEnd: P(2.02, -0.20, W2(1.0)),
    pipCenter: P(1.18, 0.98, W2(0.78)),
    pipAngleOffset: -24,
  },

  // 3: Index
  {
    stroke: [
      { op: 'M', p: P(1.37, 2.60, W23(0.24, 0.24)) },
      { op: 'C', c1: P(1.48, 2.52, W23(0.22, 0.30)), c2: P(2.38, 0.47, W3(0.86)), p: P(2.70, 0.01, W3(1.0)) },
      { op: 'C', c1: P(3.07, -0.40, W3(1.0)), c2: P(3.40, -0.02, W3(1.0)), p: P(3.36, 0.46, W3(1.0)) },
      { op: 'C', c1: P(3.32, 0.94, W3(1.0)), c2: P(2.94, 1.86, W3(0.98)), p: P(2.75, 2.26, W3(0.92)) },
      { op: 'C', c1: P(2.58, 2.62, W3(0.82)), c2: P(2.48, 2.98, W3(0.68)), p: P(2.42, 3.22, W3(0.56)) },
    ],
    fill: [
      { op: 'M', p: P(1.37, 2.60, W23(0.24, 0.24)) },
      { op: 'C', c1: P(1.48, 2.52, W23(0.22, 0.30)), c2: P(2.38, 0.47, W3(0.86)), p: P(2.70, 0.01, W3(1.0)) },
      { op: 'C', c1: P(3.07, -0.40, W3(1.0)), c2: P(3.40, -0.02, W3(1.0)), p: P(3.36, 0.46, W3(1.0)) },
      { op: 'C', c1: P(3.32, 0.94, W3(1.0)), c2: P(2.94, 1.86, W3(0.98)), p: P(2.75, 2.26, W3(0.92)) },
      { op: 'C', c1: P(2.56, 2.66, W3(0.82)), c2: P(2.45, 3.10, W3(0.68)), p: P(2.40, 3.29, W3(0.56)) },
      { op: 'C', c1: P(2.12, 3.22, W3(0.32)), c2: P(1.66, 2.94, W3(0.26)), p: P(1.37, 2.60, W23(0.24, 0.24)) },
    ],
    slope: [
      { op: 'M', p: P(2.14, 1.12, W3(0.80)) },
      { op: 'C', c1: P(2.42, 0.56, W3(0.90)), c2: P(2.56, 0.22, W3(0.96)), p: P(2.70, 0.01, W3(1.0)) },
      { op: 'C', c1: P(3.07, -0.40, W3(1.0)), c2: P(3.40, -0.02, W3(1.0)), p: P(3.36, 0.46, W3(1.0)) },
      { op: 'C', c1: P(3.32, 0.94, W3(1.0)), c2: P(3.12, 1.44, W3(0.96)), p: P(2.96, 1.76, W3(0.90)) },
      { op: 'C', c1: P(2.64, 1.48, W3(0.84)), c2: P(2.36, 1.32, W3(0.82)), p: P(2.14, 1.12, W3(0.80)) },
    ],
    ridge: [
      { op: 'M', p: P(1.78, 2.62, W3(0.34)) },
      { op: 'C', c1: P(1.96, 2.12, W3(0.56)), c2: P(2.18, 1.54, W3(0.76)), p: P(2.38, 1.16, W3(0.84)) },
      { op: 'C', c1: P(2.56, 0.88, W3(0.90)), c2: P(2.78, 0.98, W3(0.90)), p: P(2.66, 1.38, W3(0.80)) },
      { op: 'C', c1: P(2.46, 1.94, W3(0.58)), c2: P(2.18, 2.42, W3(0.38)), p: P(1.78, 2.62, W3(0.34)) },
    ],
    nail: [
      { op: 'M', p: P(2.74, 0.24, W3(0.98)) },
      { op: 'C', c1: P(2.86, 0.36, W3(0.98)), c2: P(3.06, 0.36, W3(0.98)), p: P(3.16, 0.22, W3(0.98)) },
    ],
    nailPlate: [
      { op: 'M', p: P(2.74, 0.24, W3(0.98)) },
      { op: 'C', c1: P(2.86, 0.36, W3(0.98)), c2: P(3.06, 0.36, W3(0.98)), p: P(3.16, 0.22, W3(0.98)) },
      { op: 'C', c1: P(3.22, -0.02, W3(1.0)), c2: P(2.94, -0.10, W3(1.0)), p: P(2.74, 0.24, W3(0.98)) },
    ],
    nailGlint: [
      { op: 'M', p: P(2.85, 0.11, W3(0.99)) },
      { op: 'C', c1: P(2.96, 0.04, W3(1.0)), c2: P(3.06, 0.05, W3(1.0)), p: P(3.12, 0.12, W3(0.99)) },
    ],
    pipCrease: [
      { op: 'M', p: P(2.26, 1.24, W3(0.80)) },
      { op: 'C', c1: P(2.44, 1.16, W3(0.82)), c2: P(2.62, 1.20, W3(0.82)), p: P(2.76, 1.32, W3(0.80)) },
    ],
    cylL: P(1.94, 1.44, W3(0.72)),
    cylR: P(3.08, 1.88, W3(0.76)),
    archStart: P(2.48, 1.18, W3(0.82)),
    archEnd: P(3.04, -0.12, W3(1.0)),
    pipCenter: P(2.50, 1.24, W3(0.82)),
    pipAngleOffset: -20,
  },

  // 4: Thumb
  {
    stroke: [
      { op: 'M', p: P(2.30, 4.01, W34(0.16, 0.06)) },
      { op: 'C', c1: P(2.31, 4.08, W34(0.12, 0.08)), c2: P(2.55, 3.62, W34(0.10, 0.14)), p: P(2.59, 3.46, W34(0.10, 0.20)) },
      { op: 'C', c1: P(2.64, 3.25, W4(0.28)), c2: P(2.49, 3.05, W4(0.45)), p: P(2.72, 2.52, W4(0.68)) },
      { op: 'C', c1: P(2.96, 1.99, W4(0.88)), c2: P(3.34, 1.66, W4(1.0)), p: P(3.60, 1.94, W4(1.0)) },
      { op: 'C', c1: P(3.70, 2.04, W4(1.0)), c2: P(3.54, 2.46, W4(0.95)), p: P(3.52, 2.74, W4(0.86)) },
      { op: 'C', c1: P(3.46, 3.62, W4(0.55)), c2: P(3.46, 3.98, W4(0.35)), p: P(3.16, 4.38, W4(0.18)) },
    ],
    fill: [
      { op: 'M', p: P(2.38, 3.88, W4(0.16)) },
      { op: 'C', c1: P(2.52, 3.64, W4(0.24)), c2: P(2.56, 3.52, W4(0.28)), p: P(2.59, 3.46, W34(0.10, 0.20)) },
      { op: 'C', c1: P(2.64, 3.25, W4(0.28)), c2: P(2.49, 3.05, W4(0.45)), p: P(2.72, 2.52, W4(0.68)) },
      { op: 'C', c1: P(2.96, 1.99, W4(0.88)), c2: P(3.34, 1.66, W4(1.0)), p: P(3.60, 1.94, W4(1.0)) },
      { op: 'C', c1: P(3.70, 2.04, W4(1.0)), c2: P(3.54, 2.46, W4(0.95)), p: P(3.52, 2.74, W4(0.86)) },
      { op: 'C', c1: P(3.46, 3.62, W4(0.55)), c2: P(3.46, 3.98, W4(0.35)), p: P(3.16, 4.38, W4(0.18)) },
      { op: 'C', c1: P(2.76, 4.36, W4(0.16)), c2: P(2.48, 4.18, W4(0.14)), p: P(2.38, 3.88, W4(0.16)) },
    ],
    slope: [
      { op: 'M', p: P(2.72, 2.52, W4(0.68)) },
      { op: 'C', c1: P(2.96, 1.99, W4(0.88)), c2: P(3.34, 1.66, W4(1.0)), p: P(3.60, 1.94, W4(1.0)) },
      { op: 'C', c1: P(3.70, 2.04, W4(1.0)), c2: P(3.54, 2.46, W4(0.95)), p: P(3.52, 2.74, W4(0.86)) },
      { op: 'C', c1: P(3.26, 2.86, W4(0.76)), c2: P(2.94, 2.78, W4(0.72)), p: P(2.72, 2.52, W4(0.68)) },
    ],
    ridge: [
      { op: 'M', p: P(2.86, 3.82, W4(0.36)) },
      { op: 'C', c1: P(2.94, 3.38, W4(0.56)), c2: P(3.04, 2.94, W4(0.72)), p: P(3.16, 2.66, W4(0.80)) },
      { op: 'C', c1: P(3.28, 2.44, W4(0.86)), c2: P(3.42, 2.58, W4(0.86)), p: P(3.34, 2.96, W4(0.74)) },
      { op: 'C', c1: P(3.24, 3.42, W4(0.54)), c2: P(3.10, 3.74, W4(0.36)), p: P(2.86, 3.82, W4(0.36)) },
    ],
    nail: [
      { op: 'M', p: P(3.24, 1.96, W4(0.98)) },
      { op: 'C', c1: P(3.26, 2.16, W4(0.96)), c2: P(3.38, 2.28, W4(0.96)), p: P(3.52, 2.24, W4(0.96)) },
    ],
    nailPlate: [
      { op: 'M', p: P(3.24, 1.96, W4(0.98)) },
      { op: 'C', c1: P(3.26, 2.16, W4(0.96)), c2: P(3.38, 2.28, W4(0.96)), p: P(3.52, 2.24, W4(0.96)) },
      { op: 'C', c1: P(3.58, 2.04, W4(1.0)), c2: P(3.44, 1.88, W4(1.0)), p: P(3.24, 1.96, W4(0.98)) },
    ],
    nailGlint: [
      { op: 'M', p: P(3.34, 1.98, W4(0.99)) },
      { op: 'C', c1: P(3.40, 1.98, W4(1.0)), c2: P(3.46, 2.03, W4(1.0)), p: P(3.48, 2.10, W4(0.99)) },
    ],
    pipCrease: [
      { op: 'M', p: P(2.96, 2.66, W4(0.76)) },
      { op: 'C', c1: P(3.10, 2.62, W4(0.78)), c2: P(3.26, 2.66, W4(0.78)), p: P(3.38, 2.76, W4(0.76)) },
    ],
    cylL: P(2.60, 2.86, W4(0.68)),
    cylR: P(3.58, 3.04, W4(0.72)),
    archStart: P(3.12, 2.68, W4(0.78)),
    archEnd: P(3.54, 1.96, W4(1.0)),
    pipCenter: P(3.14, 2.72, W4(0.76)),
    pipAngleOffset: -18,
  },
];

// Canonical rest tip positions in pitch space (matching createHandPoses rest pose).
const REST_TIPS: readonly Point[] = [
  { x: 0.02, y: -0.05 },
  { x: 1.02, y: -0.18 },
  { x: 2.02, y: -0.18 },
  { x: 3.04, y: -0.02 },
  { x: 3.54, y: 1.98 },
];

// Soft dorsal palm highlight & web valley contours in canonical pitch units.
const PALM_HIGHLIGHT_RIG: readonly RigCmd[] = [
  { op: 'M', p: P(-0.88, 2.82, W_PALM) },
  { op: 'C', c1: P(-0.18, 2.46, W_PALM), c2: P(1.24, 2.52, W_PALM), p: P(1.94, 3.16, W_PALM) },
  { op: 'C', c1: P(2.26, 3.74, W_PALM), c2: P(1.86, 4.62, W_PALM), p: P(0.92, 4.86, W_PALM) },
  { op: 'C', c1: P(-0.12, 5.00, W_PALM), c2: P(-1.02, 4.44, W_PALM), p: P(-1.12, 3.68, W_PALM) },
  { op: 'C', c1: P(-1.16, 3.30, W_PALM), c2: P(-1.08, 2.98, W_PALM), p: P(-0.88, 2.82, W_PALM) },
];

const WEB_VALLEY_RIGS: readonly (readonly RigCmd[])[] = [
  // Middle-Index deep shadow cleft
  [
    { op: 'M', p: P(1.58, 1.72, W2(0.74)) },
    { op: 'C', c1: P(1.44, 2.12, W2(0.54)), c2: P(1.24, 2.62, W23(0.32, 0.16)), p: P(1.37, 2.60, W23(0.24, 0.24)) },
    { op: 'C', c1: P(1.48, 2.52, W23(0.22, 0.30)), c2: P(1.86, 1.66, W3(0.56)), p: P(2.04, 1.32, W3(0.70)) },
    { op: 'C', c1: P(1.72, 2.40, W23(0.16, 0.16)), c2: P(1.38, 2.96, W23(0.12, 0.12)), p: P(1.16, 2.96, W23(0.10, 0.10)) },
    { op: 'C', c1: P(1.16, 2.56, W2(0.28)), c2: P(1.34, 2.10, W2(0.50)), p: P(1.58, 1.72, W2(0.74)) },
  ],
  // Index-Thumb deep shadow cleft
  [
    { op: 'M', p: P(2.48, 2.96, W3(0.68)) },
    { op: 'C', c1: P(2.38, 3.34, W3(0.46)), c2: P(2.29, 3.92, W3(0.22)), p: P(2.30, 4.01, W34(0.16, 0.06)) },
    { op: 'C', c1: P(2.31, 4.08, W34(0.12, 0.08)), c2: P(2.55, 3.62, W34(0.10, 0.14)), p: P(2.59, 3.46, W34(0.10, 0.20)) },
    { op: 'C', c1: P(2.56, 3.84, W34(0.08, 0.10)), c2: P(2.34, 4.24, W_PALM), p: P(2.14, 4.20, W_PALM) },
    { op: 'C', c1: P(2.14, 3.80, W3(0.20)), c2: P(2.30, 3.34, W3(0.42)), p: P(2.48, 2.96, W3(0.68)) },
  ],
];

const MCP_DOME_RIGS: readonly { p: RigPoint; rx: number; ry: number; angle: number }[] = [
  { p: P(-0.98, 2.28, W0(0.12)), rx: 0.22, ry: 0.16, angle: -18 },
  { p: P(-0.22, 2.40, W1(0.12)), rx: 0.24, ry: 0.17, angle: -14 },
  { p: P(0.64, 2.44, W2(0.12)), rx: 0.25, ry: 0.18, angle: -12 },
  { p: P(1.74, 2.66, W3(0.14)), rx: 0.24, ry: 0.17, angle: -14 },
];

export function renderHand(pose: HandPose) {
  const sign = pose.side === 'left' ? 1 : -1;
  const palm = pose.destinations[10];
  const pitch = pose.pitch;

  // Map a canonical pitch-space point into world coordinates rigidly attached to palm.
  const toWorld = (x: number, y: number): Point => ({
    x: palm.x + x * sign * pitch,
    y: palm.y + y * pitch,
  });

  // Precompute articulated bone transforms for each of the 5 digits.
  // Each digit maps its canonical (restRoot -> restTip) frame to its live
  // (poseRoot -> poseTip) frame, preserving anatomical cross-section width (s_perp = 1)
  // while rotating and scaling length cleanly within human limits.
  const bones = anatomy.map((spec, i) => {
    const restRoot = { x: spec.x, y: spec.y };
    const restTip = REST_TIPS[i];
    const rdx = restTip.x - restRoot.x;
    const rdy = restTip.y - restRoot.y;
    const restLen = Math.max(0.001, Math.hypot(rdx, rdy));
    const rfX = rdx / restLen;
    const rfY = rdy / restLen;
    // Perpendicular unit vector in canonical left-hand space
    const raX = -rfY;
    const raY = rfX;

    const poseRoot = pose.destinations[5 + i];
    const poseTip = pose.destinations[i];
    const pdx = poseTip.x - poseRoot.x;
    const pdy = poseTip.y - poseRoot.y;
    const poseLen = Math.max(0.001, Math.hypot(pdx, pdy));
    const pfX = pdx / poseLen;
    const pfY = pdy / poseLen;
    // Mirror perpendicular axis smoothly for right hand (sign = -1)
    const paX = -pfY * sign;
    const paY = pfX * sign;

    const scaleAlong = poseLen / (restLen * pitch);
    const curl = clamp(1 - poseLen / (spec.length * pitch), 0.12, 0.56);
    const angleDeg = (Math.atan2(pdy, pdx) * 180) / Math.PI + 90;

    return {
      restRoot,
      rfX,
      rfY,
      raX,
      raY,
      poseRoot,
      pfX,
      pfY,
      paX,
      paY,
      scaleAlong,
      curl,
      angleDeg,
      radius: spec.radius * pitch,
    };
  });

  // Linear Blend Skinning in world coordinates: exact 1:1 identity at rest,
  // silky articulated movement for every finger reach.
  const skin = (rp: RigPoint): Point => {
    const base = toWorld(rp.x, rp.y);
    if (rp.w.length === 0) return base;

    let sumW = 0;
    let outX = 0;
    let outY = 0;
    for (const [digitIdx, weight] of rp.w) {
      if (weight <= 0) continue;
      const b = bones[digitIdx];
      const lx = rp.x - b.restRoot.x;
      const ly = rp.y - b.restRoot.y;
      const along = lx * b.rfX + ly * b.rfY;
      const across = lx * b.raX + ly * b.raY;
      const wx = b.poseRoot.x + b.pfX * (along * pitch * b.scaleAlong) + b.paX * (across * pitch);
      const wy = b.poseRoot.y + b.pfY * (along * pitch * b.scaleAlong) + b.paY * (across * pitch);
      outX += wx * weight;
      outY += wy * weight;
      sumW += weight;
    }
    const palmW = Math.max(0, 1 - sumW);
    if (palmW > 0) {
      outX += base.x * palmW;
      outY += base.y * palmW;
    }
    return { x: outX, y: outY };
  };

  const emitPath = (cmds: readonly RigCmd[], close = false): string => {
    const parts = cmds.map(cmd => {
      if (cmd.op === 'M') return `M ${xy(skin(cmd.p))}`;
      if (cmd.op === 'L') return `L ${xy(skin(cmd.p))}`;
      return `C ${xy(skin(cmd.c1))} ${xy(skin(cmd.c2))} ${xy(skin(cmd.p))}`;
    });
    if (close) parts.push('Z');
    return parts.join(' ');
  };

  const contour = emitPath(HAND_CONTOUR, false);
  const ulnarWrist = skin(HAND_CONTOUR[HAND_CONTOUR.length - 1].p);
  const radialWrist = skin(HAND_CONTOUR[0].p);
  const outline = `${contour} L ${xy(radialWrist)} Z`;

  const digits = DIGIT_RIGS.map((rig, i) => {
    const bone = bones[i];
    return {
      id: `${pose.side}-${anatomy[i].name}`,
      path: emitPath(rig.stroke, false),
      fillPath: emitPath(rig.fill, true),
      distalSlopePath: emitPath(rig.slope, true),
      ridgeHighlight: emitPath(rig.ridge, true),
      nail: emitPath(rig.nail, false),
      nailPlate: emitPath(rig.nailPlate, true),
      nailGlint: emitPath(rig.nailGlint, false),
      creases: emitPath(rig.pipCrease, false),
      cylL: skin(rig.cylL),
      cylR: skin(rig.cylR),
      archStart: skin(rig.archStart),
      archEnd: skin(rig.archEnd),
      pipCenter: skin(rig.pipCenter),
      angleDeg: bone.angleDeg + sign * rig.pipAngleOffset * 0.25,
      curl: bone.curl,
      active: pose.active === i,
      radius: bone.radius,
    };
  });

  // Separate crisp interior overlapping finger lines from soft PIP skin creases so nothing double-strokes.
  const overlapCreases = HAND_OVERLAP_CREASES.map(c => emitPath(c, false));
  const creases = digits.map(d => d.creases).join(' ');
  const palmHighlight = emitPath(PALM_HIGHLIGHT_RIG, true);
  const webValleys = WEB_VALLEY_RIGS.map(r => emitPath(r, true)).join(' ');
  const mcpDomes = MCP_DOME_RIGS.map(d => {
    const pos = skin(d.p);
    return {
      cx: pos.x,
      cy: pos.y,
      rx: d.rx * pitch,
      ry: d.ry * pitch,
      angle: sign * d.angle,
    };
  });

  const active = digits[pose.active];
  return {
    side: pose.side,
    outline,
    contour,
    digits,
    scale: pose.scale,
    nails: digits.map(d => d.nail).join(' '),
    nailPlates: digits.map(d => d.nailPlate).join(' '),
    nailGlints: digits.map(d => d.nailGlint).join(' '),
    creases,
    overlapCreases: overlapCreases.join(' '),
    shade: palmHighlight,
    palmHighlight,
    palmGradL: toWorld(-1.62, 3.65),
    palmGradR: toWorld(3.38, 3.65),
    webValleys,
    mcpDomes,
    highlight: active?.path ?? null,
    highlightFill: active?.fillPath ?? null,
    tip: active ? pose.destinations[pose.active] : null,
    finger: active ? (pose.active === 4 ? 'thumb' : active.id) : null,
    wristY: Math.max(ulnarWrist.y, radialWrist.y),
    topY: Math.min(...pose.destinations.slice(0, 5).map(p => p.y)) - pitch * 0.5,
  };
}

export function interpolateHandPoses(from: HandPose[], to: HandPose[], progress: number): HandPose[] {
  if (progress >= 1) return to;
  if (progress <= 0) return from;
  return to.map(pose => {
    const previous = from.find(hand => hand.side === pose.side);
    return { ...pose, destinations: pose.destinations.map((point, i) => mix(previous?.destinations[i] ?? point, point, progress)) };
  });
}

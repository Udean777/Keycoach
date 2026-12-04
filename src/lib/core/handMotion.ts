import type { HandPose, Point } from './handPoses';

export interface HandMotion {
  poses: HandPose[];
  velocities: Point[][];
  settled: boolean;
}

export function createHandMotion(poses: HandPose[]): HandMotion {
  return { poses, velocities: poses.map(pose => pose.destinations.map(() => ({ x: 0, y: 0 }))), settled: true };
}

// Inject velocity-only impulses (finger lift, previous release, palm glide) so positions stay continuous on interruption.
export function triggerFingerTransition(
  current: HandMotion,
  previousGoal: HandPose[],
  nextGoal: HandPose[],
): HandMotion {
  let changed = false;
  const velocities = current.velocities.map((handVel, h) => {
    const currentPose = current.poses[h];
    const nextPose = (currentPose && nextGoal.find(p => p.side === currentPose.side)) ?? nextGoal[h];
    const prevPose = previousGoal.find(p => p.side === nextPose?.side);
    if (!nextPose) return handVel;

    const sign = nextPose.side === 'left' ? 1 : -1;
    const nextActive = nextPose.active;
    const prevActive = prevPose?.active ?? -1;
    const scale = nextPose.scale || 1;
    const nextHandVel = handVel.map(v => ({ ...v }));

    const nextPalm = nextPose.destinations[10];
    const prevPalm = prevPose?.destinations[10] ?? nextPalm;
    const palmDx = nextPalm.x - prevPalm.x;
    const palmDy = nextPalm.y - prevPalm.y;
    const palmTravel = Math.hypot(palmDx, palmDy);
    if (palmTravel > 2) {
      const glideBoost = Math.min(95 * scale, palmTravel * 1.4);
      const gx = (palmDx / palmTravel) * glideBoost;
      const gy = (palmDy / palmTravel) * glideBoost;
      for (let i = 5; i < nextHandVel.length; i++) {
        nextHandVel[i].x += gx;
        nextHandVel[i].y += gy;
      }
      changed = true;
    }

    if (nextActive >= 0 && nextActive < 5) {
      const tip = nextPose.destinations[nextActive];
      const root = nextPose.destinations[5 + nextActive];
      const prevTip = prevPose?.destinations[nextActive] ?? tip;
      const travel = Math.hypot(tip.x - prevTip.x, tip.y - prevTip.y);
      const lift = (122 + Math.min(76, travel * 0.85)) * scale;

      const dx = tip.x - root.x;
      const dy = tip.y - root.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = dx / len;
      const ny = dy / len;

      const archOut = nextActive === 4 ? 0.14 : -0.15;
      nextHandVel[nextActive].x += (-nx * 0.22 + sign * archOut) * lift;
      nextHandVel[nextActive].y += (-0.82 - ny * 0.18) * lift;
      changed = true;
    }

    if (prevActive >= 0 && prevActive < 5 && prevActive !== nextActive) {
      nextHandVel[prevActive].y -= 46 * scale;
      changed = true;
    }

    return nextHandVel;
  });

  if (!changed) return current;
  return { poses: current.poses, velocities, settled: false };
}

// Exact underdamped spring ODE (frame-rate independent); tips lead slightly ahead of the shared palm frequency.
const ZETA = 0.85;
const OMEGA_TIP = 20.5;
const OMEGA_PALM = 16.5;

export function advanceHandMotion(current: HandMotion, target: HandPose[], seconds: number): HandMotion {
  const dt = Math.max(0, seconds);
  let settled = true;
  const velocities: Point[][] = [];
  const poses = target.map((pose, handIndex) => {
    const previous = current.poses.findIndex(hand => hand.side === pose.side);
    velocities[handIndex] = [];
    const destinations = pose.destinations.map((end, i) => {
      const start = current.poses[previous]?.destinations[i] ?? end;
      const velocity = current.velocities[previous]?.[i] ?? { x: 0, y: 0 };
      const omega = i < 5 ? OMEGA_TIP : OMEGA_PALM;
      const wd = omega * Math.sqrt(1 - ZETA * ZETA);
      const decay = Math.exp(-ZETA * omega * dt);
      const cos = Math.cos(wd * dt);
      const sin = Math.sin(wd * dt);
      const next = { x: 0, y: 0 }, nextVelocity = { x: 0, y: 0 };
      for (const axis of ['x', 'y'] as const) {
        const a = start[axis] - end[axis];
        const b = (velocity[axis] + ZETA * omega * a) / wd;
        next[axis] = end[axis] + decay * (a * cos + b * sin);
        nextVelocity[axis] = decay * ((-ZETA * omega * a + wd * b) * cos + (-ZETA * omega * b - wd * a) * sin);
        if (Math.abs(next[axis] - end[axis]) > 0.035 || Math.abs(nextVelocity[axis]) > 0.3) settled = false;
      }
      velocities[handIndex][i] = nextVelocity;
      return next;
    });
    return { ...pose, destinations };
  });
  return settled ? createHandMotion(target) : { poses, velocities, settled };
}

import { describe, expect, it } from 'vitest';
import { createHandPoses, interpolateHandPoses, renderHand, type KeyPosition } from './handPoses';
import { FINGERS, getFingerForKey, getHomeKeyForFinger, getRequiredShift, getPhysicalKeyForCharacter, type Finger } from './fingers';
import { createHandMotion, advanceHandMotion, triggerFingerTransition } from './handMotion';
import { LAYOUTS, type LayoutName } from './keyboardLayouts';
import { compileStages } from './curriculum';
import { generateWords } from './generate';

function keyboard(layout: LayoutName, scale = 1) {
  const positions = new Map<string, KeyPosition>();
  LAYOUTS[layout].rows.forEach((row, r) => row.forEach((key, c) => {
    positions.set(key, { x: (80 + c * 52 + r * 14) * scale, y: (24 + r * 56) * scale, width: 44 * scale, height: 48 * scale });
  }));
  const space = { x: 370 * scale, y: 248 * scale, width: 300 * scale, height: 48 * scale };
  positions.set(' ', space);
  const home: Partial<Record<Finger, KeyPosition>> = {};
  for (const finger of FINGERS) {
    if (finger !== 'thumb') home[finger] = positions.get(getHomeKeyForFinger(finger, layout)!);
  }
  return { positions, space, home };
}

describe('hand pose guidance', () => {
  it('uses the standard QWERTY finger columns and one thumb for space', () => {
    const columns: [string, Finger][] = [
      ['`1qaz', 'left-pinky'], ['2wsx', 'left-ring'], ['3edc', 'left-middle'], ['45rtfgvb', 'left-index'],
      ['67yuhjnm', 'right-index'], ['8ik,', 'right-middle'], ['9ol.', 'right-ring'], ['0-=p[]\\;\'/','right-pinky'], [' ', 'thumb'],
    ];
    for (const [keys, finger] of columns) for (const key of keys) expect(getFingerForKey(key, 'qwerty')).toBe(finger);
    const { home, space } = keyboard('qwerty');
    const hands = createHandPoses(home, space, space, 'thumb').map(renderHand);
    expect(hands.filter(hand => hand.finger)).toHaveLength(1);
    expect(hands.find(hand => hand.finger === 'thumb')?.side).toBe('right');
  });

  it('keeps ISO bottom row columns aligned after the extra key', () => {
    expect(getFingerForKey('z', 'qwerty-es')).toBe('left-pinky');
    expect(getFingerForKey('c', 'qwerty-es')).toBe('left-middle');
    expect(getFingerForKey('y', 'qwertz')).toBe('left-pinky');
    expect(getFingerForKey('-', 'qwertz')).toBe('right-pinky');
  });

  it('reaches every key in every layout at desktop and narrow keyboard sizes', () => {
    for (const layout of Object.keys(LAYOUTS) as LayoutName[]) {
      for (const scale of [1, 0.65]) {
        const { positions, space, home } = keyboard(layout, scale);
        for (const [key, target] of positions) {
          const finger = getFingerForKey(key, layout);
          expect(finger, `${layout}: ${key}`).not.toBeNull();
          const hands = createHandPoses(home, space, target, finger).map(renderHand);
          expect(hands).toHaveLength(2);
          const active = hands.filter(hand => hand.tip);
          expect(active).toHaveLength(1);
          expect(active[0].tip?.x).toBeCloseTo(target.x, 5);
          expect(active[0].tip?.y).toBeCloseTo(target.y, 5);
          for (const hand of hands) {
            expect(hand.outline).not.toMatch(/NaN|Infinity/);
            expect(hand.creases).not.toMatch(/NaN|Infinity/);
            expect(hand.nails).not.toMatch(/NaN|Infinity/);
            expect(hand.shade).not.toMatch(/NaN|Infinity/);
            expect(hand.outline.endsWith('Z')).toBe(true);
          }
        }
      }
    }
  });

  it('returns the whole hand to its resting pose, including after an interrupted transition', () => {
    const { positions, space, home } = keyboard('qwerty');
    const rest = createHandPoses(home, space, null, null);
    const reach = createHandPoses(home, space, positions.get('t')!, 'left-index');
    const halfway = interpolateHandPoses(rest, reach, 0.5);
    const returning = interpolateHandPoses(halfway, rest, 1);
    expect(returning).toEqual(rest);
    expect(rest.map(renderHand).every(hand => hand.highlight === null && hand.tip === null)).toBe(true);
    const displacement = (i: number) => Math.hypot(reach[0].destinations[i].x - rest[0].destinations[i].x, reach[0].destinations[i].y - rest[0].destinations[i].y);
    expect(displacement(0)).toBeGreaterThan(0);
    expect(displacement(0)).toBeLessThan(displacement(3));
    expect(reach[0].destinations[3]).not.toEqual(rest[0].destinations[3]);
  });

  it('guides symbols with the opposite Shift and advances the palm to the number row', () => {
    const { positions, space, home } = keyboard('qwerty');
    const rest = createHandPoses(home, space, null, null);
    for (const [symbol, physical] of [['!', '1'], ['@', '2'], ['#', '3'], ['*', '8']]) {
      expect(getPhysicalKeyForCharacter(symbol, 'qwerty')).toBe(physical);
      const side = getRequiredShift(symbol, 'qwerty')!;
      expect(side).toBe(symbol === '*' ? 'left' : 'right');
      const shiftPosition = { x: side === 'left' ? 60 : 750, y: 192, width: 80, height: 48 };
      const poses = createHandPoses(home, space, positions.get(physical)!, getFingerForKey(symbol, 'qwerty'), { finger: `${side}-pinky`, position: shiftPosition });
      const hands = poses.map(renderHand);
      expect(hands.filter(hand => hand.tip)).toHaveLength(2);
      expect(hands.find(hand => hand.side === side)?.tip).toEqual({ x: shiftPosition.x, y: shiftPosition.y });
      const reaching = side === 'right' ? 0 : 1;
      expect(poses[reaching].reach).toBe('number');
      expect(poses[reaching].destinations[10].y).toBeLessThan(rest[reaching].destinations[10].y);
    }
    expect(getRequiredShift('A', 'qwerty')).toBe('right');
    expect(getRequiredShift('J', 'qwerty')).toBe('left');
    expect(getRequiredShift('a', 'qwerty')).toBeNull();
    expect(getPhysicalKeyForCharacter('?', 'qwerty-es')).toBe("'");
    expect(getPhysicalKeyForCharacter('¿', 'qwerty-es')).toBe('¡');
  });

  it('keeps spring motion continuous on interruption and settles exactly on the new key', () => {
    const { positions, space, home } = keyboard('qwerty');
    const rest = createHandPoses(home, space, null, null);
    const first = createHandPoses(home, space, positions.get('3')!, 'left-middle');
    const second = createHandPoses(home, space, positions.get('c')!, 'left-middle');
    let motion = advanceHandMotion(createHandMotion(rest), first, 0.05);
    const interrupted = advanceHandMotion(motion, second, 0);
    interrupted.poses.forEach((pose, h) => pose.destinations.forEach((point, i) => {
      expect(point.x).toBeCloseTo(motion.poses[h].destinations[i].x, 10);
      expect(point.y).toBeCloseTo(motion.poses[h].destinations[i].y, 10);
      expect(interrupted.velocities[h][i].x).toBeCloseTo(motion.velocities[h][i].x, 10);
      expect(interrupted.velocities[h][i].y).toBeCloseTo(motion.velocities[h][i].y, 10);
    }));
    motion = interrupted;
    for (let i = 0; i < 120; i++) motion = advanceHandMotion(motion, second, 1 / 120);
    expect(motion.settled).toBe(true);
    expect(motion.poses).toEqual(second);
  });

  it('uses the same spring trajectory at different refresh rates', () => {
    const { positions, space, home } = keyboard('qwerty');
    const rest = createHandPoses(home, space, null, null);
    const target = createHandPoses(home, space, positions.get('1')!, 'left-pinky');
    const sample = (fps: number) => {
      let motion = createHandMotion(rest);
      for (let i = 0; i < fps / 10; i++) motion = advanceHandMotion(motion, target, 1 / fps);
      return motion;
    };
    const a = sample(60), b = sample(120);
    a.poses.forEach((pose, h) => pose.destinations.forEach((point, i) => {
      expect(point.x).toBeCloseTo(b.poses[h].destinations[i].x, 8);
      expect(point.y).toBeCloseTo(b.poses[h].destinations[i].y, 8);
    }));
  });

  it('animates finger transitions with a lift arc and settles cleanly on the target key', () => {
    const { positions, space, home } = keyboard('qwerty');
    const onF = createHandPoses(home, space, positions.get('f')!, 'left-index');
    const onD = createHandPoses(home, space, positions.get('d')!, 'left-middle');
    let motion = triggerFingerTransition(createHandMotion(onF), onF, onD);
    expect(motion.settled).toBe(false);
    // Mid-transition: active middle fingertip visibly lifts before landing on D.
    const mid = advanceHandMotion(motion, onD, 0.05);
    expect(mid.poses[0].destinations[2].y).toBeLessThan(onD[0].destinations[2].y - 1);
    for (let i = 0; i < 120; i++) motion = advanceHandMotion(motion, onD, 1 / 120);
    expect(motion.settled).toBe(true);
    expect(motion.poses).toEqual(onD);
  });

  it('keeps finger lengths within natural anatomical extension and flexion across all rows', () => {
    const { positions, space, home } = keyboard('qwerty');
    const restPoses = createHandPoses(home, space, null, null);
    const spanOf = (pose: (typeof restPoses)[number], i: number) =>
      Math.hypot(pose.destinations[i].x - pose.destinations[5 + i].x, pose.destinations[i].y - pose.destinations[5 + i].y);
    const restSpans = restPoses.map(pose => [0, 1, 2, 3, 4].map(i => spanOf(pose, i)));

    for (const [key, target] of positions) {
      const poses = createHandPoses(home, space, target, getFingerForKey(key, 'qwerty'));
      poses.forEach((pose, h) => {
        for (let i = 0; i < 5; i++) {
          const ratio = spanOf(pose, i) / restSpans[h][i];
          expect(ratio, `${key} hand=${pose.side} digit=${i}`).toBeGreaterThanOrEqual(0.82);
          expect(ratio, `${key} hand=${pose.side} digit=${i}`).toBeLessThanOrEqual(1.16);
        }
      });
    }
  });

  it('trains left-reach and right-reach drills with 10-finger best practices across all 4 fingers of the hand', () => {
    const stages = compileStages();
    const checks: [string, string[], Finger[]][] = [
      ['left-reach', ['t', 'g', 'b'], ['left-pinky', 'left-ring', 'left-middle', 'left-index']],
      ['right-reach', ['y', 'h', 'n'], ['right-index', 'right-middle', 'right-ring', 'right-pinky']],
    ];
    for (const [id, focusExpected, allHandFingers] of checks) {
      const lesson = stages.find(s => s.id === id)!;
      expect(lesson.focus).toEqual(focusExpected);
      expect(new Set(lesson.keys).size).toBe(lesson.keys.length);
      const words = generateWords({ lesson, lang: 'en' });
      expect(words.length).toBe(lesson.count);
      const lessonFingers = new Set<Finger>();
      for (const word of words) {
        expect([...word].some(ch => focusExpected.includes(ch)), `${id}: ${word}`).toBe(true);
        const used = new Set([...word].map(k => getFingerForKey(k, 'qwerty')!));
        expect(used.size, `${id}: ${word}`).toBeGreaterThanOrEqual(2);
        for (const f of used) lessonFingers.add(f);
      }
      // Every finger on the hand (pinky, ring, middle, index) is actively utilized.
      expect(lessonFingers).toEqual(new Set(allHandFingers));
    }
  });
});

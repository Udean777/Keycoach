import { describe, expect, it } from 'vitest';
import { compileStages } from '$lib/core/curriculum';
import { generateWords } from '$lib/core/generate';

describe('generateWords', () => {
  const stages = compileStages();

  it('maps Russian drills to JCUKEN Cyrillic characters instead of Latin', () => {
    const leftHome = stages[0];
    const drills = generateWords({ lesson: leftHome, lang: 'ru' });
    expect(drills).toHaveLength(leftHome.count);
    for (const d of drills) {
      expect(d).toMatch(/^[фыва]+$/);
    }
  });

  it('pads review drills to requested count even with only 2 due keys on 2 fingers', () => {
    const drills = generateWords({
      lesson: { id: 'review', focus: ['a', 's'], keys: ['a', 's'], mode: 'drill', count: 20 },
      lang: 'en',
    });
    expect(drills).toHaveLength(20);
  });
});

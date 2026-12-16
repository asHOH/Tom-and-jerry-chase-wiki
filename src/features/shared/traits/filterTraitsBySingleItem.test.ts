import traits from '@/data/traits';
import type { FactionId, SingleItem, Trait } from '@/data/types';

import { filterTraitsBySingleItem } from './filterTraitsBySingleItem';
import { OneTraitText } from './OneTraitText';

const mouseSource: SingleItem = { name: '威严光盾', type: 'skill' };
const catSource: SingleItem = { name: '皇家火炮', type: 'skill' };
const neutralSource: SingleItem = { name: '护盾饮料', type: 'item' };
const shield: SingleItem = { name: '护盾', type: 'buff' };

const shieldTrait = (excludeFactionId?: FactionId): Trait => ({
  description: '护盾特性',
  group: [shield, { name: '牛仔吉他', type: 'skill' }],
  ...(excludeFactionId ? { excludeFactionId } : {}),
});

describe('filterTraitsBySingleItem buff faction exclusion', () => {
  it('excludes 威严光盾 from the existing 牛仔吉他-护盾 trait', () => {
    const trait = traits['牛仔吉他-护盾']!;
    expect(filterTraitsBySingleItem(mouseSource, 'default', true, { trait })).toEqual([]);
    expect(filterTraitsBySingleItem(catSource, 'default', true, { trait })).toEqual([trait]);
  });

  it.each<[SingleItem, FactionId | undefined, boolean]>([
    [mouseSource, 'mouse', false],
    [mouseSource, 'cat', true],
    [mouseSource, undefined, true],
    [catSource, 'cat', false],
    [catSource, 'mouse', true],
    [neutralSource, 'mouse', true],
    [neutralSource, 'cat', true],
    [shield, 'mouse', true],
    [shield, 'cat', true],
  ])('matches %j excluding %s: %s', (source, excluded, matches) => {
    const trait = shieldTrait(excluded);
    expect(filterTraitsBySingleItem(source, 'default', true, { trait })).toEqual(
      matches ? [trait] : []
    );
  });

  it.each(['group', 'spacialCase'] as const)(
    'preserves an explicitly listed source in %s unless hard mode is requested',
    (location) => {
      const trait = shieldTrait('mouse');
      if (location === 'group') trait.group.push(mouseSource);
      else trait.spacialCase = [{ description: '明确列出的特例', group: [mouseSource] }];

      expect(filterTraitsBySingleItem(mouseSource, 'default', true, { trait })).toEqual([trait]);
      expect(filterTraitsBySingleItem(mouseSource, 'hard', true, { trait })).toEqual([]);
    }
  );

  it('applies exclusion to buff matches in special cases', () => {
    const trait: Trait = {
      description: '主特性',
      group: [],
      excludeFactionId: 'mouse',
      spacialCase: [{ description: '护盾特例', group: [[shield]] }],
    };
    expect(filterTraitsBySingleItem(mouseSource, 'default', true, { trait })).toEqual([]);
    expect(filterTraitsBySingleItem(catSource, 'default', true, { trait })).toEqual([trait]);
  });

  it('still supports disabling buff lookup', () => {
    const trait = shieldTrait();
    expect(filterTraitsBySingleItem(mouseSource, 'default', false, { trait })).toEqual([]);
  });
});

describe('OneTraitText buff faction exclusion', () => {
  it('emphasizes names without losing link category hints', () => {
    const text = String(OneTraitText(shieldTrait()));
    expect(text).toContain('**{护盾(状态)}**');
    expect(text).toContain('**{牛仔吉他(技能)}**');
  });

  it('does not select a buff special case through an excluded source', () => {
    const trait = shieldTrait('mouse');
    trait.spacialCase = [{ description: '护盾特例', group: [shield] }];

    expect(OneTraitText(trait, mouseSource)).toEqual(OneTraitText(trait, mouseSource, false));
    expect(OneTraitText(trait, catSource)).toContain('护盾：护盾特例');
    expect(OneTraitText(trait, neutralSource)).toContain('护盾：护盾特例');
  });

  it('preserves an explicitly listed special case for an excluded faction', () => {
    const trait = shieldTrait('mouse');
    trait.spacialCase = [{ description: '明确列出的特例', group: [mouseSource] }];
    expect(OneTraitText(trait, mouseSource)).toEqual(['威严光盾：明确列出的特例']);
  });
});

import { render, screen } from '@testing-library/react';

import SingleItemButton from './SingleItemButton';

jest.mock('@/components/Image', () => ({ __esModule: true, default: () => null }));

it.each([
  ['冰冻保鲜', undefined, 'mouse', 'violet'],
  ['应急治疗', 'mouse', 'mouse', 'violet'],
  ['应急治疗', 'cat', 'cat', 'pink'],
  ['应急治疗', undefined, undefined, 'deep-gray'],
] as const)('colors the source link for %s with faction %s', (name, factionId, target, palette) => {
  render(
    <ul>
      <SingleItemButton
        singleItem={{ name, type: 'specialSkill', ...(factionId && { factionId }) }}
      />
    </ul>
  );
  const label = target ? `${target === 'mouse' ? '鼠' : '猫'}‐${name}` : name;
  expect(screen.getByRole('link', { name: label })).toHaveAttribute(
    'href',
    target ? `/special-skills/${target}/${name}` : '/error'
  );
  expect(screen.getByRole('listitem').style.backgroundColor).toBe(
    `var(--game-${palette}-background)`
  );
});

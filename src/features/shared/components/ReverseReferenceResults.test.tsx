import type { AnchorHTMLAttributes } from 'react';
import { render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';

import { createReferenceHighlighter, ReverseResultButton } from './ReverseReferenceResults';

jest.mock('@/components/Image', () => ({ __esModule: true, default: () => null }));
jest.mock('@/components/Link', () => ({
  __esModule: true,
  default: ({ href, style, children }: AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a href={href} style={style}>
      {children}
    </a>
  ),
}));

it.each([
  ['cat', 'pink'],
  ['mouse', 'violet'],
] as const)('uses the published %s faction for a special-skill reference', (factionId, palette) => {
  render(
    <ReverseResultButton
      published
      result={{ name: '应急治疗', type: 'specialSkill', factionId, description: '' }}
      highlightKeywords={(text) => text}
      href={`/special-skills/${factionId}/应急治疗`}
      imageUrl='/test.png'
    />
  );
  expect(screen.getByRole('link').style.color).toBe(`var(--game-${palette}-text)`);
  expect(screen.getByRole('link').style.backgroundColor).toBe(`var(--game-${palette}-background)`);
});

it('highlights literal punctuation and gives an original name precedence over an alias', () => {
  const highlight = createReferenceHighlighter({
    originalKeywords: ['{加速(猫特技)}'],
    aliasKeywords: ['{加速(猫特技)}', '{提速}'],
    groupKeywords: [],
  });
  const html = renderToStaticMarkup(<p>{highlight('{加速(猫特技)}与{提速}')}</p>);
  expect(html).toContain('text-blue-800 dark:text-blue-200">{加速(猫特技)}</span>');
  expect(html).toContain('text-violet-900 dark:text-violet-200">{提速}</span>');
});

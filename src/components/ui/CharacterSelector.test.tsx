import React, { type JSX } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import { ArticleCharacterSelector, CharacterSlotsSelector } from './CharacterSelector';

jest.mock('motion/react', () => {
  const ReactModule = jest.requireActual<typeof import('react')>('react');
  const motionOnlyProps = new Set(['animate', 'exit', 'initial', 'transition']);

  const MockMotionDiv = ReactModule.forwardRef<
    HTMLDivElement,
    React.HTMLAttributes<HTMLDivElement>
  >(({ children, ...props }, ref) => {
    const htmlProps = Object.fromEntries(
      Object.entries(props).filter(([key]) => !motionOnlyProps.has(key))
    ) as React.HTMLAttributes<HTMLDivElement>;

    return ReactModule.createElement('div', { ...htmlProps, ref }, children);
  });
  MockMotionDiv.displayName = 'MockMotion(div)';

  return {
    AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
    m: { div: MockMotionDiv },
    useReducedMotion: () => false,
  } satisfies {
    AnimatePresence: (props: { children: React.ReactNode }) => JSX.Element;
    m: { div: typeof MockMotionDiv };
    useReducedMotion: () => boolean;
  };
});

describe('ArticleCharacterSelector', () => {
  it('offers characters from the published route projection', () => {
    const onSelect = jest.fn();

    render(
      <ArticleCharacterSelector
        characters={[{ id: '__published_article_character__', factionId: 'mouse' }]}
        selectedCharacterId={null}
        onSelect={onSelect}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: '选择角色' }));
    fireEvent.click(screen.getByRole('button', { name: /__published_article_character__/ }));

    expect(onSelect).toHaveBeenCalledWith('__published_article_character__');
  });
});

describe('CharacterSlotsSelector', () => {
  it('ignores Escape but closes from its backdrop', async () => {
    render(
      <CharacterSlotsSelector
        title='选择测试角色'
        characters={[{ id: '汤姆' }]}
        selectedIds={[null]}
        onSelectedIdsChange={jest.fn()}
        getCharacterImageUrl={() => '/images/test.png'}
      />
    );

    const emptySlot = screen.getByRole('button', { name: '选择第 1 个角色' });
    expect(emptySlot).toHaveAttribute('type', 'button');
    expect(emptySlot).toHaveAttribute('aria-haspopup', 'dialog');
    emptySlot.focus();
    fireEvent.click(emptySlot);
    expect(emptySlot).toHaveAttribute('aria-expanded', 'true');

    expect(screen.getByRole('dialog', { name: '选择测试角色' })).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.getByRole('dialog', { name: '选择测试角色' })).toBeInTheDocument();

    const backdrop = document.body.querySelector<HTMLElement>('.fixed.inset-0[aria-hidden="true"]');
    expect(backdrop).not.toBeNull();
    fireEvent.mouseDown(backdrop!);
    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: '选择测试角色' })).not.toBeInTheDocument();
    });
    expect(emptySlot).toHaveFocus();
    expect(emptySlot).toHaveAttribute('aria-expanded', 'false');
  });

  it('keeps selection and removal as separate buttons without nested controls', () => {
    const onSelectedIdsChange = jest.fn();
    render(
      <CharacterSlotsSelector
        title='选择测试角色'
        characters={[{ id: '汤姆' }, { id: '布奇' }]}
        selectedIds={['汤姆', null]}
        onSelectedIdsChange={onSelectedIdsChange}
        getCharacterImageUrl={() => '/images/test.png'}
      />
    );
    const slot = screen.getByRole('button', { name: '选择第 1 个角色，当前为汤姆' });
    expect(slot.querySelector('button')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: '移除已选择角色' }));
    expect(onSelectedIdsChange).toHaveBeenCalledWith([null, null]);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    fireEvent.click(slot);
    fireEvent.click(screen.getByRole('button', { name: /布奇/ }));
    expect(onSelectedIdsChange).toHaveBeenLastCalledWith(['布奇', null]);
  });
});

import { fireEvent, render, screen } from '@testing-library/react';

import KnowledgeCardPicker from './KnowledgeCardPicker';

jest.mock('@/hooks/useMediaQuery', () => ({ useMobile: () => false }));
jest.mock('@/features/knowledge-cards/data/mouseKnowledgeCards', () => ({
  mouseKnowledgeCards: { 测试卡: { id: '测试卡', rank: 'A', cost: 4 } },
}));

it('exposes card selection through a native toggle button and saves the selected cards', () => {
  const onSave = jest.fn();
  const onClose = jest.fn();
  render(
    <KnowledgeCardPicker
      isOpen
      factionId='mouse'
      initialSelectedCards={[]}
      onSave={onSave}
      onClose={onClose}
      validateGroupCost={false}
    />
  );
  const card = screen.getByRole('button', { name: '测试卡（4费）' });
  expect(card).toHaveAttribute('type', 'button');
  expect(card).toHaveAttribute('aria-pressed', 'false');
  fireEvent.click(card);
  expect(card).toHaveAttribute('aria-pressed', 'true');
  fireEvent.click(card);
  expect(card).toHaveAttribute('aria-pressed', 'false');
  fireEvent.click(card);
  fireEvent.click(screen.getByRole('button', { name: '保存' }));
  expect(onSave).toHaveBeenCalledWith(['A-测试卡']);
  expect(onClose).toHaveBeenCalledTimes(1);
});

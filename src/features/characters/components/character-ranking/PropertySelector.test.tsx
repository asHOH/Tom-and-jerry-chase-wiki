import { fireEvent, render, screen } from '@testing-library/react';

import PropertySelector from './PropertySelector';

const push = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
}));

beforeEach(() => push.mockClear());

it('explains the disabled faction choices when a property only applies to mice', () => {
  render(<PropertySelector currentProperty='cheesePushSpeed' onPropertyChange={jest.fn()} />);
  expect(screen.getByRole('button', { name: '仅鼠阵营' })).toBeDisabled();
  expect(screen.getByRole('button', { name: '仅猫阵营' })).toBeDisabled();
  expect(screen.getByText(/推速仅限鼠阵营，选通用属性可切换阵营/)).toBeInTheDocument();
});

it('uses the supplied faction even when the selected property belongs to the other faction', () => {
  render(
    <PropertySelector
      currentProperty='clawKnifeCdHit'
      factionId='mouse'
      onPropertyChange={jest.fn()}
    />
  );
  expect(screen.queryByRole('button', { name: '爪刀范围' })).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: '仅猫阵营' })).toBeEnabled();
  fireEvent.click(screen.getByRole('button', { name: '推速' }));
  expect(push).toHaveBeenCalledWith(
    '/ranks/cheesePushSpeed?faction=mouse&layout=custom&column=rank&column=character&column=rankingValue',
    { scroll: false }
  );
});

it('carries the view and custom columns to another ranking and faction', () => {
  const onPropertyChange = jest.fn();
  render(
    <PropertySelector
      currentProperty='maxHp'
      view='table'
      tableColumns={['sex', 'character', 'clawKnifeCdHit']}
      onPropertyChange={onPropertyChange}
    />
  );
  fireEvent.click(screen.getByRole('button', { name: '跳跃速度' }));
  expect(onPropertyChange).toHaveBeenCalledWith('jumpSpeed');
  expect(push).toHaveBeenCalledWith(
    '/ranks/jumpSpeed?view=table&layout=custom&column=sex&column=character&column=clawKnifeCdHit',
    { scroll: false }
  );
  fireEvent.click(screen.getByRole('button', { name: '仅鼠阵营' }));
  expect(push).toHaveBeenLastCalledWith(
    '/ranks/maxHp?faction=mouse&view=table&layout=custom&column=sex&column=character&column=clawKnifeCdHit'
  );
});

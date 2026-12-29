import { fireEvent, render, screen } from '@testing-library/react';

import FilterRow from './FilterRow';

it('marks only multi-select rows visually and in the group name', () => {
  const props = {
    label: '等级筛选:',
    options: ['A', 'B'],
    isActive: () => false,
    onToggle: jest.fn(),
  };
  const { rerender } = render(<FilterRow {...props} multiple />);
  expect(screen.getByText('多选')).toBeVisible();
  expect(screen.getByRole('group', { name: /等级筛选.*多选/ })).toBeInTheDocument();
  rerender(<FilterRow {...props} />);
  expect(screen.queryByText('多选')).not.toBeInTheDocument();
  expect(screen.getByRole('group', { name: '等级筛选:' })).toBeInTheDocument();
});

const catColors = {
  color: 'var(--game-factions-cat-text)',
  backgroundColor: 'var(--game-factions-cat-background)',
};

it('uses option colors for selection and only the text color for inactive hover', () => {
  const onToggle = jest.fn();
  const props = {
    label: '阵营',
    options: ['cat'],
    getOptionLabel: () => '猫阵营',
    getOptionColors: () => catColors,
    onToggle,
  };
  const { rerender } = render(<FilterRow {...props} isActive={() => false} />);
  const button = screen.getByRole('button', { name: '猫阵营' });

  expect(button).toHaveAttribute('aria-pressed', 'false');
  expect(button.style.color).toBe('');
  expect(button.style.backgroundColor).toBe('');
  expect(button.style.getPropertyValue('--filter-button-hover-color')).toBe(catColors.color);

  fireEvent.click(button);
  expect(onToggle).toHaveBeenCalledWith('cat');
  rerender(<FilterRow {...props} isActive={() => true} />);
  expect(button).toHaveAttribute('aria-pressed', 'true');
  expect(button).toHaveStyle(catColors);
  expect(button).toHaveClass('after:bg-current');

  rerender(<FilterRow {...props} isActive={() => false} />);
  expect(button.style.color).toBe('');
  expect(button.style.backgroundColor).toBe('');
  expect(button).not.toHaveClass('after:bg-current');
  expect(button.style.getPropertyValue('--filter-button-hover-color')).toBe(catColors.color);
});

it('keeps the active tone for an option without domain colors', () => {
  render(
    <FilterRow
      label='阵营'
      options={['cat', 'other']}
      isActive={() => true}
      onToggle={jest.fn()}
      getOptionColors={(option) => (option === 'cat' ? catColors : undefined)}
      activeTone={(option) => (option === 'other' ? 'strongNeutral' : 'default')}
    />
  );

  expect(screen.getByRole('button', { name: 'cat' })).toHaveStyle(catColors);
  const other = screen.getByRole('button', { name: 'other' });
  expect(other).toHaveAttribute('aria-pressed', 'true');
  expect(other).toHaveClass('bg-control-active');
  expect(other.style.backgroundColor).toBe('');
  expect(other.style.getPropertyValue('--filter-button-hover-color')).toBe('');
});

it('preserves gradient backgrounds and borders for selected options', () => {
  const colors = {
    color: 'red',
    background: 'linear-gradient(135deg, red, blue)',
    borderColor: 'red',
  };
  render(
    <FilterRow
      label='定位'
      options={['进攻']}
      isActive={() => true}
      onToggle={jest.fn()}
      getOptionColors={() => colors}
    />
  );

  const button = screen.getByRole('button', { name: '进攻' });
  expect(button.style.background).toBe(colors.background);
  expect(button.style.borderColor).toBe(colors.borderColor);
});

it('keeps colored options disabled when an interlock prevents selection', () => {
  const onToggle = jest.fn();
  render(
    <FilterRow
      label='阵营'
      options={['cat']}
      isActive={() => false}
      onToggle={onToggle}
      getOptionColors={() => catColors}
      getButtonDisabled={() => true}
    />
  );

  const button = screen.getByRole('button', { name: 'cat' });
  expect(button).toBeDisabled();
  expect(button).toHaveClass('disabled:cursor-not-allowed', 'disabled:opacity-50');
  expect(button.style.getPropertyValue('--filter-button-hover-color')).toBe('');
  fireEvent.click(button);
  expect(onToggle).not.toHaveBeenCalled();
});

it('marks a plain selection with the primary action colors and a non-color cue', () => {
  render(
    <FilterRow label='排序' options={['最近发布']} isActive={() => true} onToggle={jest.fn()} />
  );
  expect(screen.getByRole('button', { pressed: true })).toHaveClass(
    'bg-action-primary',
    'text-action-primary-foreground',
    'after:bg-current'
  );
});

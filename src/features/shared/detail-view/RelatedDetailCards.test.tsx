import type { ComponentProps } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';

import { getSingleItemOwnedBuffs } from '@/lib/singleItemOwnbuffs';
import singleItemRreverse from '@/lib/singleItemReverse';
import { getSingleItemPrototype } from '@/lib/singleItemTools';
import type { SingleItem } from '@/data/types';
import type CollapseCard from '@/components/ui/CollapseCard';

import { filterTraitsBySingleItem } from '../traits/filterTraitsBySingleItem';
import DetailOwnbuffsCard from './DetailOwnbuffsCard';
import DetailReverseCard from './DetailReverseCard';
import DetailTraitsCard from './DetailTraitsCard';
import { getOwnEntities } from './getOwnEntities';

jest.mock('@/lib/singleItemOwnbuffs', () => ({ getSingleItemOwnedBuffs: jest.fn() }));
jest.mock('@/lib/singleItemReverse', () => ({ __esModule: true, default: jest.fn() }));
jest.mock('@/lib/singleItemTools', () => ({ getSingleItemPrototype: jest.fn() }));
jest.mock('@/context/TraitsContext', () => ({ useTraitsData: () => ({}) }));
jest.mock('../traits/filterTraitsBySingleItem', () => ({ filterTraitsBySingleItem: jest.fn() }));
jest.mock('./getOwnEntities', () => ({ getOwnEntities: jest.fn() }));
jest.mock('@/components/ui/CollapseCard', () => ({
  __esModule: true,
  default: ({
    title,
    children,
    openOnHashTargets,
    lazyMount,
  }: ComponentProps<typeof CollapseCard>) => (
    <section aria-label={title} data-hash-targets={openOnHashTargets} data-lazy={lazyMount}>
      {children}
    </section>
  ),
}));
function mockItem({ singleItem }: { singleItem: SingleItem }) {
  return <p>{`${singleItem.type}:${singleItem.name}`}</p>;
}
jest.mock('../components/SingleItemTraitsText', () => mockItem);
jest.mock('../components/SingleItemReverseCard', () => mockItem);
jest.mock('../components/SingleItemOwnbuffsCard', () => mockItem);

const root = { name: '当前物件', type: 'item' } as const;

function mockCounts(countFor: (item: SingleItem) => number) {
  const entries = (item: SingleItem) =>
    Array.from({ length: countFor(item) }, (_, index) => ({
      ...item,
      group: [],
      id: String(index + 1),
      description: '',
    }));
  jest.mocked(singleItemRreverse).mockImplementation(entries);
  jest.mocked(filterTraitsBySingleItem).mockImplementation(entries);
  jest.mocked(getSingleItemOwnedBuffs).mockImplementation(entries);
}

describe.each([
  ['traits', DetailTraitsCard, ['衍生物甲(0)', '衍生物乙(0)']],
  ['buffs', DetailOwnbuffsCard, ['衍生物甲(0)', '衍生物乙(0)']],
  ['references', DetailReverseCard, []],
] as const)('related %s', (_name, Card, emptyEntityNames) => {
  beforeEach(() => {
    jest.mocked(getOwnEntities).mockReturnValue([
      { name: '衍生物甲', type: 'entity' },
      { name: '衍生物乙', type: 'entity' },
    ]);
    jest.mocked(getSingleItemPrototype).mockReturnValue([
      { name: '原型甲', type: 'item' },
      { name: '当前物件', type: 'fixture' },
    ]);
    const counts: Record<string, number> = {
      'item:当前物件': 1,
      'entity:衍生物甲': 2,
      'entity:衍生物乙': 3,
      'item:原型甲': 4,
      'fixture:当前物件': 5,
    };
    mockCounts((item) => counts[`${item.type}:${item.name}`] ?? 0);
  });

  it('uses each prototype count and opens only its own accordion panel', () => {
    render(<Card singleItem={root} />);

    expect(screen.getByRole('region')).toHaveAccessibleName(/\(15\)$/);
    expect(screen.getByRole('region')).toHaveAttribute('data-lazy', 'true');
    expect(screen.getAllByRole('button')).toEqual(
      ['当前物件(1)', '衍生物甲(2)', '衍生物乙(3)', '原型甲(4)', '当前物件-原型(5)'].map((name) =>
        screen.getByRole('button', { name })
      )
    );

    fireEvent.click(screen.getByRole('button', { name: '原型甲(4)' }));
    expect(screen.getByText('item:原型甲')).toBeInTheDocument();
    expect(screen.queryByText('entity:衍生物甲')).not.toBeInTheDocument();
    expect(screen.queryByText('entity:衍生物乙')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '当前物件-原型(5)' }));
    expect(screen.getByText('fixture:当前物件')).toBeInTheDocument();
    expect(screen.queryByText('item:原型甲')).not.toBeInTheDocument();
    expect(screen.queryByText('entity:衍生物乙')).not.toBeInTheDocument();
  });

  it('keeps prototypes visible and applies the empty entity policy', () => {
    mockCounts((item) => (item.type === 'entity' ? 0 : 1));
    render(<Card singleItem={root} />);

    expect(screen.queryAllByRole('button', { name: /^衍生物/ })).toEqual(
      emptyEntityNames.map((name) => screen.getByRole('button', { name }))
    );
    expect(screen.getByRole('button', { name: '原型甲(1)' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '当前物件-原型(1)' })).toBeInTheDocument();
  });

  it('omits the card when all groups are empty', () => {
    mockCounts(() => 0);
    render(<Card singleItem={root} />);
    expect(screen.queryByRole('region')).not.toBeInTheDocument();
  });
});

it('keeps the selected reference when an earlier entity becomes empty', () => {
  jest.mocked(getOwnEntities).mockReturnValue([{ name: '衍生物甲', type: 'entity' }]);
  jest.mocked(getSingleItemPrototype).mockReturnValue([{ name: '原型甲', type: 'item' }]);
  mockCounts(() => 1);
  const { rerender } = render(<DetailReverseCard singleItem={root} />);
  fireEvent.click(screen.getByRole('button', { name: '原型甲(1)' }));
  mockCounts((item) => (item.type === 'entity' ? 0 : 1));
  rerender(<DetailReverseCard singleItem={root} />);
  expect(screen.queryByRole('button', { name: /^衍生物/ })).not.toBeInTheDocument();
  expect(screen.getByText('item:原型甲')).toBeInTheDocument();
});

it('counts every buff but lists each hash target once in group order', () => {
  const skill = { name: root.name, type: 'specialSkill', factionId: 'mouse' } as const;
  const entity = { name: root.name, type: 'entity' } as const;
  jest.mocked(getOwnEntities).mockReturnValue([entity]);
  jest.mocked(getSingleItemPrototype).mockReturnValue([skill]);
  jest.mocked(getSingleItemOwnedBuffs).mockImplementation((item) =>
    (item.type === 'item' ? ['7'] : item.type === 'entity' ? ['1', '7'] : ['3']).map((id) => ({
      id,
      description: '',
    }))
  );
  render(<DetailOwnbuffsCard singleItem={root} />);
  const card = screen.getByRole('region', { name: '当前物件及其衍生物和原型的相关状态(4)' });
  expect(card).toHaveAttribute('data-hash-targets', 'buff-7 buff-1 buff-3');
  expect(screen.getByRole('button', { name: '当前物件-衍生物(2)' })).toBeInTheDocument();
  expect(getSingleItemOwnedBuffs).toHaveBeenCalledWith(skill);
});

import { createElement, type AnchorHTMLAttributes, type ReactNode } from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';

import { getCardRankColors } from '@/lib/design';
import { characters } from '@/data/static';
import { actorProfilesByName } from '@/features/actor-profiles/data';
import { rankCharactersByProperty } from '@/features/characters/utils/ranking';
import { createActorProfileFixture } from '@/testUtils/actorProfiles';
import { clearTestEditSession, installTestEditSession } from '@/testUtils/editRuntime';

import CharacterRankingGrid from './CharacterRankingGrid';

let faction: string | null = null;
let query = '';
const mockPush = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
  useSearchParams: () => {
    const params = new URLSearchParams(query);
    if (faction) params.set('faction', faction);
    return params;
  },
}));
let mockEditing = false;
const mockRegisterPublishedRevision = jest.fn(() => () => undefined);
jest.mock('@/context/EditModeContext', () => ({
  useEditMode: () => ({
    isEditModeRequested: mockEditing,
    runtimeStatus: 'ready',
    registerPublishedRevision: mockRegisterPublishedRevision,
  }),
}));
jest.mock('@/components/Link', () => ({
  __esModule: true,
  default: ({
    preserveEditParam: _preserve,
    ...props
  }: AnchorHTMLAttributes<HTMLAnchorElement> & { preserveEditParam?: boolean }) =>
    createElement('a', props),
}));
jest.mock('@/components/ui/CatalogGrid', () => ({
  CatalogGrid: ({ items }: { items: ReactNode[] }) => <div>{items}</div>,
  CatalogGridItem: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));
jest.mock('@/components/Image', () => () => null);

const cat = characters['汤姆']!;
const mouse = characters['杰瑞']!;
const model = {
  entityType: 'characters',
  revision: 'v1:test',
  data: { [cat.id]: cat, [mouse.id]: mouse },
} as const;

function renderRanking(property: 'deformCooldown' | 'maxHp', values: Record<string, number>) {
  const data = Object.fromEntries(Object.keys(values).map((id) => [id, { ...mouse, id }]));
  jest
    .spyOn(actorProfilesByName, 'get')
    .mockImplementation((name) => createActorProfileFixture({ name, [property]: values[name]! }));
  render(<CharacterRankingGrid initialProperty={property} model={{ ...model, data }} />);
}

function summaryExtremes() {
  return screen
    .getAllByText(/^(最低|最高) /)
    .map((label) => [label.textContent, label.previousElementSibling?.textContent]);
}

beforeEach(() => {
  faction = null;
  query = '';
});

it('ranks the ready draft while editing and restores the latest published characters on exit', () => {
  query = 'view=table';
  const updated = { ...model, revision: 'v1:next', data: { [cat.id]: cat } } as const;
  const session = installTestEditSession({ characters: { [mouse.id]: mouse } });
  try {
    const { rerender } = render(<CharacterRankingGrid initialProperty='maxHp' model={model} />);
    expect(screen.getAllByRole('rowheader')).toHaveLength(2);
    expect(mockRegisterPublishedRevision).toHaveBeenCalledWith('characters', 'v1:test');

    mockEditing = true;
    rerender(<CharacterRankingGrid initialProperty='maxHp' model={updated} />);
    expect(screen.getByRole('rowheader')).toHaveTextContent(mouse.id);
    expect(mockRegisterPublishedRevision).toHaveBeenLastCalledWith('characters', 'v1:next');

    mockEditing = false;
    rerender(<CharacterRankingGrid initialProperty='maxHp' model={updated} />);
    expect(screen.getByRole('rowheader')).toHaveTextContent(cat.id);
  } finally {
    mockEditing = false;
    act(() => clearTestEditSession(session));
  }
});

it('labels the lowest cooldown first and rounds the average with its unit in the label', () => {
  renderRanking('deformCooldown', { 甲: 2.25, 乙: 1.2, 丙: 1.5 });
  expect(summaryExtremes()).toEqual([
    ['最低 (乙)', '1.2s'],
    ['最高 (甲)', '2.25s'],
  ]);
  expect(screen.getByText('平均 (s)').previousElementSibling).toHaveTextContent(/^1\.7$/);
});

it('keeps the highest value first when higher is better', () => {
  renderRanking('maxHp', { 甲: 100, 乙: 120 });
  expect(summaryExtremes()).toEqual([
    ['最高 (乙)', '120'],
    ['最低 (甲)', '100'],
  ]);
});

it('colors both tags by distinct place without renumbering tied ranks', () => {
  renderRanking('deformCooldown', { 甲: 1, 乙: 1, 丙: 2, 丁: 3, 戊: 4 });
  const groups = screen.getAllByRole('group', { name: '角色排名信息' });
  expect(groups.map((group) => group.textContent)).toEqual([
    '第1名1s',
    '第1名1s',
    '第3名2s',
    '第4名3s',
    '第5名4s',
  ]);
  groups.forEach((group, index) => {
    const colors = getCardRankColors(['S', 'S', 'A', 'B', 'C'][index]!, false);
    expect(group.children).toHaveLength(2);
    for (const tag of group.children) expect(tag).toHaveStyle(colors);
  });
});

it('switches views, customizes columns, and preserves the ranking and choices', () => {
  render(<CharacterRankingGrid initialProperty='maxHp' model={model} />);
  expect(screen.getAllByRole('group', { name: '角色排名信息' })).toHaveLength(2);
  fireEvent.click(screen.getByRole('button', { name: '表格视图' }));

  const table = screen.getByRole('table', { name: '角色属性排行榜' });
  expect(within(table).getByRole('columnheader', { name: 'Hp上限' })).toBeInTheDocument();
  expect(
    within(table)
      .getAllByRole('row')
      .slice(1)
      .map((row) => within(row).getByRole('rowheader').textContent)
  ).toEqual(rankCharactersByProperty([cat, mouse], 'maxHp').map(({ character }) => character.id));
  expect(within(table).getByRole('link', { name: cat.id })).toHaveAttribute(
    'href',
    `/characters/${cat.id}`
  );

  fireEvent.click(screen.getByText('自定义显示属性'));
  expect(screen.getByRole('button', { name: '隐藏Hp上限列' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: '显示爪刀CD(命中)列' }));
  expect(within(table).getByRole('columnheader', { name: '爪刀CD(命中)' })).toBeInTheDocument();
  const catRow = within(table).getByRole('rowheader', { name: cat.id }).closest('tr')!;
  const mouseRow = within(table).getByRole('rowheader', { name: mouse.id }).closest('tr')!;
  const catValue = rankCharactersByProperty([cat], 'clawKnifeCdHit')[0]!.formattedValue;
  expect(within(catRow).getByText(catValue)).toBeInTheDocument();
  expect(within(mouseRow).getByText('—')).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: '卡片视图' }));
  fireEvent.click(screen.getByRole('button', { name: '表格视图' }));
  expect(screen.getByRole('columnheader', { name: '爪刀CD(命中)' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: '移速' }));
  expect(screen.getByRole('columnheader', { name: '移速' })).toBeInTheDocument();
  expect(
    screen
      .getAllByRole('row')
      .slice(1)
      .map((row) => within(row).getByRole('rowheader').textContent)
  ).toEqual(
    rankCharactersByProperty([cat, mouse], 'moveSpeed').map(({ character }) => character.id)
  );
});

it.each(['', 'faction='])(
  'counts only ranked characters for an unfiltered query "%s"',
  (params) => {
    query = params;
    render(<CharacterRankingGrid initialProperty='clawKnifeCdHit' model={model} />);
    expect(screen.getAllByRole('group', { name: '角色排名信息' })).toHaveLength(1);
    expect(screen.getByText('共 1 个角色拥有此属性 (数值越低越好)')).toBeInTheDocument();
  }
);

it('keeps the faction and custom table layout when switching away from an empty ranking', () => {
  faction = 'mouse';
  query = 'view=table&layout=custom&column=rankingValue&column=character';
  render(<CharacterRankingGrid initialProperty='clawKnifeCdHit' model={model} />);
  expect(screen.getByText('没有角色拥有此属性')).toBeInTheDocument();
  expect(screen.queryByText(/个角色拥有此属性/)).not.toBeInTheDocument();
  expect(screen.queryByRole('table')).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: '移速' }));
  expect(mockPush).toHaveBeenCalledWith(`/ranks/moveSpeed?faction=mouse&${query}`, {
    scroll: false,
  });
  expect(screen.getAllByRole('columnheader').map((header) => header.textContent)).toEqual([
    '移速',
    '角色',
  ]);
  expect(screen.getByRole('rowheader')).toHaveTextContent(mouse.id);
});

it('limits available columns and rows to the selected faction', () => {
  faction = 'mouse';
  render(<CharacterRankingGrid initialProperty='maxHp' model={model} />);
  expect(screen.getByText('共 1 个角色拥有此属性')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: '表格视图' }));
  fireEvent.click(screen.getByText('自定义显示属性'));
  expect(screen.queryByRole('button', { name: '显示爪刀CD(命中)列' })).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: '显示推速列' })).toBeInTheDocument();
  expect(screen.getByRole('rowheader', { name: mouse.id })).toBeInTheDocument();
  expect(screen.queryByRole('rowheader', { name: cat.id })).not.toBeInTheDocument();
});

it('restores the table and valid columns when arriving from another ranking', () => {
  query = 'view=table&column=clawKnifeCdHit&column=invalid';
  render(<CharacterRankingGrid initialProperty='maxHp' model={model} />);
  expect(screen.getByRole('button', { name: '表格视图' })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('columnheader', { name: '爪刀CD(命中)' })).toBeInTheDocument();
  expect(screen.queryByRole('columnheader', { name: 'invalid' })).not.toBeInTheDocument();
});

it('displays text properties from the current character data and actor profiles', () => {
  const editedCat = {
    ...cat,
    EnglishName: 'Edited Tom',
    catPositioningTags: [
      { tagName: '进攻' as const, level: 4 as const, description: '', additionalDescription: '' },
      { tagName: '防守' as const, level: 1 as const, description: '', additionalDescription: '' },
    ],
  };
  const { EnglishName: _englishName, ...mouseWithoutEnglishName } = mouse;
  const editedMouse = { ...mouseWithoutEnglishName, aliases: [] };
  render(
    <CharacterRankingGrid
      initialProperty='maxHp'
      model={{ ...model, data: { [cat.id]: editedCat, [mouse.id]: editedMouse } }}
    />
  );
  fireEvent.click(screen.getByRole('button', { name: '表格视图' }));
  fireEvent.click(screen.getByText('自定义显示属性'));
  for (const label of ['阵营', '英文名', '角色定位', '性别', '初始道具', '主动技能']) {
    fireEvent.click(screen.getByRole('button', { name: `显示${label}列` }));
  }
  const table = screen.getByRole('table', { name: '角色属性排行榜' });
  const catRow = within(table).getByRole('rowheader', { name: cat.id }).closest('tr')!;
  const mouseRow = within(table).getByRole('rowheader', { name: mouse.id }).closest('tr')!;
  expect(within(catRow).getByText('猫阵营')).toBeInTheDocument();
  expect(within(catRow).getByText('Edited Tom')).toBeInTheDocument();
  expect(within(catRow).getByText('进攻')).toBeInTheDocument();
  expect(within(catRow).queryByText('防守')).not.toBeInTheDocument();
  expect(within(catRow).getByText('男性')).toBeInTheDocument();
  expect(within(catRow).getByText('老鼠夹')).toBeInTheDocument();
  expect(
    within(catRow).getByText(cat.skills.find((skill) => skill.type === 'active')!.name)
  ).toBeInTheDocument();
  expect(within(mouseRow).getAllByText('—').length).toBeGreaterThanOrEqual(2);
  expect(screen.queryByRole('button', { name: '显示别名列' })).not.toBeInTheDocument();
});

it('restores text columns from the ranking URL', () => {
  query = 'view=table&column=sex&column=EnglishName';
  render(<CharacterRankingGrid initialProperty='maxHp' model={model} />);
  expect(screen.getByRole('columnheader', { name: '性别' })).toBeInTheDocument();
  expect(screen.getByRole('columnheader', { name: '英文名' })).toBeInTheDocument();
});

it('allows hiding rank and the ranking property and moving any visible column', () => {
  render(<CharacterRankingGrid initialProperty='maxHp' model={model} />);
  fireEvent.click(screen.getByRole('button', { name: '表格视图' }));
  fireEvent.click(screen.getByText('自定义显示属性'));
  const table = screen.getByRole('table', { name: '角色属性排行榜' });
  fireEvent.click(screen.getByRole('button', { name: '隐藏排名列' }));
  fireEvent.click(screen.getByRole('button', { name: '隐藏Hp上限列' }));
  fireEvent.click(screen.getByRole('button', { name: '显示性别列' }));
  expect(
    within(table)
      .getAllByRole('columnheader')
      .map((header) => header.textContent)
  ).toEqual(['角色', '性别']);
  fireEvent.keyDown(screen.getByRole('button', { name: '性别列，第2位，共2列' }), {
    key: 'ArrowLeft',
  });
  expect(
    within(table)
      .getAllByRole('columnheader')
      .map((header) => header.textContent)
  ).toEqual(['性别', '角色']);
  const catRow = within(table).getByRole('rowheader', { name: cat.id }).closest('tr')!;
  expect(Array.from(catRow.cells).map((cell) => cell.textContent)).toEqual(['男性', cat.id]);
  fireEvent.click(screen.getByRole('button', { name: '性别列，第1位，共2列' }));
  expect(screen.getByRole('button', { name: '性别列，第1位，共2列' })).toHaveAttribute(
    'aria-pressed',
    'true'
  );
  fireEvent.click(screen.getByRole('button', { name: '角色列，第2位，共2列' }));
  expect(
    within(table)
      .getAllByRole('columnheader')
      .map((header) => header.textContent)
  ).toEqual(['角色', '性别']);
  fireEvent.click(screen.getByRole('button', { name: '角色列，第1位，共2列' }));
  fireEvent.click(screen.getByRole('button', { name: '性别列，第2位，共2列' }));
  fireEvent.click(screen.getByRole('button', { name: '移速' }));
  expect(within(table).queryByRole('columnheader', { name: '移速' })).not.toBeInTheDocument();
  expect(
    within(table)
      .getAllByRole('columnheader')
      .map((header) => header.textContent)
  ).toEqual(['性别', '角色']);
  fireEvent.click(screen.getByRole('button', { name: '显示移速列' }));
  fireEvent.click(screen.getByRole('button', { name: '显示排名列' }));
  expect(within(table).getByRole('columnheader', { name: '移速' })).toBeInTheDocument();
  expect(within(table).getByRole('columnheader', { name: '排名' })).toBeInTheDocument();
});

it('restores ordered columns and hidden rank fields from a custom layout', () => {
  query = 'view=table&layout=custom&column=sex&column=character&column=aliases&column=sex';
  render(<CharacterRankingGrid initialProperty='maxHp' model={model} />);
  const table = screen.getByRole('table', { name: '角色属性排行榜' });
  expect(
    within(table)
      .getAllByRole('columnheader')
      .map((header) => header.textContent)
  ).toEqual(['性别', '角色']);
  expect(screen.queryByText('表格可左右滑动；— 表示该角色没有此属性。')).not.toBeInTheDocument();
  expect(screen.queryByText('当前排名属性始终显示，可选择其他属性')).not.toBeInTheDocument();
});

it('lets users remove every displayed column and restore a hidden column', () => {
  render(<CharacterRankingGrid initialProperty='maxHp' model={model} />);
  fireEvent.click(screen.getByRole('button', { name: '表格视图' }));
  fireEvent.click(screen.getByText('自定义显示属性'));
  const displayed = screen.getByRole('list', { name: '显示列' });
  expect(within(displayed).getAllByRole('listitem')).toHaveLength(3);
  for (const label of ['排名', '角色', 'Hp上限']) {
    fireEvent.click(within(displayed).getByRole('button', { name: `隐藏${label}列` }));
    expect(
      within(screen.getByRole('group', { name: '隐藏列' })).getByRole('button', {
        name: `显示${label}列`,
      })
    ).toBeInTheDocument();
  }
  expect(screen.queryByRole('table')).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: '显示角色列' }));
  expect(screen.getByRole('columnheader', { name: '角色' })).toBeInTheDocument();
  expect(within(displayed).getByRole('button', { name: '隐藏角色列' })).toBeInTheDocument();
});

it('restores a custom layout without adding the character column', () => {
  query = 'view=table&layout=custom&column=sex';
  render(<CharacterRankingGrid initialProperty='maxHp' model={model} />);
  expect(screen.getAllByRole('columnheader').map((header) => header.textContent)).toEqual(['性别']);
});

it('exports the visible columns in their current order and includes displayed text and missing values', async () => {
  const originalCreate = URL.createObjectURL;
  const originalRevoke = URL.revokeObjectURL;
  const createUrl = jest.fn((_blob: Blob) => 'blob:ranking');
  URL.createObjectURL = createUrl;
  URL.revokeObjectURL = jest.fn();
  let filename = '';
  const click = jest.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
    this: HTMLAnchorElement
  ) {
    filename = this.download;
  });
  const editedCat = { ...cat, EnglishName: 'Tom, "the"\ncat' };
  const { EnglishName: _englishName, ...editedMouse } = mouse;
  try {
    render(
      <CharacterRankingGrid
        initialProperty='maxHp'
        model={{ ...model, data: { [cat.id]: editedCat, [mouse.id]: editedMouse } }}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: '表格视图' }));
    fireEvent.click(screen.getByText('自定义显示属性'));
    expect(
      screen.queryByText('拖动或依次点击两列调整顺序，也可使用键盘方向键')
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '隐藏排名列' }));
    fireEvent.click(screen.getByRole('button', { name: '隐藏Hp上限列' }));
    fireEvent.click(screen.getByRole('button', { name: '显示英文名列' }));
    fireEvent.keyDown(screen.getByRole('button', { name: '英文名列，第2位，共2列' }), {
      key: 'ArrowLeft',
    });
    fireEvent.click(screen.getByRole('button', { name: '导出角色排名为 CSV' }));
    const blob = createUrl.mock.lastCall![0];
    const csv = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsText(blob);
    });
    const expectedRows = rankCharactersByProperty([editedCat, editedMouse], 'maxHp').map(
      ({ character }) => (character.id === cat.id ? '"Tom, ""the""\ncat",汤姆' : '—,杰瑞')
    );
    expect(csv).toBe(['英文名,角色', ...expectedRows].join('\r\n'));
    expect(blob.type).toBe('text/csv;charset=utf-8');
    expect(filename).toBe('角色属性排行榜_Hp上限.csv');
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:ranking');
    fireEvent.click(screen.getByRole('button', { name: '隐藏英文名列' }));
    fireEvent.click(screen.getByRole('button', { name: '隐藏角色列' }));
    expect(screen.getByRole('button', { name: '导出角色排名为 CSV' })).toBeDisabled();
  } finally {
    URL.createObjectURL = originalCreate;
    URL.revokeObjectURL = originalRevoke;
    click.mockRestore();
  }
});

import {
  createElement,
  type AnchorHTMLAttributes,
  type ImgHTMLAttributes,
  type ReactNode,
} from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';

import type {
  PublishedDomainReadModel,
  PublishedGameDataByType,
} from '@/lib/gameData/published/types';
import { useMobile } from '@/hooks/useMediaQuery';
import {
  achievements,
  buffs,
  cards,
  characters,
  entities,
  fixtures,
  itemGroups,
  items,
  maps,
  modes,
  specialSkills,
} from '@/data/static';
import type { Buff } from '@/data/types';
import AchievementGrid from '@/features/achievements/achievement-grid/AchievementGrid';
import BuffGrid from '@/features/buffs/components/buff-grid/BuffGrid';
import CharacterDisplay from '@/features/characters/components/character-grid/CharacterDisplay';
import CharacterGrid from '@/features/characters/components/character-grid/CharacterGrid';
import CharacterRankingCard from '@/features/characters/components/character-ranking/CharacterRankingCard';
import EntityGrid from '@/features/entities/entity-grid/EntityGrid';
import FixtureGrid from '@/features/fixtures/components/fixture-grid/FixtureGrid';
import ItemGrid from '@/features/items/components/item-grid/ItemGrid';
import ItemGroupDetails from '@/features/items/components/itemGroups/itemGroup-detail/ItemGroupDetails';
import ItemGroupGrid from '@/features/items/components/itemGroups/itemGroup-grid/ItemGroupGrid';
import KnowledgeCardDisplay from '@/features/knowledge-cards/components/knowledge-card-grid/KnowledgeCardDisplay';
import KnowledgeCardGrid from '@/features/knowledge-cards/components/knowledge-card-grid/KnowledgeCardGrid';
import MapGrid from '@/features/maps/map-grid/MapGrid';
import ModeGrid from '@/features/modes/components/mode-grid/ModeGrid';
import SpecialSkillGrid from '@/features/special-skills/components/special-skill-grid/SpecialSkillGrid';
import SingleItemButton from '@/components/ui/SingleItemButton';
import { clearTestEditSession, installTestEditSession } from '@/testUtils/editRuntime';

jest.mock('@/context/DarkModeContext', () => ({ useDarkMode: () => [false] }));
jest.mock('@/features/characters/components/character-grid/CharacterImport', () => () => (
  <button>导入角色</button>
));
jest.mock('@/features/characters/components/character-grid/CharacterCreate', () => () => (
  <button>创建角色</button>
));
let mockEditing = false;
const mockRegisterPublishedRevision = jest.fn(() => () => undefined);
jest.mock('@/context/EditModeContext', () => ({
  useEditMode: () => ({
    registerPublishedRevision: mockRegisterPublishedRevision,
    isEditMode: mockEditing,
    isEditModeRequested: mockEditing,
    runtimeStatus: 'ready',
  }),
}));
jest.mock('@/hooks/useMediaQuery', () => ({ useMobile: jest.fn(() => false) }));
jest.mock('@/components/ui/VirtualGrid', () => ({
  VirtualGrid: ({ items }: { items: ReactNode[] }) => <>{items}</>,
}));
jest.mock('@/components/Link', () => ({
  __esModule: true,
  default: ({
    preserveEditParam: _preserve,
    ...props
  }: AnchorHTMLAttributes<HTMLAnchorElement> & { preserveEditParam?: boolean }) =>
    createElement('a', props),
}));
jest.mock('@/components/Image', () => ({
  __esModule: true,
  default: ({
    preload: _preload,
    portraitThumbnail: _thumbnail,
    ...props
  }: ImgHTMLAttributes<HTMLImageElement> & { preload?: boolean; portraitThumbnail?: boolean }) =>
    createElement('img', props),
}));

const originalResizeObserver = global.ResizeObserver;
beforeAll(() => {
  global.ResizeObserver = jest.fn(() => ({
    observe: jest.fn(),
    unobserve: jest.fn(),
    disconnect: jest.fn(),
  }));
});
afterAll(() => {
  global.ResizeObserver = originalResizeObserver;
});

function catalogModel<K extends keyof PublishedGameDataByType>(
  entityType: K,
  data: PublishedGameDataByType[K],
  revision: PublishedDomainReadModel<K>['revision'] = 'v1:test'
): PublishedDomainReadModel<K> {
  return { entityType, data, revision };
}

const map = Object.values(maps)[0]!;
const fixture = Object.values(fixtures)[0]!;
const mode = Object.values(modes)[0]!;
const item = Object.values(items)[0]!;
const entity = Object.values(entities)[0]!;
const buff = { ...Object.values(buffs)[0]!, unuseImage: false };
const achievement = Object.values(achievements.cat)[0]!;
const skill = Object.values(specialSkills.cat)[0]!;
const group = Object.values(itemGroups)[0]!;
const character = characters['汤姆']!;

it.each([
  {
    kind: 'map grid',
    content: <MapGrid model={catalogModel('maps', { [map.name]: map })} />,
    label: `查看${map.name}地图详情`,
    href: `/maps/${encodeURIComponent(map.name)}`,
  },
  {
    kind: 'fixture grid',
    content: <FixtureGrid model={catalogModel('fixtures', { [fixture.name]: fixture })} />,
    label: `查看${fixture.name}物件详情`,
    href: `/fixtures/${encodeURIComponent(fixture.name)}`,
  },
  {
    kind: 'mode grid',
    content: <ModeGrid model={catalogModel('modes', { [mode.name]: mode })} />,
    label: `查看${mode.name}模式详情`,
    href: `/modes/${encodeURIComponent(mode.name)}`,
  },
  {
    kind: 'item grid',
    content: <ItemGrid model={catalogModel('items', { [item.name]: item })} />,
    label: `查看${item.name}道具详情`,
    href: `/items/${encodeURIComponent(item.name)}`,
  },
  {
    kind: 'entity grid',
    content: <EntityGrid model={catalogModel('entities', { [entity.name]: entity })} />,
    label: `查看${entity.name}衍生物详情`,
    href: `/entities/${encodeURIComponent(entity.name)}`,
  },
  {
    kind: 'buff grid',
    content: <BuffGrid model={catalogModel('buffs', { [buff.name]: buff })} />,
    label: `查看${buff.name}效果详情`,
    href: `/buffs/${encodeURIComponent(buff.name)}`,
  },
  {
    kind: 'achievement grid',
    content: (
      <AchievementGrid
        model={catalogModel('achievements', {
          cat: { [achievement.name]: achievement },
          mouse: {},
        })}
      />
    ),
    label: `查看${achievement.name}成就详情`,
    href: `/achievements/cat/${encodeURIComponent(achievement.name)}`,
  },
  {
    kind: 'special-skill grid',
    content: (
      <SpecialSkillGrid
        model={catalogModel('specialSkills', { cat: { [skill.name]: skill }, mouse: {} })}
      />
    ),
    label: `查看${skill.name}特技详情`,
    href: `/special-skills/cat/${encodeURIComponent(skill.name)}`,
  },
  {
    kind: 'item-group grid',
    content: <ItemGroupGrid />,
    label: `查看${group.name}效果详情`,
    href: `/itemGroups/${encodeURIComponent(group.name)}`,
  },
  {
    kind: 'item-group detail',
    content: (
      <ItemGroupDetails
        itemGroup={{ name: '道具组合', group: [{ name: item.name, type: 'item' }] }}
      />
    ),
    label: `查看${item.name}详情`,
    href: `/items/${encodeURIComponent(item.name)}`,
  },
  {
    kind: 'character card',
    content: (
      <CharacterDisplay
        id='汤姆'
        name='汤姆'
        imageUrl={character.imageUrl}
        positioningTags={[]}
        factionId='cat'
      />
    ),
    label: '查看汤姆角色详情',
    href: '/characters/汤姆',
  },
  {
    kind: 'character ranking',
    content: (
      <CharacterRankingCard
        rankedCharacter={{ character, rank: 1, value: 100, formattedValue: '100' }}
      />
    ),
    label: '查看汤姆角色详情，排名第1名，数值100',
    href: '/characters/汤姆',
  },
  {
    kind: 'knowledge card',
    content: (
      <KnowledgeCardDisplay
        id='test-card'
        name='测试知识卡'
        rank='A'
        cost={5}
        imageUrl='/test.png'
      />
    ),
    label: '查看测试知识卡知识卡详情，A级，5费',
    href: '/cards/test-card',
  },
  {
    kind: 'single-item button',
    content: (
      <ul>
        <SingleItemButton singleItem={{ name: item.name, type: 'item' }} />
      </ul>
    ),
    label: item.name,
    href: `/items/${encodeURIComponent(item.name)}`,
  },
])('$kind exposes one named destination with a decorative image', ({ content, label, href }) => {
  const { container } = render(content);
  const link = screen.getByRole('link', { name: label });
  expect(link).toHaveProperty('href', new URL(href, window.location.href).href);
  expect(link).toHaveProperty('tabIndex', 0);
  expect(container.querySelector('a a')).not.toBeInTheDocument();
  expect(within(link).getByRole('presentation')).toHaveAttribute('alt', '');
  expect(within(link).queryByRole('img')).not.toBeInTheDocument();
});

it.each([false, true])(
  'keeps two-line titles in the original mode and map heading slot (mobile: %s)',
  (mobile) => {
    jest.mocked(useMobile).mockReturnValue(mobile);
    const modeName = '奔跑吧老鼠团体赛';
    const mapName = '经典之家-疯狂奶酪赛';
    try {
      render(
        <>
          <ModeGrid model={catalogModel('modes', { [modeName]: { ...mode, name: modeName } })} />
          <MapGrid model={catalogModel('maps', { [mapName]: { ...map, name: mapName } })} />
        </>
      );
      for (const [name, kind] of [
        [modeName, '模式'],
        [mapName, '地图'],
      ] as const) {
        const link = screen.getByRole('link', { name: `查看${name}${kind}详情` });
        const heading = within(link).getByRole('heading', { name });
        expect(heading.textContent).toBe(name);
        expect(heading).toHaveAttribute('title', name);
        expect(heading).toHaveClass('h-6', 'flex', 'items-end');
        expect(heading.firstElementChild).toHaveClass(
          'line-clamp-2',
          mobile ? 'leading-4.5' : 'leading-5'
        );
      }
    } finally {
      jest.mocked(useMobile).mockReturnValue(false);
    }
  }
);

it('keeps fixture labels and clipping for single and multiple types', () => {
  render(
    <FixtureGrid
      model={catalogModel('fixtures', {
        A: { ...fixture, name: 'A', type: '可交互' },
        B: { ...fixture, name: 'B', type: ['NPC', '可交互', '平台类'] },
      })}
    />
  );
  const [single, multiple] = screen.getAllByRole('group', { name: '物件属性' });
  expect(single).toHaveTextContent(/^交互$/);
  expect(multiple).toHaveTextContent(/^NPC交互平台$/);
  expect(multiple!.closest('.character-card')).toHaveClass('overflow-hidden', 'rounded-lg');
});

it('retains full-size long knowledge-card titles and padding on mobile', () => {
  jest.mocked(useMobile).mockReturnValue(true);
  try {
    const id = '六字知识卡名';
    render(
      <KnowledgeCardGrid model={catalogModel('cards', { [id]: { ...cards['回家']!, id } })} />
    );
    const title = screen.getByRole('heading', { name: id });
    expect(title).toHaveClass('mb-1', 'text-lg');
    expect(title.parentElement).toHaveClass('px-3');
    expect(title.closest('.character-card')).not.toHaveClass('overflow-hidden');
  } finally {
    jest.mocked(useMobile).mockReturnValue(false);
  }
});

describe('catalog multi-select filters', () => {
  function toggle(name: string) {
    const button = screen.getByRole('button', { name });
    const pressed = button.getAttribute('aria-pressed') === 'true';
    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-pressed', String(!pressed));
  }

  function results() {
    return screen.queryAllByRole('heading', { level: 3 }).map((title) => title.textContent);
  }

  it('combines ranks within a single faction and orders matches by rank then cost', () => {
    const base = { ...cards['回家']!, cost: 5 };
    render(
      <KnowledgeCardGrid
        model={catalogModel('cards', {
          A: { ...base, id: 'A', rank: 'A' },
          B: { ...base, id: 'B', rank: 'S' },
          C: { ...base, id: 'C', rank: 'A', cost: 6 },
          D: { ...base, id: 'D', rank: 'S', factionId: 'cat' },
          E: { ...base, id: 'E', rank: 'B' },
        })}
      />
    );
    toggle('鼠阵营');
    toggle('A级');
    expect(results()).toEqual(['C', 'A']);
    toggle('S级');
    expect(results()).toEqual(['B', 'C', 'A']);
    toggle('猫阵营');
    expect(results()).toEqual(['D']);
    toggle('猫阵营');
    expect(results()).toEqual(['B', 'D', 'C', 'A']);
  });

  it('requires all visible tags, ranks by first occurrence and combines avatar groups', () => {
    const row = (id: string, cheese: 0 | 2 | 3, rescue?: 2 | 3) => ({
      id,
      imageUrl: character.imageUrl,
      positioningTags: [
        { tagName: '奶酪' as const, level: cheese, weapon: 1 as const },
        { tagName: '奶酪' as const, level: 4 as const, weapon: 2 as const },
        ...(rescue ? [{ tagName: '救援' as const, level: rescue }] : []),
      ],
    });
    render(
      <CharacterGrid
        factionId='mouse'
        characters={{
          杰瑞: row('杰瑞', 0, 2),
          泰菲: row('泰菲', 2, 3),
          罗宾汉杰瑞: row('罗宾汉杰瑞', 3, 2),
          侦探杰瑞: row('侦探杰瑞', 3),
          雪梨: row('雪梨', 2, 2),
        }}
      />
    );
    const names = () => screen.getAllByRole('heading', { level: 2 }).map((el) => el.textContent);
    toggle('奶酪');
    expect(names()).toEqual(['罗宾汉杰瑞', '侦探杰瑞', '泰菲', '雪梨', '杰瑞']);
    toggle('救援');
    expect(names()).toEqual(['泰菲', '罗宾汉杰瑞', '杰瑞', '雪梨']);
    toggle('杰瑞');
    expect(names()).toEqual(['罗宾汉杰瑞', '杰瑞']);
    toggle('泰菲');
    expect(names()).toEqual(['泰菲', '罗宾汉杰瑞', '杰瑞']);
  });

  it('explains empty item results and resets only the catalog filters with focus', () => {
    render(
      <ItemGrid
        model={catalogModel('items', {
          A: { ...item, name: 'A', itemtype: '投掷类', itemsource: '常规道具' },
          B: { ...item, name: 'B', itemtype: '手持类', itemsource: '地图道具' },
        })}
      />
    );
    toggle('投掷类');
    toggle('地图道具');
    expect(screen.getByRole('status')).toHaveTextContent('没有符合条件的道具');
    fireEvent.click(screen.getByRole('button', { name: '清除筛选' }));
    expect(results()).toEqual(['A', 'B']);
    expect(screen.getByRole('button', { name: '投掷类' })).toHaveFocus();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('distinguishes a missing character source from a filter mismatch', () => {
    const { rerender } = render(<CharacterGrid factionId='mouse' characters={{}} />);
    expect(screen.getByRole('status')).toHaveTextContent('暂无角色');
    expect(screen.queryByRole('button', { name: '清除筛选' })).not.toBeInTheDocument();
    rerender(
      <CharacterGrid
        factionId='mouse'
        characters={{
          杰瑞: {
            id: '杰瑞',
            imageUrl: character.imageUrl,
            positioningTags: [{ tagName: '奶酪', level: 3 }],
          },
        }}
      />
    );
    toggle('奶酪');
    toggle('泰菲');
    expect(screen.getByRole('status')).toHaveTextContent('没有符合条件的角色');
    fireEvent.click(screen.getByRole('button', { name: '清除筛选' }));
    expect(screen.getByRole('heading', { name: '杰瑞' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '奶酪' })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('button', { name: '泰菲' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('combines item rows, admits either selected faction and restores the original order', () => {
    const shared = { imageUrl: item.imageUrl, itemtype: '投掷类', itemsource: '常规道具' } as const;
    render(
      <ItemGrid
        model={catalogModel('items', {
          D: { ...shared, name: 'D', itemsource: '地图道具' },
          A: { ...shared, name: 'A' },
          B: { ...shared, name: 'B', factionId: 'cat' },
          C: { ...shared, name: 'C', factionId: 'mouse', itemtype: '手持类' },
        })}
      />
    );
    toggle('猫阵营专用');
    expect(results()).toEqual(['B']);
    toggle('通用');
    expect(results()).toEqual(['D', 'A', 'B']);
    toggle('常规道具');
    expect(results()).toEqual(['A', 'B']);
    toggle('手持类');
    expect(results()).toEqual([]);
    toggle('通用');
    toggle('猫阵营专用');
    expect(results()).toEqual(['C']);
    toggle('手持类');
    toggle('常规道具');
    expect(results()).toEqual(['D', 'A', 'B', 'C']);
  });

  it('matches any fixture type and restricts the result to the selected source', () => {
    render(
      <FixtureGrid
        model={catalogModel('fixtures', {
          A: { ...fixture, name: 'A', type: ['组件类', '平台类'], source: '地图组件' },
          B: { ...fixture, name: 'B', type: '平台类', source: '通用组件' },
          C: { ...fixture, name: 'C', type: '地面类', source: '地图组件' },
        })}
      />
    );
    toggle('平台类');
    expect(results()).toEqual(['A', 'B']);
    toggle('地图组件');
    expect(results()).toEqual(['A']);
    toggle('地面类');
    expect(results()).toEqual(['A', 'C']);
  });

  it('groups missing map levels under 其它 and excludes missing sizes only when filtered', () => {
    const base = { imageUrl: map.imageUrl, type: '常规地图' } as const;
    render(
      <MapGrid
        model={catalogModel('maps', {
          A: { ...base, name: 'A' },
          B: { ...base, name: 'B', size: '小型', type: '娱乐地图' },
          C: { ...base, name: 'C', size: '小型', studyLevelUnlock: '高级学业' },
        })}
      />
    );
    toggle('其它');
    expect(results()).toEqual(['A', 'B']);
    toggle('小型');
    expect(results()).toEqual(['B']);
    toggle('高级学业');
    toggle('常规地图');
    expect(results()).toEqual(['C']);
  });

  it('applies the active mode filter to replacement data, including runtime type arrays', () => {
    const classic = { ...mode, name: 'A', type: '经典模式' } as const;
    const { rerender } = render(<ModeGrid model={catalogModel('modes', { A: classic })} />);
    toggle('限时模式');
    expect(results()).toEqual([]);
    // Mode.type declares a single value, but the grid also accepts lists at runtime.
    const type = ['休闲模式', '限时模式'] as unknown as typeof mode.type;
    rerender(
      <ModeGrid model={catalogModel('modes', { A: classic, B: { ...mode, name: 'B', type } })} />
    );
    expect(results()).toEqual(['B']);
  });
});

it('switches achievement factions and clears the active faction on a second tap', () => {
  const mouse = Object.values(achievements.mouse)[0]!;
  render(
    <AchievementGrid
      model={catalogModel('achievements', {
        cat: { [achievement.name]: achievement },
        mouse: { [mouse.name]: mouse },
      })}
    />
  );
  const catButton = screen.getByRole('button', { name: '猫阵营' });
  const mouseButton = screen.getByRole('button', { name: '鼠阵营' });
  fireEvent.click(catButton);
  expect(screen.getAllByRole('link')).toHaveLength(1);
  fireEvent.click(mouseButton);
  expect(catButton).toHaveAttribute('aria-pressed', 'false');
  expect(mouseButton).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('link')).toHaveAccessibleName(`查看${mouse.name}成就详情`);
  fireEvent.click(mouseButton);
  expect(screen.getAllByRole('link')).toHaveLength(2);
  expect(mouseButton).toHaveAttribute('aria-pressed', 'false');
});

it('keeps achievement text accessible after a failed thumbnail and retries a changed URL', () => {
  const grid = (imageUrl: string) => (
    <AchievementGrid
      model={catalogModel('achievements', {
        cat: { [achievement.name]: { ...achievement, imageUrl } },
        mouse: {},
      })}
    />
  );
  const { rerender } = render(grid('/missing.png'));
  const link = screen.getByRole('link');
  fireEvent.error(within(link).getByRole('presentation'));
  expect(within(link).queryByRole('presentation')).not.toBeInTheDocument();
  expect(link).toHaveTextContent(achievement.name);
  expect(link).toHaveTextContent(`${achievement.score}分`);
  rerender(grid('/restored.png'));
  expect(within(link).getByRole('presentation')).toHaveAttribute('src', '/restored.png');
});

it('exposes both cost bounds, permits equal costs and resets every filter from no results', () => {
  const catCard = cards['乘胜追击']!;
  const mouseCard = cards['回家']!;
  render(
    <KnowledgeCardGrid
      model={catalogModel('cards', { [catCard.id]: catCard, [mouseCard.id]: mouseCard })}
    />
  );
  const lower = screen.getByRole('slider', { name: '最低费用' });
  const upper = screen.getByRole('slider', { name: '最高费用' });
  const faction = screen.getByRole('button', { name: '鼠阵营' });
  const grade = screen.getByRole('button', { name: 'S级' });
  fireEvent.click(faction);
  fireEvent.click(grade);
  fireEvent.change(lower, { target: { value: '7' } });
  expect(upper).toHaveAttribute('min', '7');
  expect(lower).toHaveAttribute('aria-valuetext', '7费');
  expect(screen.getByRole('status')).toHaveTextContent('没有符合条件的知识卡');
  fireEvent.change(lower, { target: { value: '6' } });
  fireEvent.change(upper, { target: { value: '6' } });
  expect(lower).toHaveAttribute('max', '6');
  expect(screen.getByRole('link')).toHaveAccessibleName(/回家/);
  fireEvent.change(lower, { target: { value: '4' } });
  fireEvent.change(upper, { target: { value: '4' } });
  fireEvent.click(screen.getByRole('button', { name: '清除筛选' }));
  expect(faction).toHaveAttribute('aria-pressed', 'false');
  expect(grade).toHaveAttribute('aria-pressed', 'false');
  expect(lower).toHaveFocus();
  expect(lower).toHaveValue('2');
  expect(upper).toHaveValue('7');
  expect(screen.getAllByRole('link')).toHaveLength(2);
});

it('distinguishes scrolling from a cost tap and keeps the opposite bound fixed across a drag', () => {
  render(<KnowledgeCardGrid model={catalogModel('cards', {})} />);
  const lower = screen.getByRole('slider', { name: '最低费用' });
  const upper = screen.getByRole('slider', { name: '最高费用' });
  const track = screen
    .getByRole('group', { name: /费用筛选/ })
    .querySelector<HTMLElement>('.touch-pan-y')!;
  track.setPointerCapture = jest.fn();
  jest.spyOn(track, 'getBoundingClientRect').mockReturnValue({ left: 0, width: 300 } as DOMRect);
  const touch = (type: string, clientX: number, clientY = 0) => {
    const event = new MouseEvent(type, { bubbles: true, clientX, clientY });
    fireEvent(track, Object.assign(event, { pointerType: 'touch', pointerId: 1, isPrimary: true }));
  };

  touch('pointerdown', 125);
  touch('pointercancel', 125);
  touch('pointermove', 175);
  expect(lower).toHaveValue('2');
  touch('pointerdown', 125);
  touch('pointermove', 126, 20);
  touch('pointercancel', 126, 20);
  expect(lower).toHaveValue('2');
  touch('pointerdown', 125);
  touch('pointerup', 125);
  expect(lower).toHaveValue('4');
  touch('pointerdown', 275);
  touch('pointermove', 75);
  expect(lower).toHaveValue('3');
  expect(upper).toHaveValue('4');
  touch('pointerup', 25);
  expect(lower).toHaveValue('2');
  expect(upper).toHaveValue('4');
});

it('does not suggest clearing filters when no knowledge cards were supplied', () => {
  render(<KnowledgeCardGrid model={catalogModel('cards', {})} />);
  expect(screen.getByRole('status')).toHaveTextContent('暂无知识卡');
  expect(screen.queryByRole('button', { name: '清除筛选' })).not.toBeInTheDocument();
});

it('registers the cards revision and shows a ready draft even when the published list is empty', () => {
  const session = installTestEditSession({ cards: { 回家: cards['回家']! } });
  try {
    mockEditing = true;
    render(<KnowledgeCardGrid model={catalogModel('cards', {})} />);
    expect(mockRegisterPublishedRevision).toHaveBeenCalledWith('cards', 'v1:test');
    expect(screen.getByRole('heading', { name: '回家' })).toBeInTheDocument();
  } finally {
    mockEditing = false;
    clearTestEditSession(session);
  }
});

it('keeps buff groups and cards in first-seen order before ungrouped cards when filtering', () => {
  const entries: Buff[] = [
    { ...buff, name: '独立状态甲', type: '状态', class: '' },
    { ...buff, name: '状态十甲', type: '状态', class: '10' },
    { ...buff, name: '独立瞬时效果', type: '瞬时效果', class: '' },
    { ...buff, name: '状态二', type: '状态', class: '2' },
    { ...buff, name: '瞬时效果十', type: '瞬时效果', class: '10' },
    { ...buff, name: '状态十乙', type: '状态', class: '10' },
    { ...buff, name: '属性二', type: '属性', class: '2' },
    { ...buff, name: '持续效果十', type: '持续效果', class: '10' },
    { ...buff, name: '独立状态乙', type: '状态', class: '' },
  ];
  const { rerender } = render(
    <BuffGrid
      model={catalogModel('buffs', Object.fromEntries(entries.map((entry) => [entry.name, entry])))}
    />
  );
  const cardNames = () => screen.queryAllByRole('heading', { level: 3 }).map((h) => h.textContent);
  const sectionNames = () =>
    screen.queryAllByRole('heading', { level: 2 }).map((h) => h.textContent);
  const allNames = [
    '状态十甲',
    '状态十乙',
    '状态二',
    '独立状态甲',
    '独立状态乙',
    '属性二',
    '瞬时效果十',
    '持续效果十',
    '独立瞬时效果',
  ];
  expect(sectionNames()).toEqual(['状态', '属性', '效果']);
  expect(cardNames()).toEqual(allNames);

  fireEvent.click(screen.getByRole('button', { name: '属性' }));
  expect(sectionNames()).toEqual(['属性']);
  expect(cardNames()).toEqual(['属性二']);

  fireEvent.click(screen.getByRole('button', { name: '瞬时效果' }));
  expect(sectionNames()).toEqual(['属性', '效果']);
  expect(cardNames()).toEqual(['属性二', '瞬时效果十', '独立瞬时效果']);

  fireEvent.click(screen.getByRole('button', { name: '属性' }));
  expect(cardNames()).toEqual(['瞬时效果十', '独立瞬时效果']);
  fireEvent.click(screen.getByRole('button', { name: '瞬时效果' }));
  expect(cardNames()).toEqual(allNames);

  fireEvent.click(screen.getByRole('button', { name: '状态' }));
  expect(sectionNames()).toEqual(['状态']);
  expect(cardNames()).toEqual(allNames.slice(0, 5));

  rerender(<BuffGrid model={catalogModel('buffs', {})} />);
  expect(sectionNames()).toEqual([]);
  expect(cardNames()).toEqual([]);
});

it('replaces the registered catalog revision and restores the latest published data after editing', () => {
  const unregister = jest.fn();
  mockRegisterPublishedRevision.mockReturnValueOnce(unregister);
  const published = catalogModel('items', { A: { ...item, name: 'A' } }, 'v1:first');
  const updated = catalogModel('items', { B: { ...item, name: 'B' } }, 'v1:second');
  const session = installTestEditSession({ items: { C: { ...item, name: 'C' } } });
  try {
    const { rerender } = render(<ItemGrid model={published} />);
    expect(mockRegisterPublishedRevision).toHaveBeenCalledWith('items', 'v1:first');
    expect(screen.getByRole('link')).toHaveAccessibleName('查看A道具详情');

    mockEditing = true;
    rerender(<ItemGrid model={updated} />);
    expect(unregister).toHaveBeenCalledTimes(1);
    expect(mockRegisterPublishedRevision).toHaveBeenLastCalledWith('items', 'v1:second');
    expect(screen.getByRole('link')).toHaveAccessibleName('查看C道具详情');

    mockEditing = false;
    rerender(<ItemGrid model={updated} />);
    expect(screen.getByRole('link')).toHaveAccessibleName('查看B道具详情');
  } finally {
    mockEditing = false;
    clearTestEditSession(session);
  }
});

it('projects only this faction from a ready draft and restores the published grid on exit', () => {
  const session = installTestEditSession({ characters: { 汤姆: character } });
  const published = {
    汤姆: {
      id: '汤姆',
      imageUrl: character.imageUrl,
      positioningTags: [
        {
          tagName: '进攻' as const,
          level: 4 as const,
          weapon: 1 as const,
          weaponImageUrl: '/images/published.png',
        },
      ],
    },
  };
  try {
    session.updateDomain('characters', (draft) => {
      const tom = draft['汤姆']!;
      tom.catPositioningTags = [
        { tagName: '进攻', level: 4, weapon: 1, description: '', additionalDescription: '' },
      ];
      tom.skills.find((skill) => skill.type === 'weapon1')!.name = '草稿武器';
      draft['自定义'] = { ...tom, id: '自定义', catPositioningTags: [] };
      draft['自定义鼠'] = { ...characters['杰瑞']!, id: '自定义鼠' };
    });
    mockEditing = true;
    const { rerender } = render(<CharacterGrid factionId='cat' characters={published} />);
    expect(screen.getByRole('link', { name: '查看汤姆角色详情' })).toHaveAttribute(
      'href',
      '/characters/汤姆'
    );
    expect(screen.getByAltText('武器1')).toHaveAttribute(
      'src',
      '/images/catSkills/汤姆2-草稿武器.png'
    );
    expect(screen.getByRole('link', { name: '查看自定义角色详情' })).toHaveAttribute(
      'href',
      '/characters/user/' + encodeURIComponent('自定义') + '?edit=1'
    );
    expect(screen.queryByText('自定义鼠')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '汤姆' }));
    expect(screen.getByRole('status')).toHaveTextContent('没有符合条件的自定义角色');
    expect(screen.getByRole('button', { name: '导入角色' })).toBeEnabled();
    expect(screen.getByRole('button', { name: '创建角色' })).toBeEnabled();
    expect(screen.getByRole('link', { name: '查看汤姆角色详情' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '清除筛选' }));
    expect(screen.getByRole('link', { name: '查看自定义角色详情' })).toBeInTheDocument();
    mockEditing = false;
    rerender(<CharacterGrid factionId='cat' characters={published} />);
    expect(screen.getByAltText('武器1')).toHaveAttribute('src', '/images/published.png');
    expect(screen.queryByText('自定义')).not.toBeInTheDocument();
  } finally {
    mockEditing = false;
    clearTestEditSession(session);
  }
});

it('filters projected faction cards by visible tags, sorting matches by descending level', () => {
  const row = (id: string, level: 1 | 2 | 4) => ({
    id,
    imageUrl: character.imageUrl,
    positioningTags: [{ tagName: '进攻' as const, level }],
  });
  render(
    <CharacterGrid
      factionId='cat'
      characters={{ 汤姆: row('汤姆', 2), 布奇: row('布奇', 4), 托普斯: row('托普斯', 1) }}
    />
  );
  const names = () =>
    screen.getAllByRole('link', { name: /角色详情/ }).map((el) => el.getAttribute('aria-label'));
  expect(names()).toEqual(['查看汤姆角色详情', '查看布奇角色详情', '查看托普斯角色详情']);
  fireEvent.click(screen.getByRole('button', { name: '进攻' }));
  expect(names()).toEqual(['查看布奇角色详情', '查看汤姆角色详情']);
  fireEvent.click(screen.getByRole('button', { name: '汤姆' }));
  expect(names()).toEqual(['查看汤姆角色详情']);
});

/**
 * @jest-environment node
 */

import { type ComponentType, type ReactNode } from 'react';
import { renderToString } from 'react-dom/server';

import CharacterDetails from './CharacterDetails';

let mockIsEditMode = false;
let mockIsEditModeRequested = false;
let mockIsPreviewMode = false;
let mockRuntimeStatus: 'idle' | 'refreshing' | 'ready' = 'idle';
let mockDraftDomains: Record<string, Record<string, Record<string, unknown>>> | null = null;

jest.mock('next/dynamic', () => () => {
  return function LocalHistory({ names }: { names: readonly string[] }) {
    return <div data-testid='local-history'>{names.join(',')}</div>;
  };
});

jest.mock('motion/react', () => {
  return {
    AnimatePresence: ({ children }: { children: ReactNode }) => <>{children}</>,
    m: {
      button: ({ children }: { children: ReactNode }) => <button type='button'>{children}</button>,
      create: (Component: ComponentType) => Component,
    },
  };
});

jest.mock('@/data', () => ({
  characters: (() => {
    const { proxy } = jest.requireActual<typeof import('valtio')>('valtio');

    return {
      汤姆: proxy({
        id: '汤姆',
        factionId: 'cat',
        description: 'test description',
        imageUrl: '/test-character.png',
        createDate: '2026.1.1',
        aliases: [],
        skills: [],
        knowledgeCardGroups: [],
        catPositioningTags: [],
        EnglishName: 'Tom',
      }),
    };
  })(),
}));

jest.mock('@/context/EditModeContext', () => ({
  EditModeContext: ({ children }: { children: ReactNode }) => <>{children}</>,
  useEditMode: () => ({
    isEditMode: mockIsEditMode,
    isEditModeRequested: mockIsEditModeRequested,
    isPreviewMode: mockIsPreviewMode,
    runtimeStatus: mockRuntimeStatus,
  }),
}));

jest.mock('@/hooks/useEditableGameData', () => ({
  useEditableDomain: (
    entityType: string,
    fallback: unknown,
    projectDraft?: (data: unknown) => unknown
  ) => {
    const draft = mockDraftDomains?.[entityType];
    if (!mockIsEditModeRequested || mockRuntimeStatus !== 'ready' || !draft)
      return [fallback, jest.fn()];
    return [projectDraft ? projectDraft(draft) : draft, jest.fn()];
  },
  useEditableEntity: ({ entityId }: { entityId: string }, fallback: unknown) => [
    mockIsEditModeRequested && mockRuntimeStatus === 'ready'
      ? (mockDraftDomains?.characters?.[entityId] ?? fallback)
      : fallback,
    jest.fn(),
  ],
}));

jest.mock('@/hooks/useLocalEditEntity', () => ({
  useLocalCharacter: () => ({ characterId: '汤姆' }),
}));

jest.mock('@/hooks/useMediaQuery', () => ({
  useMobile: () => false,
}));

jest.mock('@/components/Image', () => ({
  __esModule: true,
  default: ({ alt }: { alt: string }) => <span>{alt}</span>,
}));

jest.mock('@/components/ui/Card', () => ({
  __esModule: true,
  default: ({ children }: { children: ReactNode }) => <section>{children}</section>,
}));

jest.mock('@/components/ui/CollapseCard', () => ({
  __esModule: true,
  default: ({ children }: { children: ReactNode }) => <section>{children}</section>,
}));

jest.mock('./CharacterNavigationButtons', () => ({
  __esModule: true,
  default: () => <nav />,
}));

jest.mock('@/components/ui/DiscussButton', () => ({
  __esModule: true,
  default: ({ className }: { className?: string }) => (
    <a data-discuss-class={className ?? ''}>讨论</a>
  ),
}));

jest.mock('@/components/ui/EditButton', () => ({
  __esModule: true,
  default: () => <button type='button'>编辑</button>,
}));

jest.mock('@/components/icons/CommonIcons', () => ({
  ChatBubbleIcon: () => <span />,
  ChevronDownIcon: () => <span />,
  CloseIcon: () => <span />,
  PlusIcon: () => <span />,
}));

jest.mock('@/components/ui/editable', () => ({
  editable: () => ({
    p: ({ initialValue }: { initialValue: string }) => <p>{initialValue}</p>,
    span: ({ initialValue }: { initialValue: string }) => <span>{initialValue}</span>,
  }),
}));

jest.mock('@/features/shared/components/SingleItemTraitsText', () => ({
  __esModule: true,
  default: () => <div>traits-text</div>,
}));

jest.mock('@/features/shared/components/SingleItemWikiHistoryDisplay', () => ({
  __esModule: true,
  default: () => <div />,
}));

jest.mock('@/features/shared/traits/filterTraitsBySingleItem', () => ({
  filterTraitsBySingleItem: () => [],
}));

jest.mock('./info-displays/CharacterHistoryDisplay', () => ({
  __esModule: true,
  default: () => <div data-testid='published-game-history' />,
}));

jest.mock('./character-relations/CharacterRelationDisplay', () => ({
  __esModule: true,
  default: () => <div />,
}));

jest.mock('./sections/CharacterSection', () => ({
  __esModule: true,
  default: ({ children }: { children: ReactNode }) => <section>{children}</section>,
}));

jest.mock('./sections/CharacterSectionIndex', () => ({
  __esModule: true,
  default: () => <div />,
}));

jest.mock('./info-displays/ContentWriterDisplay', () => ({
  __esModule: true,
  default: () => <div />,
}));

jest.mock('./info-displays/CreateDateDisplay', () => ({
  __esModule: true,
  default: () => <div />,
}));

jest.mock('./knowledge-cards/KnowledgeCardManager', () => ({
  __esModule: true,
  default: () => <div />,
}));

jest.mock('./positioning-tags/PositioningTagsSection', () => ({
  __esModule: true,
  default: ({ tags }: { tags: readonly string[] }) => (
    <div data-testid='positioning-tags'>{tags.join(',')}</div>
  ),
}));

jest.mock('./skills/SkillAllocationSection', () => ({
  __esModule: true,
  default: () => <div />,
}));

jest.mock('./skills/SkillCard', () => ({
  __esModule: true,
  default: function SkillFixture({ characterId }: { characterId: string }) {
    const { usePublishedCharacter } = jest.requireActual<
      typeof import('./PublishedCharacterContext')
    >('./PublishedCharacterContext');
    const owner = usePublishedCharacter(characterId);
    return <div data-skill-owner={characterId}>{owner.skills[0]?.name}</div>;
  },
}));

jest.mock('./skills/SpecialSkillsSection', () => ({
  __esModule: true,
  default: () => <div />,
}));

jest.mock('./useCharacterActions', () => ({
  useCharacterActions: () => ({
    addSecondWeapon: jest.fn(),
    exportCharacter: jest.fn(),
  }),
}));

jest.mock('./info-displays/WinRatesDisplay', () => ({
  __esModule: true,
  default: () => <div />,
}));

describe('CharacterDetails', () => {
  const character = {
    id: '汤姆',
    factionId: 'cat' as const,
    description: 'published description',
    imageUrl: '/test-character.png',
    createDate: '2026.1.1',
    aliases: [],
    skills: [],
    knowledgeCardGroups: [],
    catPositioningTags: [],
    EnglishName: 'Tom',
  };

  beforeEach(() => {
    mockIsEditMode = false;
    mockIsEditModeRequested = false;
    mockIsPreviewMode = false;
    mockRuntimeStatus = 'idle';
    mockDraftDomains = {
      characters: {
        汤姆: {
          ...character,
          description: 'draft description',
          catPositioningTags: ['draft positioning tag'],
        },
      },
    };
  });

  it('should render on the server without accessing document for the portal target', () => {
    expect(() => renderToString(<CharacterDetails character={character} />)).not.toThrow();
  });

  it('uses supplied history, including an empty result, without loading local history', () => {
    const html = renderToString(<CharacterDetails character={character} gameHistory={[]} />);
    expect(html).toContain('published-game-history');
    expect(html).not.toContain('local-history');
  });

  it('keeps supplied history for unrelated draft edits but switches when aliases change', () => {
    mockIsEditModeRequested = true;
    mockRuntimeStatus = 'ready';
    const renderHistory = () =>
      renderToString(<CharacterDetails character={character} gameHistory={[]} />);
    expect(renderHistory()).toContain('published-game-history');
    mockDraftDomains!.characters!.汤姆!.aliases = ['剑客杰瑞'];
    const html = renderHistory();
    expect(html).not.toContain('published-game-history');
    expect(html).toContain('local-history');
    expect(html).toContain('汤姆,剑客杰瑞');
  });

  it('uses local history when the server has not supplied entries', () => {
    const html = renderToString(<CharacterDetails character={character} />);
    expect(html).toContain('local-history');
    expect(html).not.toContain('published-game-history');
  });

  it('should hide own traits and reverse cards when their counts are zero', () => {
    const html = renderToString(<CharacterDetails character={character} />);

    expect(html).not.toContain('traits-text');
    expect(html).not.toContain('reverse-card');
  });

  it('keeps the discuss button fully rounded when edit mode hides the edit button', () => {
    mockIsEditMode = true;
    mockIsEditModeRequested = true;
    mockRuntimeStatus = 'ready';

    const html = renderToString(<CharacterDetails character={character} />);

    expect(html).toContain('data-discuss-class=""');
    expect(html).not.toContain('rounded-r-none');
    expect(html).not.toContain('>编辑<');
  });

  it('renders published character data outside edit mode', () => {
    const html = renderToString(<CharacterDetails character={character} />);

    expect(html).toContain('published description');
    expect(html).not.toContain('draft description');
    expect(html).not.toContain('draft positioning tag');
  });

  it('renders draft character data while editing', () => {
    mockIsEditMode = true;
    mockIsEditModeRequested = true;
    mockRuntimeStatus = 'ready';

    const html = renderToString(<CharacterDetails character={character} />);

    expect(html).toContain('draft description');
    expect(html).toContain('draft positioning tag');
  });

  it('offers permitted inferred traits and keeps saved incompatible traits available for removal', () => {
    mockIsEditMode = mockIsEditModeRequested = true;
    mockRuntimeStatus = 'ready';
    const render = () => renderToString(<CharacterDetails character={character} />);
    expect(render()).toContain('aria-label="角色关系标签怕拉扯"');
    expect(render()).not.toContain('aria-label="角色关系标签拉扯"');
    mockDraftDomains!.characters!.汤姆!.counterTags = ['拉扯'];
    expect(render()).toContain('aria-label="角色关系标签拉扯"');
    expect(mockDraftDomains!.characters!.汤姆!.counterTags).toEqual(['拉扯']);
  });

  it('keeps the route owner for skill cards when the draft display ID changes', () => {
    mockIsEditMode = mockIsEditModeRequested = true;
    mockRuntimeStatus = 'ready';
    const skill = { name: '公开技能', id: 'owner-skill', type: 'active' as const, skillLevels: [] };
    const published = { ...character, id: '公开显示名', skills: [skill] };
    mockDraftDomains!.characters!.汤姆 = { ...published, id: '新草稿名' };
    const html = renderToString(<CharacterDetails character={published} />);
    expect(html).toContain('data-skill-owner="汤姆">公开技能');
  });

  it('renders a consistent draft without edit controls while previewing', () => {
    mockIsEditModeRequested = true;
    mockIsPreviewMode = true;
    mockRuntimeStatus = 'ready';

    const html = renderToString(<CharacterDetails character={character} />);

    expect(html).toContain('draft description');
    expect(html).toContain('draft positioning tag');
    expect(html).not.toContain('published description');
    expect(html).not.toContain('aria-label="添加第二武器"');
  });

  it('renders published character data while the runtime is refreshing', () => {
    mockIsEditModeRequested = true;
    mockRuntimeStatus = 'refreshing';

    const html = renderToString(<CharacterDetails character={character} />);

    expect(html).toContain('published description');
    expect(html).not.toContain('draft description');
    expect(html).not.toContain('draft positioning tag');
  });
});

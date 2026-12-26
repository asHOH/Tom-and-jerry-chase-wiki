import { type ReactNode } from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';

import { createApprovedActionSnapshotFromRows } from '@/lib/gameData/published/approvedActionSnapshot';
import { getApprovedActionSnapshot } from '@/lib/gameData/published/getApprovedActionSnapshot';
import { getPublishedDomainReadModel } from '@/lib/gameData/published/publishedSnapshot';
import { hasSupabasePublicConfig } from '@/lib/supabase/config';
import { useLocalCharacter } from '@/hooks/useLocalEditEntity';
import { EditModeContext } from '@/context/EditModeContext';
import { characters } from '@/data/static';
import { CharacterDetails } from '@/features/characters/components/character-detail';
import { getCharacterRelation } from '@/features/characters/utils/relationReadModel';
import { clearTestEditSession, installTestEditSession } from '@/testUtils/editRuntime';

import CharacterPage from './page';

jest.mock('server-only', () => ({}), { virtual: true });
jest.mock('next/cache', () => ({ unstable_cache: (read: unknown) => read }));
jest.mock('@/lib/gameData/published/buildIdentity', () => ({ PRODUCTION_BUILD_IDENTITY: 'test' }));
jest.mock('@/lib/gameData/published/getApprovedActionSnapshot', () => ({
  getApprovedActionSnapshot: jest.fn(),
}));
jest.mock('@/lib/gameData/publicActions', () => ({
  fetchPublicGameDataActionHistory: async () => [],
}));
jest.mock('@/lib/supabase/buildSourceGuard', () => ({
  getBuildGameDataArtifactPath: () => undefined,
}));
jest.mock('@/lib/supabase/config', () => ({ hasSupabasePublicConfig: jest.fn() }));
jest.mock('@/lib/gameData/contentWriters', () => ({
  getContentWritersForCharacter: async () => ({ writers: [], editors: [] }),
}));
jest.mock('@/features/articles/utils/docs', () => ({ getTutorialPage: async () => null }));
jest.mock('@/lib/articles/serverQueries', () => ({
  getEmbeddedArticlesForCharacter: async () => [],
}));
jest.mock('./CharacterArticle', () => () => null);
jest.mock('./CharacterDocs', () => () => null);
jest.mock('@/components/StructuredData', () => () => null);
jest.mock('@/hooks/useMediaQuery', () => ({ useMobile: () => false }));

jest.mock('@/hooks/useLocalEditEntity', () => ({ useLocalCharacter: jest.fn() }));
jest.mock('@/hooks/useNavigation', () => ({ useNavigation: () => ({ navigate: jest.fn() }) }));
jest.mock('@/hooks/useSearchParamEditMode', () => ({ useSearchParamEditMode: () => ({}) }));
jest.mock('@/hooks/useKeyboardNavigation', () => ({ useKeyboardNavigation: jest.fn() }));
jest.mock('@/hooks/useContributionSubmissionFeedback', () => ({
  useContributionSubmissionFeedback: jest.fn(),
}));
jest.mock('@/hooks/usePageEditMode', () => ({
  usePageEditMode: () => ({ getActionCount: () => 0 }),
}));
jest.mock('@/context/ToastContext', () => ({ useToast: () => ({}) }));
jest.mock('@/lib/scheduleBackgroundPreparation', () => ({
  scheduleBackgroundPreparation: jest.fn(),
}));
jest.mock('@/components/ui/PreparedEditModeToolbar', () => () => null);
jest.mock('@/components/ui/editable', () => ({
  editable: () => ({ span: ({ initialValue }: { initialValue: string }) => initialValue }),
}));
jest.mock('@/context/PendingActionAwarenessContext', () => ({
  ...jest.requireActual('@/context/PendingActionAwarenessContext'),
  usePendingActionAwarenessSource: () => ({ targets: [] }),
}));
jest.mock('@/components/ui/Card', () => () => null);
jest.mock('@/components/Image', () => () => null);
jest.mock('@/features/characters/components/character-detail/skills/SkillCard', () => () => null);
jest.mock(
  '@/features/characters/components/character-detail/skills/SkillAllocationSection',
  () => () => null
);
jest.mock(
  '@/features/characters/components/character-detail/knowledge-cards/KnowledgeCardManager',
  () => () => null
);
jest.mock('@/features/shared/traits/filterTraitsBySingleItem', () => ({
  filterTraitsBySingleItem: () => [],
}));
jest.mock('@/features/shared/detail-view/RouteReferenceCard', () => ({
  useRouteReferenceCard: () => null,
}));
jest.mock(
  '@/features/shared/components/TextWithHoverTooltips',
  () =>
    ({ text }: { text: string }) =>
      text
);

const owner = '图多盖洛';
const other = '泰菲';
const edited = { kind: 'counters', description: '公开的关系说明', isMinor: false } as const;

function publishPair(value: typeof edited | null) {
  jest.mocked(getApprovedActionSnapshot).mockResolvedValue(
    createApprovedActionSnapshotFromRows([
      {
        id: 'shared-pair',
        entity_type: 'characters',
        created_at: '2026-12-25T00:00:00Z',
        created_by: null,
        reviewed_at: null,
        message: null,
        status: 'pending',
        entry: { op: 'set', path: `${owner}.characterRelationOverrides.${other}`, newValue: value },
      },
    ])
  );
}

type Mode = 'public' | 'refreshing' | 'preview' | 'edit';

function withMode(page: ReactNode, mode: Mode = 'public') {
  const ready = mode === 'edit' || mode === 'preview';
  return (
    <EditModeContext
      value={{
        isEditMode: ready,
        isEditModeRequested: mode !== 'public',
        isPreviewMode: mode === 'preview',
        isLoading: mode === 'refreshing',
        runtimeStatus: mode === 'refreshing' ? 'refreshing' : ready ? 'ready' : 'idle',
        setIsPreviewMode: jest.fn(),
      }}
    >
      {page}
    </EditModeContext>
  );
}

async function readPage(id: string) {
  jest.mocked(useLocalCharacter).mockReturnValue({ characterId: id });
  return CharacterPage({ params: Promise.resolve({ characterId: encodeURIComponent(id) }) });
}

it.each([
  [owner, other, 'counters', true],
  [other, owner, 'counteredBy', false],
] as const)(
  'renders edits and suppressions from the matrix roster on the %s page',
  async (id, target, kind, configured) => {
    jest.mocked(hasSupabasePublicConfig).mockReturnValue(configured);
    publishPair(edited);
    const { data } = await getPublishedDomainReadModel('characters');
    const matrixItem = getCharacterRelation(data, id)[kind].find((item) => item.id === target);
    expect(matrixItem?.description).toBe(edited.description);
    const { rerender } = render(withMode(await readPage(id)));
    expect(screen.getByLabelText(`选择角色 ${target}`)).toHaveTextContent(edited.description);

    publishPair(null);
    const suppressed = await getPublishedDomainReadModel('characters');
    expect(getCharacterRelation(suppressed.data, id)[kind].some((item) => item.id === target)).toBe(
      false
    );
    rerender(withMode(await readPage(id)));
    expect(screen.queryByLabelText(`选择角色 ${target}`)).not.toBeInTheDocument();
  }
);

it('omits both the section and its index link when the published projection is empty', () => {
  jest.mocked(useLocalCharacter).mockReturnValue({ characterId: other });
  const detail = (relations: ReturnType<typeof getCharacterRelation>) =>
    withMode(<CharacterDetails character={characters[other]!} publishedRelations={relations} />);
  const { rerender } = render(detail(getCharacterRelation(characters, other)));
  const index = within(screen.getByRole('navigation', { name: '角色详情索引' }));
  const name = '克制/协作关系';
  expect(index.getByRole('link', { name })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name })).toBeInTheDocument();
  rerender(detail(getCharacterRelation({}, other)));
  expect(index.queryByRole('link', { name })).not.toBeInTheDocument();
  expect(screen.queryByRole('heading', { name })).not.toBeInTheDocument();
});

it('follows edits on the other endpoint in preview and returns to published rows outside a ready session', async () => {
  publishPair(edited);
  const { data } = await getPublishedDomainReadModel('characters');
  const session = installTestEditSession({ characters: data });
  try {
    const page = await readPage(other);
    const { rerender } = render(withMode(page, 'preview'));
    const relation = () => screen.getByLabelText(`选择角色 ${owner}`);
    expect(relation()).toHaveTextContent(edited.description);
    await act(async () =>
      session.updateEntity({ entityType: 'characters', entityId: owner }, (character) => {
        character.characterRelationOverrides![other] = {
          ...edited,
          description: '草稿中的关系说明',
        };
      })
    );
    expect(relation()).toHaveTextContent('草稿中的关系说明');
    rerender(withMode(page, 'edit'));
    fireEvent.click(screen.getByLabelText(`切换${owner}的关系为次要`));
    expect(
      session.readDomain('characters')[owner]?.characterRelationOverrides?.[other]?.isMinor
    ).toBe(true);
    rerender(withMode(page, 'preview'));
    expect(relation()).toHaveTextContent('(次要)');
    rerender(withMode(page, 'refreshing'));
    expect(relation()).toHaveTextContent(edited.description);
    rerender(withMode(page));
    expect(relation()).toHaveTextContent(edited.description);
  } finally {
    act(() => clearTestEditSession(session));
  }
});

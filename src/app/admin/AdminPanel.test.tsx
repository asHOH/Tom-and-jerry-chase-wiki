import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import useSWR, { useSWRConfig } from 'swr';

import type { BlockedUserSummary } from '@/lib/blocks/types';
import type { PendingGameDataAction } from '@/features/admin/components/GameDataActionModerationPanel';

import AdminPanel from './AdminPanel';

jest.mock('swr');
jest.mock('@/lib/supabase/browserClient', () => ({
  getOptionalSupabaseBrowserClient: () => undefined,
}));
const mutateCache = jest.fn().mockResolvedValue([]);

let currentSearchParams = new URLSearchParams();

jest.mock('next/navigation', () => ({
  useSearchParams: () => currentSearchParams,
}));

const mockUseSWR = useSWR as jest.MockedFunction<typeof useSWR>;
const mockModerationPanel = jest.fn();
const mockUserManagement = jest.fn();

let currentProfile: 'contributor' | 'reviewer' | 'coordinator' | null = null;
let mockBlockSummary: BlockedUserSummary[] = [];
let permissionOverrides: ReadonlySet<string> | null = null;
const originalFetch = global.fetch;

jest.mock('@/lib/auth/PermissionProvider', () => {
  const actual = jest.requireActual('@/lib/auth/permissions');
  const fixtures = jest.requireActual('@/testUtils/permissionFixtures');
  return {
    usePermissions: () => {
      const grants = fixtures.permissionGrantsForProfile(currentProfile);
      return {
        grants,
        has: (permission: string) =>
          permissionOverrides?.has(permission) ?? actual.hasPermission(grants, permission),
        can: (permission: string, context?: unknown) =>
          actual.canAccess(grants, permission, context),
        canAll: (permission: string, contexts: unknown[]) =>
          actual.canAccessAll(grants, permission, contexts),
      };
    },
  };
});

jest.mock('@/hooks/useUser', () => ({
  useUser: () => ({ blockSummary: mockBlockSummary }),
}));

jest.mock('@/context/ToastContext', () => ({
  useToast: () => ({
    success: jest.fn(),
    error: jest.fn(),
  }),
}));

jest.mock('@/features/admin/components/CategoryManagement', () => {
  return function MockCategoryManagement() {
    return <div>Category Management</div>;
  };
});

jest.mock('@/features/admin/components/UserManagement', () => {
  return function MockUserManagement(props: unknown) {
    mockUserManagement(props);
    return <div>User Management</div>;
  };
});

jest.mock('@/features/admin/components/NoticeManagement', () => {
  return function MockNoticeManagement() {
    return (
      <div>
        Notice Management
        <input aria-label='公告标题' />
      </div>
    );
  };
});

jest.mock('@/features/admin/components/GameDataActionModerationPanel', () => ({
  __esModule: true,
  default: function MockGameDataActionModerationPanel(props: {
    canApproveActions?: boolean;
    canRejectActions?: boolean;
    canRevokeActions?: boolean;
    actionStatus?: 'pending' | 'approved' | 'rejected' | 'synced' | 'revoked' | 'all';
    onActionStatusChange?: (
      status: 'pending' | 'approved' | 'rejected' | 'synced' | 'revoked' | 'all'
    ) => void;
    actionEntityType?: string | null;
    onActionEntityTypeChange?: (entityType: 'characters' | null) => void;
    actionId?: string | null;
    onActionIdChange?: (actionId: string | null) => void;
    pendingActions: PendingGameDataAction[];
    currentPage?: number;
    totalPages?: number;
    isPageLoading?: boolean;
    onFirstPage?: () => void;
    onNextPage?: () => void;
    onPreviousPage?: () => void;
    onLastPage?: () => void;
    pageKey?: string;
    mutatePendingActions: () => Promise<unknown> | unknown;
  }) {
    mockModerationPanel(props);
    return (
      <div data-testid='moderation-panel'>
        Moderation Panel
        <button onClick={() => props.onActionStatusChange?.('approved')}>加载已批准改动</button>
        <button onClick={() => props.onActionEntityTypeChange?.('characters')}>筛选角色</button>
        <button onClick={() => props.onActionIdChange?.('action-1')}>查找改动</button>
        <button onClick={() => void props.mutatePendingActions()}>刷新改动</button>
        <button onClick={props.onFirstPage}>首页</button>
        <button onClick={props.onPreviousPage}>上一页</button>
        <button onClick={props.onNextPage}>下一页</button>
        <button onClick={props.onLastPage}>尾页</button>
      </div>
    );
  },
}));

const samplePendingActions: PendingGameDataAction[] = [
  {
    action_id: 'action-1',
    entity_type: 'characters',
    status: 'pending',
    created_by: 'user-2',
    created_by_nickname: 'Alice',
    created_at: '2026-04-05T08:00:00.000Z',
    message: '',
    reviewed_at: '',
    reviewed_by: '',
    reviewed_by_nickname: '',
    rejection_reason: '',
    is_public: false,
  },
];

const mutateUsers = jest.fn();
const mutateCategories = jest.fn();
const mutatePendingActions = jest.fn().mockResolvedValue(undefined);

const createSWRResponse = <T,>(data: T, mutate: jest.Mock, error?: unknown) =>
  ({
    data,
    error,
    isLoading: data === undefined && !error,
    isValidating: data === undefined && !error,
    mutate,
  }) as never;

const renderAdminPanel = (profile: 'Contributor' | 'Reviewer' | 'Coordinator' | null) => {
  currentProfile = profile?.toLowerCase() as typeof currentProfile;
  return render(<AdminPanel />);
};

describe('AdminPanel', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(useSWRConfig).mockReturnValue({ mutate: mutateCache } as never);
    currentProfile = null;
    mockBlockSummary = [];
    permissionOverrides = null;
    currentSearchParams = new URLSearchParams();

    mockUseSWR.mockImplementation((key) => {
      if (key === 'admin-users' || key === 'admin-users-with-groups') {
        return createSWRResponse([], mutateUsers);
      }

      if (key === 'categories') {
        return createSWRResponse([], mutateCategories);
      }

      if (Array.isArray(key) && key[0] === 'game-data-actions-admin') {
        return createSWRResponse(
          {
            submissions: samplePendingActions,
            currentPage: 1,
            totalPages: 1,
            totalCount: 1,
          },
          mutatePendingActions
        );
      }

      return createSWRResponse([], jest.fn());
    });
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it.each([
    ['users', 'admin-users', 'user.read', '用户列表'],
    ['groups', 'permission-groups', 'group.manage', '用户组'],
    ['categories', 'categories', 'category.update', '分类列表'],
    ['blocks', 'admin-blocks', 'block.view', '封禁记录'],
    ['notices', 'admin-notices', 'notice.manage', '公告列表'],
  ])(
    'distinguishes loading from failure and retries the active %s request',
    (tab, key, permission, label) => {
      permissionOverrides = new Set([permission]);
      currentSearchParams = new URLSearchParams({ tab });
      const retry = jest.fn();
      let error: Error | undefined = undefined;
      mockUseSWR.mockImplementation((requestKey) =>
        requestKey === key
          ? createSWRResponse(undefined, retry, error)
          : createSWRResponse(undefined, jest.fn())
      );
      const { rerender } = renderAdminPanel(null);
      expect(screen.getByRole('status')).toHaveTextContent(`正在加载${label}`);
      error = new Error('offline');
      rerender(<AdminPanel />);
      expect(screen.getByRole('alert')).toHaveTextContent(`${label}加载失败`);
      expect(screen.queryByRole('status')).not.toBeInTheDocument();
      expect(screen.queryByText(/暂无活动封禁|暂无用户组|Management/)).not.toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: '重试' }));
      expect(retry).toHaveBeenCalledTimes(1);
    }
  );

  it('shows a successful empty notice list and keeps its form mounted if a refresh fails', () => {
    permissionOverrides = new Set(['notice.manage']);
    let error: Error | undefined = undefined;
    mockUseSWR.mockImplementation((key) =>
      key === 'admin-notices'
        ? createSWRResponse({ notices: [] }, jest.fn(), error)
        : createSWRResponse(undefined, jest.fn())
    );
    const { rerender } = renderAdminPanel(null);
    const title = screen.getByLabelText('公告标题');
    fireEvent.change(title, { target: { value: '草稿' } });
    error = new Error('offline');
    rerender(<AdminPanel />);
    expect(screen.getByRole('status')).toHaveTextContent('公告列表刷新失败');
    expect(screen.getByLabelText('公告标题')).toHaveValue('草稿');
  });

  it('keeps users visible without enabling assignment when the group request fails', () => {
    permissionOverrides = new Set(['group.assign']);
    currentSearchParams = new URLSearchParams('tab=users');
    const retryGroups = jest.fn();
    const users = [{ id: '1', nickname: 'Alice', groupIds: ['g'] }];
    mockUseSWR.mockImplementation((key) =>
      key === 'permission-groups'
        ? createSWRResponse(undefined, retryGroups, new Error('offline'))
        : createSWRResponse(users, jest.fn())
    );
    const { rerender } = renderAdminPanel(null);
    expect(screen.getByRole('alert')).toHaveTextContent('用户组加载失败');
    expect(mockUserManagement).toHaveBeenLastCalledWith(
      expect.objectContaining({
        users,
        groups: undefined,
        canViewGroups: true,
        canAssignGroups: false,
      })
    );
    fireEvent.click(screen.getByRole('button', { name: '重试' }));
    expect(retryGroups).toHaveBeenCalledTimes(1);
    permissionOverrides = new Set(['user.read']);
    rerender(<AdminPanel />);
    expect(mockUseSWR).toHaveBeenCalledWith('admin-users', expect.any(Function));
    expect(mockUserManagement).toHaveBeenLastCalledWith(
      expect.objectContaining({ groups: undefined, canViewGroups: false, canAssignGroups: false })
    );
    expect(screen.getByText('User Management')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('renders the action moderation tab by default for reviewers without user access', () => {
    renderAdminPanel('Reviewer');

    expect(screen.getByTestId('moderation-panel')).toBeInTheDocument();
    expect(screen.queryByText('Category Management')).not.toBeInTheDocument();
    expect(screen.queryByText('User Management')).not.toBeInTheDocument();
    expect(mockModerationPanel).toHaveBeenCalled();

    expect(mockUseSWR.mock.calls.slice(0, 6)).toEqual([
      [null, expect.any(Function)],
      ['categories', expect.any(Function)],
      [null, expect.any(Function)],
      [null, expect.any(Function)],
      ['admin-notices', expect.any(Function)],
      [
        ['game-data-actions-admin', 'pending', null, null, 1, expect.any(String)],
        expect.any(Function),
        {
          revalidateOnFocus: false,
          revalidateOnReconnect: false,
          revalidateIfStale: false,
          shouldRetryOnError: false,
        },
      ],
    ]);
  });

  it('renders coordinator-only user management and wires the moderation panel props on tab switch', () => {
    renderAdminPanel('Coordinator');

    expect(screen.getByTestId('moderation-panel')).toBeInTheDocument();
    expect(screen.queryByText('Category Management')).not.toBeInTheDocument();
    expect(screen.queryByText('User Management')).not.toBeInTheDocument();
    expect(mockUseSWR.mock.calls.slice(0, 6)).toEqual([
      ['admin-users-with-groups', expect.any(Function)],
      ['categories', expect.any(Function)],
      ['permission-groups', expect.any(Function)],
      [null, expect.any(Function)],
      ['admin-notices', expect.any(Function)],
      [
        ['game-data-actions-admin', 'pending', null, null, 1, expect.any(String)],
        expect.any(Function),
        {
          revalidateOnFocus: false,
          revalidateOnReconnect: false,
          revalidateIfStale: false,
          shouldRetryOnError: false,
        },
      ],
    ]);

    const [usersTab, , categoriesTab, actionsTab] = screen.getAllByRole('button');

    fireEvent.click(usersTab!);
    expect(screen.getByText('User Management')).toBeInTheDocument();
    expect(screen.queryByText('Category Management')).not.toBeInTheDocument();

    fireEvent.click(categoriesTab!);
    expect(screen.getByText('Category Management')).toBeInTheDocument();

    fireEvent.click(actionsTab!);

    expect(screen.getByTestId('moderation-panel')).toBeInTheDocument();
    expect(mockModerationPanel).toHaveBeenCalled();
    expect(mockModerationPanel.mock.calls.at(-1)?.[0]).toEqual({
      canApproveActions: true,
      canRejectActions: true,
      canRevokeActions: true,
      actionStatus: 'pending',
      onActionStatusChange: expect.any(Function),
      actionEntityType: null,
      onActionEntityTypeChange: expect.any(Function),
      actionId: null,
      onActionIdChange: expect.any(Function),
      pendingActions: samplePendingActions,
      currentPage: 1,
      totalPages: 1,
      isPageLoading: false,
      hasPageError: false,
      onFirstPage: expect.any(Function),
      onNextPage: expect.any(Function),
      onPreviousPage: expect.any(Function),
      onLastPage: expect.any(Function),
      pageKey: 'pending:::1',
      mutatePendingActions: expect.any(Function),
    });
    expect(mockUseSWR).toHaveBeenCalledWith(
      ['game-data-actions-admin', 'pending', null, null, 1, expect.any(String)],
      expect.any(Function),
      {
        revalidateOnFocus: false,
        revalidateOnReconnect: false,
        revalidateIfStale: false,
        shouldRetryOnError: false,
      }
    );

    fireEvent.click(screen.getByRole('button', { name: '加载已批准改动' }));

    expect(mockUseSWR).toHaveBeenCalledWith(
      ['game-data-actions-admin', 'approved', null, null, 1, expect.any(String)],
      expect.any(Function),
      {
        revalidateOnFocus: false,
        revalidateOnReconnect: false,
        revalidateIfStale: false,
        shouldRetryOnError: false,
      }
    );
  });

  it('uses the selected status in the action-list request', async () => {
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ submissions: [], currentPage: 0, totalPages: 0, totalCount: 0 }),
    } as Response);
    global.fetch = fetchMock;
    renderAdminPanel('Coordinator');

    fireEvent.click(screen.getByRole('button', { name: /改动审核/ }));
    fireEvent.click(screen.getByRole('button', { name: '加载已批准改动' }));

    const swrCall = [...mockUseSWR.mock.calls]
      .reverse()
      .find(
        ([key]) =>
          Array.isArray(key) && key[0] === 'game-data-actions-admin' && key[1] === 'approved'
      );
    if (!swrCall) throw new Error('Expected approved action-list SWR call');

    const fetcher = swrCall[1] as unknown as (key: readonly unknown[]) => Promise<unknown>;
    await fetcher(swrCall[0] as readonly unknown[]);

    expect(fetchMock).toHaveBeenCalledWith('/api/game-data-actions/admin?status=approved&page=1');
  });

  it('navigates by page number and resets to page one when a filter changes', () => {
    mockUseSWR.mockImplementation((key) => {
      if (Array.isArray(key) && key[0] === 'game-data-actions-admin') {
        const page = key[4] as number;
        return createSWRResponse(
          {
            submissions: samplePendingActions,
            currentPage: page,
            totalPages: 4,
            totalCount: 151,
          },
          mutatePendingActions
        );
      }
      return createSWRResponse([], jest.fn());
    });
    renderAdminPanel('Coordinator');

    fireEvent.click(screen.getByRole('button', { name: /改动审核/ }));
    fireEvent.click(screen.getByRole('button', { name: '下一页' }));
    expect(mockUseSWR).toHaveBeenCalledWith(
      ['game-data-actions-admin', 'pending', null, null, 2, expect.any(String)],
      expect.any(Function),
      {
        revalidateOnFocus: false,
        revalidateOnReconnect: false,
        revalidateIfStale: false,
        shouldRetryOnError: false,
      }
    );

    fireEvent.click(screen.getByRole('button', { name: '尾页' }));
    expect(mockUseSWR).toHaveBeenCalledWith(
      ['game-data-actions-admin', 'pending', null, null, 4, expect.any(String)],
      expect.any(Function),
      {
        revalidateOnFocus: false,
        revalidateOnReconnect: false,
        revalidateIfStale: false,
        shouldRetryOnError: false,
      }
    );

    fireEvent.click(screen.getByRole('button', { name: '加载已批准改动' }));
    expect(mockUseSWR).toHaveBeenCalledWith(
      ['game-data-actions-admin', 'approved', null, null, 1, expect.any(String)],
      expect.any(Function),
      {
        revalidateOnFocus: false,
        revalidateOnReconnect: false,
        revalidateIfStale: false,
        shouldRetryOnError: false,
      }
    );
  });

  it('preserves filters across tabs and resets pages and cached counts when refreshed', () => {
    mockUseSWR.mockImplementation((key) => {
      if (Array.isArray(key) && key[0] === 'game-data-actions-admin') {
        return createSWRResponse(
          {
            submissions: samplePendingActions,
            currentPage: key[4],
            totalPages: 4,
            totalCount: 151,
          },
          mutatePendingActions
        );
      }
      return createSWRResponse([], jest.fn());
    });
    renderAdminPanel('Coordinator');
    const actionsTab = screen.getByRole('button', { name: /改动审核/ });
    expect(actionsTab).toHaveTextContent('151');

    fireEvent.click(screen.getByRole('button', { name: '尾页' }));
    fireEvent.click(screen.getByRole('button', { name: '筛选角色' }));
    expect(mockModerationPanel.mock.calls.at(-1)?.[0]).toEqual(
      expect.objectContaining({ pageKey: 'pending:characters::1' })
    );
    fireEvent.click(screen.getByRole('button', { name: '尾页' }));
    fireEvent.click(screen.getByRole('button', { name: '查找改动' }));
    expect(mockModerationPanel.mock.calls.at(-1)?.[0]).toEqual(
      expect.objectContaining({ pageKey: 'pending:characters:action-1:1' })
    );
    fireEvent.click(screen.getByRole('button', { name: '下一页' }));
    fireEvent.click(screen.getByRole('button', { name: '分类管理' }));
    fireEvent.click(actionsTab);
    expect(mockModerationPanel.mock.calls.at(-1)?.[0]).toEqual(
      expect.objectContaining({ pageKey: 'pending:characters:action-1:2' })
    );

    const previousKey = mockUseSWR.mock.calls.findLast(
      ([key]) => Array.isArray(key) && key[0] === 'game-data-actions-admin'
    )?.[0];
    fireEvent.click(screen.getByRole('button', { name: '刷新改动' }));
    expect(actionsTab).not.toHaveTextContent('151');
    const refreshedKey = mockUseSWR.mock.calls.findLast(
      ([key]) => Array.isArray(key) && key[0] === 'game-data-actions-admin'
    )?.[0];
    expect(refreshedKey).not.toEqual(previousKey);
    expect(mockModerationPanel.mock.calls.at(-1)?.[0]).toEqual(
      expect.objectContaining({ pageKey: 'pending:characters:action-1:2' })
    );
  });

  it('clamps to the new last page when refreshed totals shrink', async () => {
    mockUseSWR.mockImplementation((key) => {
      if (Array.isArray(key) && key[0] === 'game-data-actions-admin') {
        const page = key[4] as number;
        return createSWRResponse(
          {
            submissions: page === 1 ? samplePendingActions : [],
            currentPage: page,
            totalPages: page === 1 ? 2 : 1,
            totalCount: 50,
          },
          mutatePendingActions
        );
      }
      return createSWRResponse([], jest.fn());
    });
    renderAdminPanel('Coordinator');

    fireEvent.click(screen.getByRole('button', { name: /改动审核/ }));
    fireEvent.click(screen.getByRole('button', { name: '下一页' }));

    expect(mockUseSWR).toHaveBeenCalledWith(
      ['game-data-actions-admin', 'pending', null, null, 2, expect.any(String)],
      expect.any(Function),
      {
        revalidateOnFocus: false,
        revalidateOnReconnect: false,
        revalidateIfStale: false,
        shouldRetryOnError: false,
      }
    );
    await waitFor(() =>
      expect(mockModerationPanel.mock.calls.at(-1)?.[0]).toEqual(
        expect.objectContaining({ pageKey: 'pending:::1' })
      )
    );
  });

  it('uses the exact filtered pending total in the cached badge', async () => {
    mockUseSWR.mockImplementation((key) => {
      if (Array.isArray(key) && key[0] === 'game-data-actions-admin') {
        return createSWRResponse(
          {
            submissions: samplePendingActions,
            currentPage: 1,
            totalPages: 3,
            totalCount: 123,
          },
          mutatePendingActions
        );
      }
      return createSWRResponse([], jest.fn());
    });
    renderAdminPanel('Coordinator');
    const actionsTab = screen.getByRole('button', { name: /改动审核/ });

    fireEvent.click(actionsTab);

    await waitFor(() => expect(actionsTab).toHaveTextContent('123'));
  });

  it('keeps the cached pending badge after leaving the actions tab', async () => {
    renderAdminPanel('Coordinator');
    const actionsTab = screen.getByRole('button', { name: /改动审核/ });

    await waitFor(() => expect(actionsTab).toHaveTextContent('1'));

    fireEvent.click(screen.getByRole('button', { name: '分类管理' }));
    expect(actionsTab).toHaveTextContent('1');
  });

  it('keeps read-only action access for a compaction-only permission grant', () => {
    permissionOverrides = new Set(['game_data_action.mark_synced']);
    renderAdminPanel(null);

    fireEvent.click(screen.getByRole('button', { name: /改动审核/ }));

    expect(screen.getByTestId('moderation-panel')).toBeInTheDocument();
    expect(mockModerationPanel.mock.calls.at(-1)?.[0]).toEqual(
      expect.objectContaining({
        canApproveActions: false,
        canRejectActions: false,
        canRevokeActions: false,
      })
    );
    expect(mockUseSWR).toHaveBeenCalledWith(
      ['game-data-actions-admin', 'pending', null, null, 1, expect.any(String)],
      expect.any(Function),
      {
        revalidateOnFocus: false,
        revalidateOnReconnect: false,
        revalidateIfStale: false,
        shouldRetryOnError: false,
      }
    );
  });

  it('clears the reported count when access is lost while the moderation tab is inactive', () => {
    const { rerender } = renderAdminPanel('Coordinator');
    expect(screen.getByRole('button', { name: /改动审核/ })).toHaveTextContent('1');
    fireEvent.click(screen.getByRole('button', { name: '分类管理' }));

    permissionOverrides = new Set(['category.update']);
    rerender(<AdminPanel />);
    expect(screen.queryByRole('button', { name: /改动审核/ })).not.toBeInTheDocument();

    permissionOverrides = null;
    rerender(<AdminPanel />);
    expect(screen.getByRole('button', { name: /改动审核/ })).not.toHaveTextContent('1');
    expect(screen.queryByTestId('moderation-panel')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /改动审核/ }));
    expect(screen.getByTestId('moderation-panel')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /改动审核/ })).toHaveTextContent('1');
  });

  it('falls back to category management without moderation access', () => {
    permissionOverrides = new Set(['category.update']);
    renderAdminPanel(null);

    expect(screen.getByText('Category Management')).toBeInTheDocument();
    expect(screen.queryByTestId('moderation-panel')).not.toBeInTheDocument();
  });

  it('keeps both user management and moderation hidden for unprivileged roles', () => {
    renderAdminPanel(null);

    expect(screen.queryByText('Category Management')).not.toBeInTheDocument();
    expect(screen.queryByText('User Management')).not.toBeInTheDocument();
    expect(screen.queryByTestId('moderation-panel')).not.toBeInTheDocument();
    expect(screen.queryAllByRole('button')).toHaveLength(0);

    expect(mockUseSWR.mock.calls.slice(0, 6)).toEqual([
      [null, expect.any(Function)],
      [null, expect.any(Function)],
      [null, expect.any(Function)],
      [null, expect.any(Function)],
      [null, expect.any(Function)],
      [
        null,
        expect.any(Function),
        {
          revalidateOnFocus: false,
          revalidateOnReconnect: false,
          revalidateIfStale: false,
          shouldRetryOnError: false,
        },
      ],
    ]);
  });

  it('hides administrative abilities for a blocked reviewer', () => {
    mockBlockSummary = [
      {
        action: 'edit',
        reason: '审核期间暂停编辑权限',
        expiresAt: null,
        isAutoblock: false,
        blockId: 'block-1',
      },
    ];

    renderAdminPanel('Reviewer');

    expect(screen.queryByText('Category Management')).not.toBeInTheDocument();
    expect(screen.queryByTestId('moderation-panel')).not.toBeInTheDocument();
    expect(screen.queryAllByRole('button')).toHaveLength(0);
  });

  it('opens the requested admin tab from the query string when allowed', () => {
    currentSearchParams = new URLSearchParams('tab=categories');

    renderAdminPanel('Coordinator');

    expect(screen.getByText('Category Management')).toBeInTheDocument();
    expect(screen.queryByTestId('moderation-panel')).not.toBeInTheDocument();
  });
});

import { useState } from 'react';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

import type { EditSession } from '@/lib/edit/editSession';
import type { PendingActionAwarenessSource } from '@/context/PendingActionAwarenessContext';
import { characters } from '@/data/static';
import {
  applyTestEditActions,
  clearTestEditSession,
  getTestEditHistoryKey,
  installTestEditSession,
  readTestEditHistory,
} from '@/testUtils/editRuntime';

import { useRelationMatrixEditMode } from './useRelationMatrixEditMode';

const mockInfo = jest.fn();
const mockError = jest.fn();
const mockShowSubmissionFeedback = jest.fn();
let mockPermissionProfile: 'contributor' | 'reviewer' | 'coordinator' | null = 'contributor';
let mockPendingAwareness: PendingActionAwarenessSource | undefined;

jest.mock('@/lib/auth/PermissionProvider', () => {
  const actual = jest.requireActual('@/lib/auth/permissions');
  const fixtures = jest.requireActual('@/testUtils/permissionFixtures');
  return {
    usePermissions: () => {
      const grants = fixtures.permissionGrantsForProfile(mockPermissionProfile);
      return {
        grants,
        has: (permission: string) => actual.hasPermission(grants, permission),
        can: (permission: string, context?: unknown) =>
          actual.canAccess(grants, permission, context),
        canAll: (permission: string, contexts: unknown[]) =>
          actual.canAccessAll(grants, permission, contexts),
      };
    },
  };
});

jest.mock('@/context/ToastContext', () => ({
  useToast: () => ({
    info: mockInfo,
    error: mockError,
  }),
}));

jest.mock('@/hooks/useContributionSubmissionFeedback', () => ({
  useContributionSubmissionFeedback: () => mockShowSubmissionFeedback,
}));

const storageKey = getTestEditHistoryKey('characters');
const relationCountersOriginal = [{ id: '汤姆' }, { id: '布奇' }];
const relationCountersFinal = [{ id: '汤姆' }];

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((nextResolve) => {
    resolve = nextResolve;
  });
  return { promise, resolve };
}

let session: EditSession;
const seedCharacters = (entries: Parameters<typeof applyTestEditActions>[2]) => {
  act(() => applyTestEditActions(session, 'characters', entries));
};

function RelationEditModeProbe() {
  const [publishResult, setPublishResult] = useState<string | null>(null);
  const {
    isDirty,
    isPublishing,
    draftInfo,
    draftsSummary,
    advancedSubmit,
    pendingOverlap,
    discardChanges,
    publishChanges,
    getActionCount,
  } = useRelationMatrixEditMode(mockPendingAwareness);

  const publish = (
    message?: string,
    options?: {
      pendingAcknowledgementToken?: string;
      submitMode?: 'force_public_pending' | 'force_pending';
    }
  ) => {
    void publishChanges(message, options).then((result) => setPublishResult(String(result)));
  };

  return (
    <div>
      <div data-testid='dirty'>{String(isDirty)}</div>
      <div data-testid='publishing'>{String(isPublishing)}</div>
      <div data-testid='count'>{getActionCount()}</div>
      <div data-testid='draft-info'>{draftInfo?.actionCount ?? 0}</div>
      <div data-testid='advanced-submit-available'>{String(advancedSubmit.available)}</div>
      <div data-testid='advanced-submit-outcome'>{advancedSubmit.defaultOutcome}</div>
      <div data-testid='advanced-submit-modes'>{advancedSubmit.modes.join(',')}</div>
      <div data-testid='draft-summary'>{draftsSummary.map((item) => item.itemLabel).join(',')}</div>
      <div data-testid='publish-result'>{publishResult}</div>
      <div data-testid='overlap'>{pendingOverlap?.pendingAcknowledgementToken}</div>
      <button type='button' onClick={() => discardChanges()}>
        discard
      </button>
      <button type='button' onClick={() => publish('关系更新')}>
        publish
      </button>
      <button
        type='button'
        onClick={() => publish('关系更新', { pendingAcknowledgementToken: 'v1:server-token' })}
      >
        publish-acknowledged
      </button>
      <button
        type='button'
        onClick={() => publish('关系更新', { submitMode: 'force_public_pending' })}
      >
        publish-force-public-pending
      </button>
      <button type='button' onClick={() => publish('关系更新', { submitMode: 'force_pending' })}>
        publish-force-pending
      </button>
    </div>
  );
}

const renderProbe = () => render(<RelationEditModeProbe />);

describe('useRelationMatrixEditMode', () => {
  beforeEach(() => {
    session = installTestEditSession({
      characters: {
        杰瑞: { ...characters.杰瑞!, name: '杰瑞', description: 'old', counters: [] },
        汤姆: { ...characters.汤姆!, description: 'old', counteredBy: [] },
      } as typeof characters,
    });
    mockPermissionProfile = 'contributor';
    mockPendingAwareness = undefined;
    window.localStorage.clear();
    window.sessionStorage.clear();
    mockInfo.mockClear();
    mockError.mockClear();
    mockShowSubmissionFeedback.mockClear();
    global.fetch = jest.fn();
  });

  afterEach(() => {
    cleanup();
    clearTestEditSession(session);
    window.localStorage.clear();
    window.sessionStorage.clear();
    jest.restoreAllMocks();
  });

  it('counts relation actions and excludes unrelated character drafts', () => {
    seedCharacters([
      { op: 'set', path: '杰瑞.counters', oldValue: [], newValue: [{ id: '汤姆' }] },
      { op: 'set', path: '杰瑞.description', oldValue: 'old', newValue: 'new' },
      [
        { op: 'set', path: '汤姆.counteredBy', oldValue: [], newValue: [{ id: '杰瑞' }] },
        { op: 'set', path: '汤姆.description', oldValue: 'old', newValue: 'new' },
      ],
    ]);

    renderProbe();

    expect(screen.getByTestId('count')).toHaveTextContent('2');
    expect(screen.getByTestId('dirty')).toHaveTextContent('true');
    expect(screen.getByTestId('draft-info')).toHaveTextContent('2');
    expect(screen.getByTestId('draft-summary')).toHaveTextContent('杰瑞');
    expect(screen.getByTestId('draft-summary')).toHaveTextContent('汤姆');
  });

  it('publishes only relation actions and preserves unrelated character drafts', async () => {
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      json: jest.fn().mockResolvedValue({
        result: [{ id: 'action-1', is_public: false, status: 'pending' }],
      }),
    });
    global.fetch = fetchMock;
    seedCharacters([
      { op: 'set', path: '杰瑞.counters', oldValue: [], newValue: [{ id: '汤姆' }] },
      { op: 'set', path: '杰瑞.description', oldValue: 'old', newValue: 'new' },
    ]);
    renderProbe();

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'publish' }));
      await Promise.resolve();
    });

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith('/api/game-data-actions/publish-relations', {
        method: 'POST',
        headers: expect.objectContaining({
          'Content-Type': 'application/json',
          'Idempotency-Key': expect.any(String),
        }),
        body: JSON.stringify({
          entries: [{ op: 'set', path: '杰瑞.counters', oldValue: [], newValue: [{ id: '汤姆' }] }],
          message: '关系更新',
        }),
      });
      expect(readTestEditHistory(storageKey)).toEqual([
        { op: 'set', path: '杰瑞.description', oldValue: 'old', newValue: 'new' },
      ]);
    });
  });

  it('exposes reviewer submit modes and sends force_public_pending when requested', async () => {
    mockPermissionProfile = 'reviewer';
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      json: jest.fn().mockResolvedValue({
        result: [{ id: 'action-1', is_public: true, status: 'pending' }],
      }),
    });
    global.fetch = fetchMock;
    seedCharacters([
      { op: 'set', path: '杰瑞.counters', oldValue: [], newValue: [{ id: '汤姆' }] },
    ]);
    renderProbe();

    expect(screen.getByTestId('advanced-submit-available')).toHaveTextContent('true');
    expect(screen.getByTestId('advanced-submit-outcome')).toHaveTextContent('approved');
    expect(screen.getByTestId('advanced-submit-modes')).toHaveTextContent(
      'default,force_public_pending,force_pending'
    );

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'publish-force-public-pending' }));
      await Promise.resolve();
    });

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith('/api/game-data-actions/publish-relations', {
        method: 'POST',
        headers: expect.objectContaining({
          'Content-Type': 'application/json',
          'Idempotency-Key': expect.any(String),
        }),
        body: JSON.stringify({
          entries: [{ op: 'set', path: '杰瑞.counters', oldValue: [], newValue: [{ id: '汤姆' }] }],
          message: '关系更新',
          submitMode: 'force_public_pending',
        }),
      });
    });
  });

  it('normalizes relation structural arrays with the current characters root when publishing', async () => {
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      json: jest.fn().mockResolvedValue({
        result: [{ id: 'action-1', is_public: false, status: 'pending' }],
      }),
    });
    global.fetch = fetchMock;
    clearTestEditSession(session);
    session = installTestEditSession({
      characters: {
        杰瑞: { ...characters.杰瑞!, counters: relationCountersOriginal },
      } as typeof characters,
    });
    seedCharacters([
      {
        op: 'delete',
        path: '杰瑞.counters.1',
        oldValue: relationCountersOriginal[1],
        newValue: undefined,
      },
      {
        op: 'set',
        path: '杰瑞.counters.length',
        oldValue: 2,
        newValue: 1,
      },
    ]);

    renderProbe();

    expect(screen.getByTestId('count')).toHaveTextContent('1');

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'publish' }));
      await Promise.resolve();
    });

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith('/api/game-data-actions/publish-relations', {
        method: 'POST',
        headers: expect.objectContaining({
          'Content-Type': 'application/json',
          'Idempotency-Key': expect.any(String),
        }),
        body: JSON.stringify({
          entries: [
            {
              op: 'set',
              path: '杰瑞.counters',
              oldValue: relationCountersOriginal,
              newValue: relationCountersFinal,
            },
          ],
          message: '关系更新',
        }),
      });
    });
  });

  it.each([
    ['pending', { is_public: false, status: 'pending' }, '关系修改已提交，等待审核'],
    [
      'public_pending',
      { is_public: true, status: 'pending' },
      '关系修改已提交，已自动公开，后续仍可复核',
    ],
    ['approved', { is_public: true, status: 'approved' }, '关系修改已提交，已自动审核通过并公开'],
  ] as const)(
    'shows the %s success toast from the actual relation publish result',
    async (_label, result, expectedToast) => {
      const fetchMock = jest.fn().mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue({ result: [{ id: 'action-1', ...result }] }),
      });
      global.fetch = fetchMock;
      seedCharacters([
        { op: 'set', path: '杰瑞.counters', oldValue: [], newValue: [{ id: '汤姆' }] },
      ]);
      renderProbe();

      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: 'publish' }));
        await Promise.resolve();
      });

      await waitFor(() => {
        expect(mockShowSubmissionFeedback).toHaveBeenCalledWith(expectedToast);
      });
    }
  );

  it.each([
    {
      error: 'dependent_rows',
      message: '这些修改存在顺序依赖，草稿已保留。',
      requestId: 'request-456',
    },
    {
      error: 'candidate_conflict',
      message: '发布前的数据兼容性检查未通过。草稿已保留。',
      requestId: 'request-789',
    },
    {
      error: 'stale_edit',
      message: '提交已拒绝：字段「杰瑞.counters」缺少完整的原始列表，草稿已保留。请重新编辑。',
    },
  ])('shows $error guidance and retains relation drafts', async (errorBody) => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: errorBody.error === 'stale_edit' ? 409 : 400,
      json: jest.fn().mockResolvedValue(errorBody),
    });
    const draft = {
      op: 'set' as const,
      path: '杰瑞.counters',
      oldValue: [],
      newValue: [{ id: '汤姆' }],
    };
    seedCharacters([draft]);
    renderProbe();

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'publish' }));
      await Promise.resolve();
    });

    await waitFor(() => {
      expect(mockError).toHaveBeenCalledWith(
        errorBody.requestId
          ? `${errorBody.message}（请求编号：${errorBody.requestId}）`
          : errorBody.message
      );
      expect(readTestEditHistory(storageKey)).toEqual([draft]);
    });
  });

  it('discards relation actions with suppressed inverse replay and preserves unrelated drafts', async () => {
    seedCharacters([
      { op: 'set', path: '杰瑞.counters', oldValue: [], newValue: [{ id: '汤姆' }] },
      { op: 'set', path: '杰瑞.description', oldValue: 'old', newValue: 'new' },
    ]);
    renderProbe();

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'discard' }));
      await Promise.resolve();
    });

    await waitFor(() => {
      expect(
        (
          session.readEntity({ entityType: 'characters', entityId: '杰瑞' }) as unknown as {
            counters?: unknown;
          }
        ).counters
      ).toEqual([]);
      expect(readTestEditHistory(storageKey)).toEqual([
        { op: 'set', path: '杰瑞.description', oldValue: 'old', newValue: 'new' },
      ]);
      expect(screen.getByTestId('dirty')).toHaveTextContent('false');
    });
  });

  it('updates dirty state and draft info after relation overlay writes touch the characters store', async () => {
    renderProbe();
    expect(screen.getByTestId('dirty')).toHaveTextContent('false');

    await act(async () => {
      session.updateEntity({ entityType: 'characters', entityId: '杰瑞' }, (character) => {
        (character as unknown as { counters?: unknown }).counters = [{ id: '汤姆' }];
      });
      await Promise.resolve();
    });

    await waitFor(() => {
      expect(screen.getByTestId('dirty')).toHaveTextContent('true');
      expect(screen.getByTestId('draft-info')).toHaveTextContent('1');
    });
  });

  it('preserves same-scope and unrelated entries appended while publishing and stays in edit mode', async () => {
    const response = deferred<{ ok: boolean; json: () => Promise<unknown> }>();
    const fetchMock = jest.fn().mockReturnValue(response.promise);
    global.fetch = fetchMock;
    const submitted = {
      op: 'set' as const,
      path: '杰瑞.counters',
      oldValue: [],
      newValue: [{ id: '汤姆' }],
    };
    const sameScopeAppend = {
      op: 'set' as const,
      path: '汤姆.counteredBy',
      oldValue: [],
      newValue: [{ id: '杰瑞' }],
    };
    const unrelatedAppend = [
      { op: 'set' as const, path: '杰瑞.description', oldValue: 'old', newValue: 'new' },
      { op: 'set' as const, path: '杰瑞.name', oldValue: '杰瑞', newValue: '杰瑞（新）' },
    ];
    seedCharacters([submitted]);
    renderProbe();

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'publish' }));
      await Promise.resolve();
    });
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));

    seedCharacters([sameScopeAppend, unrelatedAppend]);
    await act(async () => {
      response.resolve({
        ok: true,
        json: async () => ({ result: [{ id: 'action-1', is_public: false, status: 'pending' }] }),
      });
      await response.promise;
    });

    await waitFor(() => {
      expect(readTestEditHistory(storageKey)).toEqual([sameScopeAppend, unrelatedAppend]);
      expect(screen.getByTestId('publish-result')).toHaveTextContent('false');
    });
  });

  it('keeps divergent relation history untouched after a successful remote publish', async () => {
    const response = deferred<{ ok: boolean; json: () => Promise<unknown> }>();
    const fetchMock = jest.fn().mockReturnValue(response.promise);
    global.fetch = fetchMock;
    const submitted = {
      op: 'set' as const,
      path: '杰瑞.counters',
      oldValue: [],
      newValue: [{ id: '汤姆' }],
    };
    const divergent = {
      op: 'set' as const,
      path: '杰瑞.counters',
      oldValue: [{ id: '布奇' }],
      newValue: [{ id: '汤姆' }, { id: '布奇' }],
    };
    seedCharacters([submitted]);
    renderProbe();

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'publish' }));
      await Promise.resolve();
    });
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));

    window.localStorage.setItem(storageKey, JSON.stringify([divergent]));
    await act(async () => {
      response.resolve({
        ok: true,
        json: async () => ({ result: [{ id: 'action-1', is_public: false, status: 'pending' }] }),
      });
      await response.promise;
    });

    await waitFor(() => {
      expect(readTestEditHistory(storageKey)).toEqual([divergent]);
      expect(screen.getByTestId('publish-result')).toHaveTextContent('false');
      expect(mockError).toHaveBeenCalledWith(
        '发布成功，但本地草稿历史已变化，未清理已发布关系草稿，请确认后重试。'
      );
    });
  });

  it('does not attach a late overlap to a different relation draft', async () => {
    const response = deferred<{ ok: boolean; status: number; json: () => Promise<unknown> }>();
    global.fetch = jest.fn().mockReturnValue(response.promise);
    seedCharacters([
      { op: 'set', path: '杰瑞.counters', oldValue: [], newValue: [{ id: '汤姆' }] },
    ]);
    renderProbe();
    fireEvent.click(screen.getByRole('button', { name: 'publish' }));
    expect(global.fetch).toHaveBeenCalledTimes(1);
    seedCharacters([
      { op: 'set', path: '汤姆.counteredBy', oldValue: [], newValue: [{ id: '杰瑞' }] },
    ]);

    await act(async () => {
      response.resolve({
        ok: false,
        status: 409,
        json: async () => ({
          error: 'pending_action_overlap',
          pendingAcknowledgementToken: 'v1:stale',
        }),
      });
    });
    expect(screen.getByTestId('publish-result')).toHaveTextContent('false');
    expect(screen.getByTestId('overlap')).toBeEmptyDOMElement();
    expect(mockError).toHaveBeenCalledWith(
      '提交期间草稿已更改，无法确认原提交的冲突。草稿已保留。'
    );
  });

  it('does not request acknowledgement after editing and reverting during refresh', async () => {
    const refresh = deferred<void>();
    mockPendingAwareness = {
      targets: [],
      truncated: false,
      isLoading: false,
      error: undefined,
      refresh: () => refresh.promise,
      summarizeActions: () => null,
    };
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 409,
      json: async () => ({
        error: 'pending_action_overlap',
        pendingAcknowledgementToken: 'v1:stale',
      }),
    });
    seedCharacters([
      { op: 'set', path: '杰瑞.counters', oldValue: [], newValue: [{ id: '汤姆' }] },
    ]);
    renderProbe();
    fireEvent.click(screen.getByRole('button', { name: 'publish' }));
    await waitFor(() => expect(screen.getByTestId('overlap')).toHaveTextContent('v1:stale'));
    seedCharacters([
      { op: 'set', path: '杰瑞.counters', oldValue: [{ id: '汤姆' }], newValue: [] },
    ]);
    seedCharacters([
      { op: 'set', path: '杰瑞.counters', oldValue: [], newValue: [{ id: '汤姆' }] },
    ]);
    await act(async () => refresh.resolve());
    expect(screen.getByTestId('overlap')).toBeEmptyDOMElement();
    expect(mockError).toHaveBeenCalledWith(
      '提交期间草稿已更改，无法确认原提交的冲突。草稿已保留。'
    );
  });

  it('reuses the operation ID when acknowledging a pending overlap', async () => {
    const overlap = {
      ok: false,
      status: 409,
      json: async () => ({
        error: 'pending_action_overlap',
        pendingAcknowledgementToken: 'v1:server-token',
        affectedPathCount: 1,
        ownCount: 1,
        otherCount: 1,
        publicCount: 0,
        truncated: false,
      }),
    };
    const success = {
      ok: true,
      json: async () => ({ result: [{ id: 'action-1', is_public: false, status: 'pending' }] }),
    };
    const fetchMock = jest.fn().mockResolvedValueOnce(overlap).mockResolvedValueOnce(success);
    global.fetch = fetchMock;
    seedCharacters([
      { op: 'set', path: '杰瑞.counters', oldValue: [], newValue: [{ id: '汤姆' }] },
    ]);
    renderProbe();

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'publish' }));
      await Promise.resolve();
    });
    await waitFor(() => expect(screen.getByTestId('publish-result')).toHaveTextContent('false'));
    expect(screen.getByTestId('overlap')).toHaveTextContent('v1:server-token');
    expect(mockError).toHaveBeenCalledWith('检测到与待审核改动重叠的字段，请确认风险后重试');
    seedCharacters([{ op: 'set', path: '杰瑞.description', oldValue: 'old', newValue: 'new' }]);
    expect(screen.getByTestId('overlap')).toHaveTextContent('v1:server-token');

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'publish-acknowledged' }));
      await Promise.resolve();
    });
    await waitFor(() => expect(screen.getByTestId('publish-result')).toHaveTextContent('true'));
    expect(screen.getByTestId('overlap')).toBeEmptyDOMElement();
    expect(fetchMock.mock.calls[0]?.[1]?.headers['Idempotency-Key']).toBe(
      fetchMock.mock.calls[1]?.[1]?.headers['Idempotency-Key']
    );
    expect(fetchMock.mock.calls[1]?.[1]?.body).toContain(
      '"pendingAcknowledgementToken":"v1:server-token"'
    );
  });

  it('keeps successful relation feedback when local cleanup and awareness refresh fail', async () => {
    const refresh = jest.fn().mockRejectedValue(new Error('awareness unavailable'));
    mockPendingAwareness = {
      targets: [],
      truncated: false,
      isLoading: false,
      error: undefined,
      refresh,
      summarizeActions: () => null,
    };
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: jest.fn().mockResolvedValue({
        result: [{ id: 'action-1', is_public: false, status: 'pending' }],
      }),
    });
    const submitted = {
      op: 'set' as const,
      path: '杰瑞.counters',
      oldValue: [],
      newValue: [{ id: '汤姆' }],
    };
    seedCharacters([submitted]);
    const originalRemoveItem = Storage.prototype.removeItem;
    const removeItem = jest.spyOn(Storage.prototype, 'removeItem').mockImplementation(function (
      this: Storage,
      key: string
    ) {
      if (this === window.localStorage) throw new Error('quota');
      return originalRemoveItem.call(this, key);
    });
    renderProbe();

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'publish' }));
      await Promise.resolve();
    });

    await waitFor(() => {
      expect(readTestEditHistory(storageKey)).toEqual([submitted]);
      expect(screen.getByTestId('publish-result')).toHaveTextContent('false');
      expect(mockShowSubmissionFeedback).toHaveBeenCalledWith('关系修改已提交，等待审核');
      expect(mockError).toHaveBeenCalledWith('发布成功，但本地关系草稿清理失败，请确认后重试。');
      expect(refresh).toHaveBeenCalled();
    });
    removeItem.mockRestore();
  });
});

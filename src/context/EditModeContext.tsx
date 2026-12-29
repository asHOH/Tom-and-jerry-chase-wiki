'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import dynamic from 'next/dynamic';
import { usePathname, useSearchParams } from 'next/navigation';
import { useIsClient } from 'usehooks-ts';

import type { EditRuntimeStatus } from '@/lib/edit/editRuntimeStatus';
import type { PublishableEntityType } from '@/lib/gameData/publishableEntityTypes';
import type { PublishedRevision } from '@/lib/gameData/published/revision';
import type { PublishedDomainRevision } from '@/lib/gameData/published/types';
import { storage, StorageKey } from '@/lib/localStorage';
import { isEditModeSearchParamEnabled } from '@/hooks/useSearchParamEditMode';
import { editRuntimeModule } from '@/components/panelModules';

const EditRuntime = dynamic(editRuntimeModule.load, {
  ssr: false,
});

type EditModeContextType = {
  /** Whether the edit runtime is ready and editing is active. */
  isEditMode: boolean;
  /** Whether ?edit=1 requested edit mode. */
  isEditModeRequested: boolean;
  /** Loading state during runtime initialization. */
  isLoading: boolean;
  /** Runtime initialization state. */
  runtimeStatus: EditRuntimeStatus;
  /** Retryable runtime error shown while editing is disabled. */
  runtimeError?: string;
  /** Whether the page is in preview mode. */
  isPreviewMode: boolean;
  /** Set preview mode. */
  setIsPreviewMode: (value: boolean) => void;
  /** Revisions of all published domains used by the visible route and its layouts. */
  publishedRevisions?: readonly PublishedDomainRevision[];
  /** Register the revision carried by an edit-capable route shell. */
  registerPublishedRevision: (
    entityType: PublishableEntityType,
    revision: PublishedRevision
  ) => () => void;
  /** Retry lazy runtime initialization after a recoverable failure. */
  retryEditRuntime: () => void;
};

type EditModeContextInput = Pick<
  EditModeContextType,
  'isEditMode' | 'isLoading' | 'isPreviewMode' | 'setIsPreviewMode'
> &
  Partial<
    Pick<
      EditModeContextType,
      | 'isEditModeRequested'
      | 'runtimeStatus'
      | 'runtimeError'
      | 'publishedRevisions'
      | 'registerPublishedRevision'
      | 'retryEditRuntime'
    >
  >;

export const EditModeContext = createContext<EditModeContextInput | undefined>(undefined);

export const EditModeProvider = ({ children }: { children: ReactNode }) => {
  const isClient = useIsClient();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [hasUnsavedDrafts, setHasUnsavedDrafts] = useState(false);
  const [runtimeStatus, setRuntimeStatus] = useState<EditRuntimeStatus>('idle');
  const [runtimeError, setRuntimeError] = useState<string | undefined>();
  const [revisionCounts, setRevisionCounts] = useState<
    ReadonlyMap<PublishableEntityType, ReadonlyMap<PublishedRevision, number>>
  >(() => new Map());
  const visibleRevisions = useMemo(
    () =>
      [...revisionCounts.entries()]
        .sort(([a], [b]) => a.localeCompare(b))
        .flatMap(([entityType, revisions]) =>
          [...revisions.keys()].sort().map((revision) => ({ entityType, revision }))
        ),
    [revisionCounts]
  );
  const [retryKey, setRetryKey] = useState(0);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const previousPathnameRef = useRef(pathname);
  const hasReadyRuntimeRef = useRef(false);

  const isEditModeRequested = useMemo(
    () => isEditModeSearchParamEnabled(searchParams),
    [searchParams]
  );
  const isEditMode = isEditModeRequested && runtimeStatus === 'ready';
  const isLoading =
    isEditModeRequested &&
    (runtimeStatus === 'idle' ||
      runtimeStatus === 'loading' ||
      runtimeStatus === 'refreshing' ||
      runtimeStatus === 'restoring');

  useEffect(() => {
    if (previousPathnameRef.current === pathname) return;
    previousPathnameRef.current = pathname;
    // The route shell owns the revision lifecycle. Clearing it here can run after the
    // incoming shell registers and discard the new route's revision.
    setIsPreviewMode(false);
    if (isEditModeRequested) {
      setRuntimeStatus('loading');
      setRuntimeError(undefined);
    }
  }, [isEditModeRequested, pathname]);

  useEffect(() => {
    const persisted =
      storage.setJson(StorageKey.EditMode, isEditModeRequested) &&
      (!isEditModeRequested || storage.setItem(StorageKey.EditModeEnabledAt, String(Date.now())));
    if (!persisted) {
      console.error('Failed to persist edit mode state.');
    }

    window.dispatchEvent(
      new CustomEvent('editmode:changed', {
        detail: { isEditMode: isEditModeRequested },
      })
    );

    if (!isEditModeRequested && !hasUnsavedDrafts) {
      hasReadyRuntimeRef.current = false;
      setRuntimeStatus('idle');
      setRuntimeError(undefined);
    }
  }, [hasUnsavedDrafts, isEditModeRequested]);

  const registerPublishedRevision = useCallback(
    (entityType: PublishableEntityType, revision: PublishedRevision) => {
      setRevisionCounts((current) => {
        const next = new Map(current);
        const revisions = new Map(next.get(entityType));
        revisions.set(revision, (revisions.get(revision) ?? 0) + 1);
        next.set(entityType, revisions);
        return next;
      });
      return () => {
        setRevisionCounts((current) => {
          const next = new Map(current);
          const revisions = new Map(next.get(entityType));
          const count = revisions.get(revision) ?? 0;
          if (count <= 1) revisions.delete(revision);
          else revisions.set(revision, count - 1);
          if (revisions.size === 0) next.delete(entityType);
          else next.set(entityType, revisions);
          return next;
        });
      };
    },
    []
  );

  const handleRuntimeStatusChange = useCallback((status: EditRuntimeStatus, error?: string) => {
    if (status === 'ready') {
      hasReadyRuntimeRef.current = true;
    }
    setRuntimeStatus(status);
    setRuntimeError(error);
  }, []);

  const retryEditRuntime = useCallback(() => {
    if (hasReadyRuntimeRef.current) {
      return;
    }
    setRuntimeError(undefined);
    setRuntimeStatus('loading');
    setRetryKey((current) => current + 1);
  }, []);

  const contextValue = useMemo<EditModeContextType>(
    () => ({
      isEditMode,
      isEditModeRequested,
      isLoading,
      runtimeStatus,
      ...(runtimeError === undefined ? {} : { runtimeError }),
      isPreviewMode,
      setIsPreviewMode,
      publishedRevisions: visibleRevisions,
      registerPublishedRevision,
      retryEditRuntime,
    }),
    [
      isEditMode,
      isEditModeRequested,
      isLoading,
      isPreviewMode,
      registerPublishedRevision,
      retryEditRuntime,
      runtimeError,
      runtimeStatus,
      visibleRevisions,
    ]
  );

  return (
    <EditModeContext.Provider value={contextValue}>
      {children}
      {/* Static HTML has no query. Delay only the runtime, not the requested edit state. */}
      {(isClient && isEditModeRequested) || hasUnsavedDrafts ? (
        <EditRuntime
          key={retryKey}
          visibleRevisions={visibleRevisions}
          onStatusChange={handleRuntimeStatusChange}
          onRetry={retryEditRuntime}
          onUnsavedDraftsChange={setHasUnsavedDrafts}
        />
      ) : null}
    </EditModeContext.Provider>
  );
};

export const useEditMode = () => {
  const context = useContext(EditModeContext);
  if (context === undefined) {
    throw new Error('useEditMode must be used within an EditModeProvider');
  }
  return {
    ...context,
    isEditModeRequested: context.isEditModeRequested ?? context.isEditMode,
    runtimeStatus: context.runtimeStatus ?? (context.isEditMode ? 'ready' : 'idle'),
    registerPublishedRevision: context.registerPublishedRevision ?? (() => () => undefined),
    retryEditRuntime: context.retryEditRuntime ?? (() => undefined),
  } satisfies EditModeContextType;
};

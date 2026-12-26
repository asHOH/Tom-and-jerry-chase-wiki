'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { usePermissions } from '@/lib/auth/PermissionProvider';
import { EditDraftCleanupError, type EditPublishOptions } from '@/lib/edit/editSession';
import type { PendingActionOverlapResponse } from '@/lib/gameData/pendingActionAwarenessTypes';
import type { PublishableEntityType } from '@/lib/gameData/publishableEntityTypes';
import { PublishOperationConflictError } from '@/lib/gameData/publishOperation';
import {
  getGameDataSubmitSuccessMessage,
  resolveGameDataAdvancedSubmit,
} from '@/lib/gameData/submitMode';
import type { useEditDraft } from '@/hooks/useEditDraft';
import type { PendingActionAwarenessSource } from '@/context/PendingActionAwarenessContext';
import type { Json } from '@/data/database.types';

type Notify = (message: string) => void;

type DraftToolbarOptions = {
  entityType: PublishableEntityType;
  pendingAwareness: PendingActionAwarenessSource | undefined;
  info: Notify | undefined;
  error: Notify | undefined;
  success: Notify | undefined;
  labels: {
    subject: '改动' | '关系修改';
    changes: string;
    draft: string;
    discarded: string;
  };
};

async function refreshAwareness(source?: PendingActionAwarenessSource) {
  try {
    await source?.refresh();
  } catch (error) {
    console.warn('Failed to refresh pending action awareness after publish.', error);
  }
}

export function useDraftToolbar(
  { state, discardDraft, publishDraft, getActionCount }: ReturnType<typeof useEditDraft>,
  { entityType, pendingAwareness, info, error, success, labels }: DraftToolbarOptions
) {
  const { canAll } = usePermissions();
  const { actionCount, publishEntries } = state;
  const [isPublishing, setIsPublishing] = useState(false);
  const [pendingOverlap, setPendingOverlap] = useState<PendingActionOverlapResponse | null>(null);
  const fingerprint = JSON.stringify([entityType, publishEntries]);
  // Editing and reverting can reproduce the same entries with different draft history.
  const draftRevision = useRef(0);
  useEffect(() => {
    draftRevision.current += 1;
    setPendingOverlap(null);
  }, [fingerprint]);

  const pendingDraftSummary = useMemo(
    () => pendingAwareness?.summarizeActions(publishEntries.flat()) ?? null,
    [pendingAwareness, publishEntries]
  );
  const advancedSubmit = useMemo(
    () =>
      resolveGameDataAdvancedSubmit({
        entityType,
        entries: publishEntries as unknown as readonly Json[],
        canAll,
      }),
    [canAll, entityType, publishEntries]
  );

  const discardChanges = useCallback(
    (options?: { showToast?: boolean }) => {
      const result = discardDraft();
      if (options?.showToast !== false) {
        if (result.status === 'discarded') info?.(labels.discarded);
        else
          error?.(
            result.status === 'busy'
              ? '正在提交，请稍后再放弃修改。'
              : result.error instanceof PublishOperationConflictError
                ? '这些修改属于同一提交，请重试原提交，或一并放弃该提交涉及的全部修改。'
                : `放弃${labels.changes}后本地草稿清理失败，请重试`
          );
      }
      return result.status === 'discarded';
    },
    [discardDraft, error, info, labels]
  );

  const publishChanges = useCallback(
    async (message?: string, options?: Omit<EditPublishOptions, 'message'>): Promise<boolean> => {
      const submittedRevision = draftRevision.current;
      setIsPublishing(true);
      try {
        const result = await publishDraft({
          ...(message === undefined ? {} : { message }),
          ...options,
        });
        if (result.status === 'empty') {
          info?.(`没有需要发布的${labels.changes}`);
          return false;
        }
        if (result.status === 'pending-conflict') {
          // Only the submitted draft can acknowledge this conflict.
          if (draftRevision.current === submittedRevision) setPendingOverlap(result.conflict);
          await refreshAwareness(pendingAwareness);
          error?.(
            draftRevision.current === submittedRevision
              ? '检测到与待审核改动重叠的字段，请确认风险后重试'
              : '提交期间草稿已更改，无法确认原提交的冲突。草稿已保留。'
          );
          return false;
        }
        if (result.status === 'failed') {
          error?.(
            result.error instanceof EditDraftCleanupError
              ? `本地${labels.draft}清理失败，请重试`
              : result.error instanceof PublishOperationConflictError
                ? '当前发布操作仍待处理，请先完成清理或放弃草稿后再提交不同修改。'
                : result.error.message
          );
          return false;
        }

        setPendingOverlap(null);
        await refreshAwareness(pendingAwareness);
        success?.(getGameDataSubmitSuccessMessage(labels.subject, result.outcome));
        if (result.status === 'cleanup-conflict') {
          error?.(
            result.reason === 'history-diverged'
              ? `发布成功，但本地草稿历史已变化，未清理已发布${labels.draft}，请确认后重试。`
              : `发布成功，但本地${labels.draft}清理失败，请确认后重试。`
          );
          return false;
        }
        // Edits added during submission or refresh must keep this editor open.
        return getActionCount() === 0;
      } finally {
        setIsPublishing(false);
      }
    },
    [error, getActionCount, info, labels, pendingAwareness, publishDraft, success]
  );

  return {
    isDirty: actionCount > 0,
    isPublishing,
    draftInfo:
      actionCount > 0 ? { actionCount, ...(state.retry ? { retry: state.retry } : {}) } : null,
    advancedSubmit,
    pendingAwarenessUnavailable: pendingAwareness?.error !== undefined,
    pendingDraftSummary,
    pendingOverlap,
    discardChanges,
    publishChanges,
    getActionCount,
  };
}

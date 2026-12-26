'use client';

import { useMemo } from 'react';

import { buildDraftSummaryItemsForType, sortDraftSummaryItems } from '@/lib/edit/editModeDrafts';
import { useContributionSubmissionFeedback } from '@/hooks/useContributionSubmissionFeedback';
import { useDraftToolbar } from '@/hooks/useDraftToolbar';
import { useEditDraft } from '@/hooks/useEditDraft';
import type { PendingActionAwarenessSource } from '@/context/PendingActionAwarenessContext';
import { useToast } from '@/context/ToastContext';

const RELATION_SCOPE = { kind: 'character-relations' } as const;
const RELATION_LABELS = {
  subject: '关系修改',
  changes: '关系修改',
  draft: '关系草稿',
  discarded: '已放弃关系修改',
} as const;

export function useRelationMatrixEditMode(pendingAwareness?: PendingActionAwarenessSource) {
  const { info, error } = useToast();
  const showSubmissionFeedback = useContributionSubmissionFeedback();
  const draft = useEditDraft(RELATION_SCOPE);
  const { state, overview } = draft;
  const toolbar = useDraftToolbar(draft, {
    entityType: 'characters',
    pendingAwareness,
    info,
    error,
    success: showSubmissionFeedback,
    labels: RELATION_LABELS,
  });
  const draftsSummary = useMemo(() => {
    const labels = new Map(
      overview
        .filter((item) => item.entityType === 'characters')
        .map((item) => [item.entityId, item.itemLabel])
    );
    return sortDraftSummaryItems(
      buildDraftSummaryItemsForType('characters', [...state.publishEntries], ({ entityId }) =>
        labels.get(entityId)
      )
    );
  }, [overview, state.publishEntries]);

  return { ...toolbar, draftsSummary };
}

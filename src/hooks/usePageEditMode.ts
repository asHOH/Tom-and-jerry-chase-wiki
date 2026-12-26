'use client';

import { useEffect, useMemo, useRef } from 'react';

import { sortDraftSummaryItems, type DraftSummaryItem } from '@/lib/edit/editModeDrafts';
import type { EditDraftScope, EditEntityRef } from '@/lib/edit/editSession';
import { getGameDataEntityLabel } from '@/lib/gameData/presentation';
import type { PublishableEntityType } from '@/lib/gameData/publishableEntityTypes';
import { useDraftToolbar } from '@/hooks/useDraftToolbar';
import { useEditDraft } from '@/hooks/useEditDraft';
import { useEditMode } from '@/context/EditModeContext';
import type { PendingActionAwarenessSource } from '@/context/PendingActionAwarenessContext';
import type { FactionId } from '@/data/types';

export type PageEditModeOptions = {
  entityType: PublishableEntityType;
  entityId: string;
  showToast?: (message: string, duration?: number) => void;
  onPublishSuccess?: (message: string) => void;
  pendingAwareness?: PendingActionAwarenessSource;
};

export type PageEditModeResult = ReturnType<typeof useDraftToolbar> & {
  isEditMode: boolean;
  draftsSummary: DraftSummaryItem[];
};

const PAGE_LABELS = {
  subject: '改动',
  changes: '修改',
  draft: '草稿',
  discarded: '已放弃所有修改',
} as const;

function pageDraftScope(entityType: PublishableEntityType, entityId: string): EditDraftScope {
  if (!entityId) return { kind: 'domain', entityType };
  if (entityType === 'achievements' || entityType === 'specialSkills') {
    const separator = entityId.indexOf('.');
    const factionId = entityId.slice(0, separator) as FactionId;
    const scopedEntityId = entityId.slice(separator + 1);
    return {
      kind: 'entity',
      entity: { entityType, entityId: scopedEntityId, factionId } as EditEntityRef,
    };
  }
  return { kind: 'entity', entity: { entityType, entityId } as EditEntityRef };
}

export function usePageEditMode(options: PageEditModeOptions): PageEditModeResult {
  const { entityType, showToast, onPublishSuccess, pendingAwareness } = options;
  const entityKey = options.entityId.trim();
  const scope = useMemo(() => pageDraftScope(entityType, entityKey), [entityKey, entityType]);
  const draft = useEditDraft(scope);
  const { isReady, state, overview } = draft;
  const toolbar = useDraftToolbar(draft, {
    entityType,
    pendingAwareness,
    info: showToast,
    error: showToast,
    success: onPublishSuccess ?? showToast,
    labels: PAGE_LABELS,
  });
  const { isEditMode: originalIsEditMode, isPreviewMode } = useEditMode();
  const isEditMode = originalIsEditMode && !isPreviewMode;
  const restoredDraftShown = useRef(false);
  const draftsSummary = useMemo(
    () =>
      sortDraftSummaryItems(
        overview.map((item) => ({
          entityType: item.entityType,
          entityLabel: getGameDataEntityLabel(item.entityType),
          entityId: item.entityId,
          itemLabel: item.itemLabel,
          count: item.actionCount,
          ...(item.factionId ? { factionId: item.factionId } : {}),
        }))
      ),
    [overview]
  );

  useEffect(() => {
    if (!originalIsEditMode) {
      restoredDraftShown.current = false;
      return;
    }
    if (isPreviewMode || !isReady || restoredDraftShown.current) return;
    if (state.actionCount > 0) showToast?.(`已恢复草稿 (${state.actionCount} 条修改)`, 4000);
    restoredDraftShown.current = true;
  }, [originalIsEditMode, isPreviewMode, isReady, showToast, state.actionCount]);

  return { ...toolbar, isEditMode, draftsSummary };
}

'use client';

import { useCallback, useEffect, useMemo } from 'react';

import type { PackedReferencePage } from '@/lib/gameData/published/reverseReferences';
import type { GameDataSubmitMode } from '@/lib/gameData/submitMode';
import { scheduleBackgroundPreparation } from '@/lib/scheduleBackgroundPreparation';
import type { CharacterDetailsProps } from '@/lib/types';
import { useContributionSubmissionFeedback } from '@/hooks/useContributionSubmissionFeedback';
import { useKeyboardNavigation } from '@/hooks/useKeyboardNavigation';
import { useLocalCharacter } from '@/hooks/useLocalEditEntity';
import { usePageEditMode } from '@/hooks/usePageEditMode';
import { useSearchParamEditMode } from '@/hooks/useSearchParamEditMode';
import { EditModeContext, useEditMode } from '@/context/EditModeContext';
import {
  PendingActionAwarenessProvider,
  usePendingActionAwarenessSource,
} from '@/context/PendingActionAwarenessContext';
import { PublishedEntityHistoryProvider } from '@/context/PublishedEntityHistoryContext';
import { useToast } from '@/context/ToastContext';
import { CharacterDetails } from '@/features/characters/components/character-detail';
import ReferencePageContent from '@/features/shared/detail-view/ReferencePageContent';
import PageShell from '@/components/ui/PageShell';
import EditModeToolbar from '@/components/ui/PreparedEditModeToolbar';
import {
  editRuntimeModule,
  editToolbarModule,
  searchDialogModule,
} from '@/components/panelModules';

type CharacterDetailsClientProps = CharacterDetailsProps &
  (
    | {
        referencePage: PackedReferencePage;
        publishedRelations: NonNullable<CharacterDetailsProps['publishedRelations']>;
      }
    | { referencePage?: never; publishedRelations?: never }
  );

export default function CharacterDetailsClient({
  referencePage,
  publishedHistory,
  publishedRelatedHistory,
  publishedRevision,
  ...details
}: CharacterDetailsClientProps) {
  useEffect(
    () =>
      scheduleBackgroundPreparation([
        searchDialogModule.load,
        editToolbarModule.load,
        editRuntimeModule.load,
      ]),
    []
  );
  const editMode = useEditMode();
  const { isEditMode, isPreviewMode, registerPublishedRevision } = editMode;
  const { characterId } = useLocalCharacter();
  const { exitEditMode } = useSearchParamEditMode();
  const { info } = useToast();
  const showSubmissionFeedback = useContributionSubmissionFeedback();
  const currentCharacterId = characterId.trim() || details.character.id;
  const pendingAwareness = usePendingActionAwarenessSource({
    enabled: isEditMode && !isPreviewMode,
    entityType: 'characters',
    entityKey: currentCharacterId,
  });

  // Page-level edit mode management
  const {
    isDirty,
    isPublishing,
    draftInfo,
    draftsSummary,
    advancedSubmit,
    pendingAwarenessUnavailable,
    pendingDraftSummary,
    pendingOverlap,
    discardChanges,
    publishChanges,
    getActionCount,
  } = usePageEditMode({
    entityType: 'characters',
    entityId: currentCharacterId,
    showToast: info,
    onPublishSuccess: showSubmissionFeedback,
    pendingAwareness,
  });

  // Keyboard navigation
  useKeyboardNavigation(currentCharacterId, isEditMode);

  useEffect(() => {
    if (!publishedRevision) return undefined;
    return registerPublishedRevision('characters', publishedRevision);
  }, [publishedRevision, registerPublishedRevision]);

  const handlePublish = useCallback(
    (
      message?: string,
      options?: {
        pendingAcknowledgementToken?: string;
        submitMode?: GameDataSubmitMode;
      }
    ) => publishChanges(message, options),
    [publishChanges]
  );
  const editModeContextValue = useMemo(
    () => ({
      ...editMode,
      isEditMode: isEditMode && !isPreviewMode,
      ...(publishedRevision === undefined ? {} : { publishedRevision }),
    }),
    [editMode, isEditMode, isPreviewMode, publishedRevision]
  );

  const characterDetails = <CharacterDetails {...details} />;
  const content = (
    <>
      <PageShell width='maximum' className='min-h-screen'>
        <EditModeContext value={editModeContextValue}>
          <PendingActionAwarenessProvider source={pendingAwareness}>
            {publishedHistory ? (
              <PublishedEntityHistoryProvider
                history={publishedHistory}
                item={{ name: details.character.id, type: 'character' }}
                {...(publishedRelatedHistory === undefined
                  ? {}
                  : { relatedHistory: publishedRelatedHistory })}
              >
                {characterDetails}
              </PublishedEntityHistoryProvider>
            ) : (
              characterDetails
            )}
          </PendingActionAwarenessProvider>
        </EditModeContext>
      </PageShell>

      {/* Edit mode toolbar */}
      {isEditMode && (
        <>
          <EditModeToolbar
            isDirty={isDirty}
            actionCount={getActionCount()}
            isPublishing={isPublishing}
            onDiscard={discardChanges}
            onPublish={handlePublish}
            advancedSubmit={advancedSubmit}
            pendingAwarenessUnavailable={pendingAwarenessUnavailable}
            pendingDraftSummary={pendingDraftSummary}
            pendingOverlap={pendingOverlap}
            onExitEditMode={exitEditMode}
            entityName={currentCharacterId}
            draftInfo={draftInfo}
            draftsSummary={draftsSummary}
            isTutorialEnabled
          />
        </>
      )}
    </>
  );
  return referencePage ? (
    <ReferencePageContent page={referencePage}>{content}</ReferencePageContent>
  ) : (
    content
  );
}

'use client';

import { useMemo } from 'react';
import dynamic from 'next/dynamic';

import type { PackedReferencePage } from '@/lib/gameData/published/reverseReferences';
import type { PublishedRevision } from '@/lib/gameData/published/revision';
import type { PublishedEntityHistory } from '@/context/PublishedEntityHistoryContext';
import type { Buff } from '@/data/types';
import type { EntityOwnerLookup } from '@/features/buffs/lib/traceDerivativeSourceOwners';
import ReferencePageContent from '@/features/shared/detail-view/ReferencePageContent';
import EditModePageShell from '@/components/ui/EditModePageShell';
import { PageLoadingState } from '@/components/ui/LoadingState';
import PublishedRevisionBoundary from '@/components/PublishedRevisionBoundary';

const BuffDetails = dynamic(() => import('@/features/buffs/components/buff-detail/BuffDetails'), {
  loading: () => <PageLoadingState type='detail' message='加载状态详情中...' />,
});

export default function BuffDetailsClient({
  buff,
  buffName,
  referencePage,
  publishedRevision,
  publishedHistory,
  entityOwners,
  entitiesRevision,
}: {
  buff: Buff;
  buffName: string;
  referencePage: PackedReferencePage;
  publishedRevision: `v1:${string}`;
  publishedHistory: PublishedEntityHistory;
  entityOwners: EntityOwnerLookup;
  entitiesRevision: PublishedRevision;
}) {
  const revisions = useMemo(() => ({ entities: entitiesRevision }), [entitiesRevision]);

  return (
    <PublishedRevisionBoundary revisions={revisions}>
      <EditModePageShell
        entityType='buffs'
        entityId={buffName}
        entityName={buffName}
        publishedRevision={publishedRevision}
        publishedHistory={publishedHistory}
      >
        <ReferencePageContent page={referencePage}>
          <BuffDetails buff={buff} entityOwners={entityOwners} />
        </ReferencePageContent>
      </EditModePageShell>
    </PublishedRevisionBoundary>
  );
}

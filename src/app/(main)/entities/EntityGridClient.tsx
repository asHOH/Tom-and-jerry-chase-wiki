'use client';

import dynamic from 'next/dynamic';

import { LOADING_COUNTS } from '@/constants/loadingCounts';
import { CatalogPageLoadingState } from '@/components/ui/LoadingState';

const EntityGridClient = dynamic(() => import('@/features/entities/entity-grid/EntityGrid'), {
  loading: () => (
    <CatalogPageLoadingState
      type='item-grid'
      message='加载衍生物列表中...'
      count={LOADING_COUNTS.entities}
    />
  ),
});

export default EntityGridClient;

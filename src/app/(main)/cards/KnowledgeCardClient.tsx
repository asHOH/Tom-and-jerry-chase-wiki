'use client';

import dynamic from 'next/dynamic';

import { LOADING_COUNTS } from '@/constants/loadingCounts';
import { CatalogPageLoadingState } from '@/components/ui/LoadingState';

const KnowledgeCardGrid = dynamic(
  () => import('@/features/knowledge-cards/components/knowledge-card-grid/KnowledgeCardGrid'),
  {
    loading: () => (
      <CatalogPageLoadingState
        type='knowledge-cards'
        message='加载知识卡列表中...'
        count={LOADING_COUNTS.knowledgeCards}
      />
    ),
  }
);

export default KnowledgeCardGrid;

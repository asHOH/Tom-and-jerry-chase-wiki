'use client';

import dynamic from 'next/dynamic';

import { LOADING_COUNTS } from '@/constants/loadingCounts';
import { CatalogPageLoadingState } from '@/components/ui/LoadingState';

const SpecialSkillClient = dynamic(
  () => import('@/features/special-skills/components/special-skill-grid/SpecialSkillGrid'),
  {
    loading: () => (
      <CatalogPageLoadingState
        type='special-skill-grid'
        message='加载特技列表中...'
        count={LOADING_COUNTS.specialSkills}
      />
    ),
  }
);

export default SpecialSkillClient;

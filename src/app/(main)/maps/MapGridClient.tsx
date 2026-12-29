'use client';

import dynamic from 'next/dynamic';

import { LOADING_COUNTS } from '@/constants/loadingCounts';
import { CatalogPageLoadingState } from '@/components/ui/LoadingState';

const MapGridClient = dynamic(() => import('@/features/maps/map-grid/MapGrid'), {
  loading: () => (
    <CatalogPageLoadingState
      type='item-grid'
      message='加载地图列表中...'
      count={LOADING_COUNTS.maps}
    />
  ),
});

export default MapGridClient;

'use client';

import type { PublishableEntityType } from '@/lib/gameData/publishableEntityTypes';
import type { PublishedDomainReadModel } from '@/lib/gameData/published/types';
import { useEditableDomain } from '@/hooks/useEditableGameData';
import { usePublishedRevision } from '@/hooks/usePublishedRevision';

export type CatalogProps<K extends PublishableEntityType> = {
  description?: string;
  model: PublishedDomainReadModel<K>;
};

export function useCatalogData<K extends PublishableEntityType>(
  model: PublishedDomainReadModel<K>
) {
  usePublishedRevision(model.entityType, model.revision);
  const [data] = useEditableDomain(model.entityType, model.data);
  return data;
}

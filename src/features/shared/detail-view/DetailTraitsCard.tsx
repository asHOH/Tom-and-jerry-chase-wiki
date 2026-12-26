import { useTraitsData } from '@/context/TraitsContext';
import type { SingleItem } from '@/data/types';

import SingleItemTraitsText from '../components/SingleItemTraitsText';
import { filterTraitsBySingleItem } from '../traits/filterTraitsBySingleItem';
import { buildRelatedDetailCard } from './buildRelatedDetailCard';
import DetailRelatedCard from './DetailRelatedCard';

type DetailTraitsCardProps = {
  singleItem: SingleItem;
};

export default function DetailTraitsCard({ singleItem }: DetailTraitsCardProps) {
  const traits = useTraitsData();
  const card = buildRelatedDetailCard(
    singleItem,
    '互动特性',
    (item) => filterTraitsBySingleItem(item, 'default', true, traits).length,
    (item) => <SingleItemTraitsText singleItem={item} />
  );
  return card && <DetailRelatedCard {...card} color='lime' lazyMountContent keepEmptyItems />;
}

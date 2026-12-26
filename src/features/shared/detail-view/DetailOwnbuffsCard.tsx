import { getSingleItemOwnedBuffs } from '@/lib/singleItemOwnbuffs';
import type { SingleItem } from '@/data/types';

import SingleItemOwnbuffsCard from '../components/SingleItemOwnbuffsCard';
import { buildRelatedDetailCard } from './buildRelatedDetailCard';
import DetailRelatedCard from './DetailRelatedCard';

type DetailOwnbuffsCardProps = {
  singleItem: SingleItem;
};

export default function DetailOwnbuffsCard({ singleItem }: DetailOwnbuffsCardProps) {
  const hashTargets = new Set<string>();
  const card = buildRelatedDetailCard(
    singleItem,
    '相关状态',
    (item) => {
      const buffs = getSingleItemOwnedBuffs(item);
      for (const { id } of buffs) hashTargets.add(`buff-${id}`);
      return buffs.length;
    },
    (item) => <SingleItemOwnbuffsCard singleItem={item} />
  );
  if (!card) return null;

  return (
    <DetailRelatedCard
      {...card}
      color='blue'
      lazyMountContent
      keepEmptyItems
      openOnHashTargets={[...hashTargets].join(' ')}
    />
  );
}

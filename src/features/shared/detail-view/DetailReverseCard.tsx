import singleItemRreverse from '@/lib/singleItemReverse';
import type { SingleItem } from '@/data/types';

import SingleItemReverseCard from '../components/SingleItemReverseCard';
import { buildRelatedDetailCard } from './buildRelatedDetailCard';
import DetailRelatedCard from './DetailRelatedCard';

type DetailReverseCardProps = {
  singleItem: SingleItem;
};

export default function DetailReverseCard({ singleItem }: DetailReverseCardProps) {
  const card = buildRelatedDetailCard(
    singleItem,
    '引用项',
    (item) => singleItemRreverse(item).length,
    (item) => <SingleItemReverseCard singleItem={item} />
  );
  return card && <DetailRelatedCard {...card} color='yellow' lazyMountContent />;
}

import { getSingleItemOwnedBuffs } from '@/lib/singleItemOwnbuffs';
import { getSingleItemPrototype } from '@/lib/singleItemTools';
import type { SingleItem } from '@/data/types';

import SingleItemOwnbuffsCard from '../components/SingleItemOwnbuffsCard';
import DetailRelatedCard from './DetailRelatedCard';
import { getOwnEntities } from './getOwnEntities';

type DetailOwnbuffsCardProps = {
  singleItem: SingleItem;
};

export default function DetailOwnbuffsCard({ singleItem }: DetailOwnbuffsCardProps) {
  const ownEntities = getOwnEntities(singleItem);
  const ownPrototypes = getSingleItemPrototype(singleItem);
  const relatedItems = [singleItem, ...ownEntities, ...ownPrototypes];
  const ownedBuffsByItem = relatedItems.map((item) => getSingleItemOwnedBuffs(item));
  const numberOfOwnbuffs = ownedBuffsByItem.map((ownedBuffs) => ownedBuffs.length);
  const totalOwnbuffs = numberOfOwnbuffs.reduce((a, b) => a + b, 0);

  if (totalOwnbuffs === 0) {
    return null;
  }

  const hasRelatedItems = ownEntities.length > 0 || ownPrototypes.length > 0;

  const openOnHashTargets = [
    ...new Set(ownedBuffsByItem.flatMap((ownedBuffs) => ownedBuffs.map(({ id }) => `buff-${id}`))),
  ].join(' ');

  const items = [
    {
      id: '0',
      title: `${singleItem.name}(${numberOfOwnbuffs[0]})`,
      children: <SingleItemOwnbuffsCard singleItem={singleItem} />,
      count: numberOfOwnbuffs[0] ?? 0,
      activeColor: 'orange' as const,
    },

    ...ownEntities.map((entity, key) => {
      const count = numberOfOwnbuffs[key + 1] ?? 0;
      return {
        id: String(key + 1),
        title: `${entity.name}${entity.name === singleItem.name ? '-衍生物' : ''}(${count})`,
        children: <SingleItemOwnbuffsCard singleItem={entity} />,
        count,
        activeColor: 'orange' as const,
      };
    }),

    ...ownPrototypes.map((prototype, key) => {
      const index = ownEntities.length + key + 1;
      const count = numberOfOwnbuffs[index] ?? 0;
      return {
        id: String(index),
        title: `${prototype.name}${prototype.name === singleItem.name ? '-原型' : ''}(${count})`,
        children: <SingleItemOwnbuffsCard singleItem={prototype} />,
        count,
        activeColor: 'orange' as const,
      };
    }),
  ];

  return (
    <DetailRelatedCard
      title={`${singleItem.name}${ownEntities.length > 0 ? '及其衍生物' : ''}${ownPrototypes.length > 0 ? '和原型' : ''}的相关状态(${totalOwnbuffs})`}
      color='blue'
      items={items}
      singleContent={<SingleItemOwnbuffsCard singleItem={singleItem} />}
      lazyMountContent
      keepEmptyItems={hasRelatedItems}
      openOnHashTargets={openOnHashTargets}
    />
  );
}

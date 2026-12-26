import type { ReactNode } from 'react';

import { getSingleItemPrototype } from '@/lib/singleItemTools';
import type { SingleItem } from '@/data/types';

import { getOwnEntities } from './getOwnEntities';

export function buildRelatedDetailCard(
  root: SingleItem,
  section: string,
  countFor: (item: SingleItem) => number,
  renderItem: (item: SingleItem) => ReactNode
) {
  const entities = getOwnEntities(root);
  const prototypes = getSingleItemPrototype(root);
  const group = (item: SingleItem, suffix: string) => ({
    item,
    label: item.name === root.name ? item.name + suffix : item.name,
    count: countFor(item),
  });
  const groups = [
    group(root, ''),
    ...entities.map((item) => group(item, '-衍生物')),
    ...prototypes.map((item) => group(item, '-原型')),
  ];
  const total = groups.reduce((sum, { count }) => sum + count, 0);
  if (total === 0) return null;

  // Assign IDs before DetailRelatedCard filters empty tabs so selection stays with the item.
  const items = groups.map(({ item, label, count }, index) => ({
    id: String(index),
    title: `${label}(${count})`,
    count,
    children: renderItem(item),
    activeColor: 'orange' as const,
  }));
  const subject =
    root.name + (entities.length ? '及其衍生物' : '') + (prototypes.length ? '和原型' : '');
  return { title: `${subject}的${section}(${total})`, items, singleContent: items[0]?.children };
}

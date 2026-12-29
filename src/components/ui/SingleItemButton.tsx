import { useMemo } from 'react';

import { cn, getTypeLabelColors } from '@/lib/design';
import {
  getSingleItemFactionId,
  getSingleItemHref,
  getSingleItemImageUrl,
} from '@/lib/singleItemTools';
import { FACTION_NAMES } from '@/constants/factions';
import type { SingleItemOrGroup } from '@/data/types';
import Image from '@/components/Image';

interface SingleItemButtonProps {
  singleItem: SingleItemOrGroup;
  size?: 'default' | 'small';
}

export default function SingleItemButton({ singleItem, size = 'default' }: SingleItemButtonProps) {
  const skillFaction =
    singleItem.type === 'specialSkill'
      ? (singleItem.factionId ?? getSingleItemFactionId(singleItem))
      : undefined;
  const colors = getTypeLabelColors(singleItem.type, skillFaction);

  // 根据 size 计算样式类名
  const sizeClasses = useMemo(() => {
    switch (size) {
      case 'small':
        return {
          li: 'h-8', // 更小的列表项高度
          image: 'h-7 w-7', // 更小的图片尺寸
          text: 'text-xs', // 更小的文字
          padding: 'px-1.5', // 更小的内边距
          gap: 'gap-1', // 更小的间距
        };
      case 'default':
      default:
        return {
          li: 'h-11', // 默认高度
          image: 'h-10 w-10', // 默认图片尺寸
          text: 'text-sm', // 默认文字大小
          padding: 'px-2', // 默认内边距
          gap: 'gap-2', // 默认间距
        };
    }
  }, [size]);

  return (
    <li
      key={singleItem.name}
      className={cn(
        'flex items-center overflow-hidden rounded-lg transition-all hover:-translate-y-1',
        sizeClasses.li
      )}
      style={colors}
    >
      <a
        href={getSingleItemHref(singleItem)}
        className={cn('flex h-full w-full items-center', sizeClasses.gap, sizeClasses.padding)}
        tabIndex={0}
      >
        <Image
          src={getSingleItemImageUrl(singleItem)}
          alt=''
          className={cn('object-contain py-0.5', sizeClasses.image)}
          width={size === 'small' ? 64 : 90} // 根据 size 调整图片宽度
          height={size === 'small' ? 64 : 90} // 根据 size 调整图片高度
        />
        <span className={cn('truncate', sizeClasses.text)}>
          {skillFaction && `${FACTION_NAMES[skillFaction]}‐`}
          {singleItem.name}
        </span>
      </a>
    </li>
  );
}

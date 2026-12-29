import { getCardCostColors, getCardRankColors } from '@/lib/design';
import type { KnowledgeCardDisplayProps } from '@/lib/types';
import CatalogCard from '@/components/ui/CatalogCard';
import Tag from '@/components/ui/Tag';

export default function KnowledgeCardDisplay({
  id,
  name = id,
  rank,
  cost,
  imageUrl,
  preload = false,
}: KnowledgeCardDisplayProps) {
  return (
    <CatalogCard
      title={name}
      imageSrc={imageUrl}
      imageAlt=''
      href={`/cards/${id}`}
      ariaLabel={`查看${name}知识卡详情，${rank}级，${cost}费`}
      imageSize='KNOWLEDGECARD_CARD'
      preload={preload}
      contentClassName='px-3'
      titleClassName='mb-1 text-lg'
      tagsAriaLabel='卡片属性'
      tags={
        <>
          <Tag colorStyles={getCardRankColors(rank, false)} size='xs' margin='compact'>
            {rank}级
          </Tag>
          <Tag colorStyles={getCardCostColors(cost, false)} size='xs' margin='compact'>
            {cost}费
          </Tag>
        </>
      }
    />
  );
}

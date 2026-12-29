import { getItemSourceColors, getItemTypeColors } from '@/lib/design';
import type { PublishedGameDataByType } from '@/lib/gameData/published/types';
import CatalogCard from '@/components/ui/CatalogCard';
import Tag from '@/components/ui/Tag';

export default function ItemCardDisplay({
  entry: item,
}: {
  entry: PublishedGameDataByType['items'][string];
}) {
  return (
    <CatalogCard
      title={item.name}
      imageSrc={item.imageUrl}
      imageAlt=''
      href={`/items/${encodeURIComponent(item.name)}`}
      ariaLabel={`查看${item.name}道具详情`}
      contentClassName='px-3'
      tagsAriaLabel='道具属性'
      tags={
        <>
          <Tag size='xs' margin='compact' colorStyles={getItemTypeColors(item.itemtype)}>
            {item.itemtype.slice(0, 2)}
          </Tag>
          <Tag size='xs' margin='compact' colorStyles={getItemSourceColors(item.itemsource)}>
            {item.itemsource.slice(0, 2)}
          </Tag>
        </>
      }
    />
  );
}

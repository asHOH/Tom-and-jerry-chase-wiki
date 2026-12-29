import { getMapSizeColors, getMapTypeColors } from '@/lib/design';
import type { PublishedGameDataByType } from '@/lib/gameData/published/types';
import CatalogCard from '@/components/ui/CatalogCard';
import Tag from '@/components/ui/Tag';

export default function MapCardDisplay({
  entry: map,
}: {
  entry: PublishedGameDataByType['maps'][string];
}) {
  return (
    <CatalogCard
      title={map.name}
      imageSrc={map.imageUrl}
      imageAlt=''
      href={`/maps/${encodeURIComponent(map.name)}`}
      ariaLabel={`查看${map.name}地图详情`}
      truncateTitle
      tagsAriaLabel='地图属性'
      tags={
        <>
          <Tag size='sm' margin='compact' colorStyles={getMapTypeColors(map.type)}>
            {map.type}
          </Tag>
          {map.size && (
            <Tag size='sm' margin='compact' colorStyles={getMapSizeColors(map.size)}>
              {map.size}
            </Tag>
          )}
        </>
      }
    />
  );
}

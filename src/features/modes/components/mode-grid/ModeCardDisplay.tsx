import { getModeTypeColors } from '@/lib/design';
import type { PublishedGameDataByType } from '@/lib/gameData/published/types';
import CatalogCard from '@/components/ui/CatalogCard';
import Tag from '@/components/ui/Tag';

export default function ModeCardDisplay({
  entry: mode,
}: {
  entry: PublishedGameDataByType['modes'][string];
}) {
  return (
    <CatalogCard
      title={mode.name}
      truncateTitle
      imageSrc={mode.imageUrl}
      imageAlt=''
      href={`/modes/${encodeURIComponent(mode.name)}`}
      ariaLabel={`查看${mode.name}模式详情`}
      tagsAriaLabel='模式属性'
      tags={
        <Tag size='xs' margin='compact' colorStyles={getModeTypeColors(mode.type)}>
          {mode.type}
        </Tag>
      }
    />
  );
}

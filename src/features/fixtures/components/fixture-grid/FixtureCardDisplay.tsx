import { getFixtureTypeColors } from '@/lib/design';
import type { PublishedGameDataByType } from '@/lib/gameData/published/types';
import CatalogCard from '@/components/ui/CatalogCard';
import Tag from '@/components/ui/Tag';

export default function FixtureCardDisplay({
  entry: fixture,
}: {
  entry: PublishedGameDataByType['fixtures'][string];
}) {
  const types = typeof fixture.type === 'string' ? [fixture.type] : fixture.type;
  return (
    <CatalogCard
      title={fixture.name}
      imageSrc={fixture.imageUrl}
      imageAlt=''
      href={`/fixtures/${encodeURIComponent(fixture.name)}`}
      ariaLabel={`查看${fixture.name}物件详情`}
      tagsAriaLabel='物件属性'
      tags={types.map((type) => (
        <Tag size='xs' margin='compact' colorStyles={getFixtureTypeColors(type)} key={type}>
          {type === 'NPC' ? 'NPC' : type === '可交互' ? '交互' : type.slice(0, 2)}
        </Tag>
      ))}
    />
  );
}

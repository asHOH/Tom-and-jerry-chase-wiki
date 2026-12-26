import { useState } from 'react';

import type { DeepReadonly } from '@/types/deep-readonly';
import { getFactionButtonColors } from '@/lib/design';
import { FACTION_FULL_NAMES } from '@/constants/factions';
import type { Achievement } from '@/data/types';
import EntityCardFrame from '@/components/ui/EntityCardFrame';
import Tag from '@/components/ui/Tag';
import Image from '@/components/Image';

export default function AchievementCardDisplay({
  achievement,
}: {
  achievement: DeepReadonly<Achievement>;
}) {
  const { name, factionId, score, imageUrl, unuseImage } = achievement;
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const colors = getFactionButtonColors(factionId);

  return (
    <EntityCardFrame
      variant='catalog'
      href={`/achievements/${factionId}/${encodeURIComponent(name)}`}
      aria-label={`查看${name}成就详情`}
      className='py-3 text-center'
    >
      <h3 className='mb-1.5 flex items-center justify-center gap-1 text-lg font-bold text-gray-800 dark:text-white'>
        {!unuseImage && imageUrl && failedImage !== imageUrl && (
          <Image
            src={imageUrl}
            alt=''
            width={24}
            height={24}
            className='size-6 object-contain'
            onError={() => setFailedImage(imageUrl)}
          />
        )}
        {name}
      </h3>
      <div role='group' aria-label='成就阵营' className='flex flex-wrap justify-center gap-1'>
        <Tag size='xs' margin='compact' colorStyles={colors} className='px-1.5'>
          {FACTION_FULL_NAMES[factionId]}
        </Tag>
        <Tag size='xs' margin='compact' colorStyles={colors} className='px-1.5'>
          {score}分
        </Tag>
      </div>
    </EntityCardFrame>
  );
}

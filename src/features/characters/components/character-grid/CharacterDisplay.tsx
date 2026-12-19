'use client';

import { useMemo } from 'react';

import { cn, getPositioningTagColors } from '@/lib/design';
import { CharacterDisplayProps } from '@/lib/types';
import { useMobile } from '@/hooks/useMediaQuery';
import { useEditMode } from '@/context/EditModeContext';
import {
  getPositioningTagLevel,
  isPositioningTagVisible,
  sortPositioningTags,
} from '@/constants/positioningTagSequences';
import type { FactionId } from '@/data/types';
import { characterFactionById } from '@/features/characters/data/characterMetadata';
import EntityCardFrame from '@/components/ui/EntityCardFrame';
import GameImage from '@/components/ui/GameImage';
import Tag from '@/components/ui/Tag';
import Image from '@/components/Image';

export default function CharacterDisplay({
  id,
  name,
  imageUrl,
  positioningTags,
  factionId,
  preload = false,
  isEntryCard = false, // Add the new prop
}: CharacterDisplayProps & { preload?: boolean; isEntryCard?: boolean }) {
  const { isEditMode } = useEditMode();
  const isMobile = useMobile();

  const sortedPositioningTags = useMemo(() => {
    if (!positioningTags || positioningTags.length === 0) return [];
    return sortPositioningTags(
      positioningTags.filter((tag) =>
        isPositioningTagVisible(getPositioningTagLevel(tag), isEditMode)
      ),
      factionId as FactionId
    );
  }, [positioningTags, factionId, isEditMode]);

  const isUserCharacter = !Object.hasOwn(characterFactionById, id);
  const href = isUserCharacter
    ? '/characters/user/' + encodeURIComponent(id) + '?edit=1'
    : '/characters/' + id;

  return (
    <EntityCardFrame
      variant='portrait'
      href={href}
      preserveEditParam={isUserCharacter}
      role='button'
      aria-label={`查看${name}角色详情`}
      className={cn(
        isEntryCard && 'border-border bg-surface-sunken border-2 border-dashed opacity-60'
      )}
    >
      <GameImage
        src={imageUrl}
        alt=''
        size='CHARACTER_CARD'
        className={cn('group-hover:scale-105', isMobile && 'h-40 w-auto')}
        preload={preload}
      />
      <div className={cn('pt-1 text-center', isMobile ? 'pb-3' : 'px-3 pb-5')}>
        <h2
          className={cn(
            'font-bold whitespace-pre dark:text-white',
            isMobile ? 'text-lg' : 'mb-2 text-xl'
          )}
        >
          {name}
        </h2>

        {sortedPositioningTags && sortedPositioningTags.length > 0 && (
          <div
            className={cn('flex flex-wrap justify-center gap-1', !isMobile && 'mt-2')}
            role='list'
            aria-label='角色定位标签'
          >
            {sortedPositioningTags.map((tag, index) => {
              const weaponImageUrl = tag.weaponImageUrl;

              return (
                <div key={index} role='listitem' className='relative'>
                  <Tag
                    colorStyles={getPositioningTagColors(
                      tag.tagName,
                      getPositioningTagLevel(tag),
                      false,
                      factionId as FactionId
                    )}
                    size={isMobile ? 'xxs' : 'xs'}
                    margin='compact'
                  >
                    {tag.tagName}
                  </Tag>
                  {weaponImageUrl && (
                    <div className='bg-surface/40 border-border absolute -top-2 -right-0.5 flex h-4.5 w-4.5 items-center justify-center rounded-full border'>
                      <Image
                        src={weaponImageUrl}
                        alt={`武器${tag.weapon}`}
                        width={14}
                        height={14}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </EntityCardFrame>
  );
}

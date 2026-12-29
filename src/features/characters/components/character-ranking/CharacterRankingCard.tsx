'use client';

import { memo } from 'react';

import { getCardRankColors } from '@/lib/design';
import { getRankDisplayName, RankedCharacter } from '@/features/characters/utils/ranking';
import EntityCardFrame from '@/components/ui/EntityCardFrame';
import Tag from '@/components/ui/Tag';
import Image from '@/components/Image';

interface CharacterRankingCardProps {
  rankedCharacter: RankedCharacter;
  // This controls the color only
  rankGroupIndex?: number | undefined;
  preload?: boolean;
}

function CharacterRankingCard({
  rankedCharacter,
  rankGroupIndex = rankedCharacter.rank,
  preload = false,
}: CharacterRankingCardProps) {
  const { character, rank, formattedValue } = rankedCharacter;

  const rankColors = getCardRankColors(['S', 'A', 'B'][rankGroupIndex - 1] ?? 'C', false);

  return (
    <EntityCardFrame
      variant='catalog'
      href={`/characters/${character.id}`}
      role='button'
      aria-label={`查看${character.id}角色详情，排名第${rank}名，数值${formattedValue}`}
    >
      {/* Character Image */}
      <div className='flex justify-center pt-4'>
        <div className='h-20 w-20'>
          <Image
            src={character.imageUrl || `/images/${character.factionId}s/${character.id}.png`}
            alt=''
            width={80}
            height={80}
            className='object-cover transition-transform duration-200 hover:scale-105'
            preload={preload}
          />
        </div>
      </div>

      <div className='mt-4 px-3 pt-1 pb-3 text-center'>
        {/* Character Name */}
        <h3 className='mb-2 text-lg font-bold text-gray-800 dark:text-white'>{character.id}</h3>

        {/* Rank and Value Tags */}
        <div
          className='flex items-center justify-center gap-1.5 text-sm text-gray-600 dark:text-gray-300'
          role='group'
          aria-label='角色排名信息'
        >
          <Tag colorStyles={rankColors} size='xs' margin='compact'>
            {getRankDisplayName(rank)}
          </Tag>
          <Tag colorStyles={rankColors} size='xs' margin='compact'>
            {formattedValue}
          </Tag>
        </div>
      </div>
    </EntityCardFrame>
  );
}

export default memo(CharacterRankingCard);

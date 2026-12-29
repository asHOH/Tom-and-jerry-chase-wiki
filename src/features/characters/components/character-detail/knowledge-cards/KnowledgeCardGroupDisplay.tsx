'use client';

import React from 'react';

import type { DeepReadonly } from '@/types/deep-readonly';
import { cn, getKnowledgeCardGroupMetaColors } from '@/lib/design';
import { useEditableEntity } from '@/hooks/useEditableGameData';
import { useMobile } from '@/hooks/useMediaQuery';
import { useDarkMode } from '@/context/DarkModeContext';
import { contributors, type Contributor } from '@/data/contributors';
import { isHiddenContributorNickname } from '@/data/hiddenContributorNicknames';
import type { CardGroup } from '@/data/types';
import {
  buildTreeStructure,
  calculateMaxCostForTree,
  flattenCardGroup,
  getKnowledgeCardCostStyles,
  OPTIONAL_CARD_ID,
} from '@/features/knowledge-cards/utils/sections';
import type { KnowledgeCardViewMode } from '@/features/settings/localPreferences';
import { editable } from '@/components/ui/editable';
import IconButton, { getIconButtonIconClassName } from '@/components/ui/IconButton';
import Tag from '@/components/ui/Tag';
import Tooltip from '@/components/ui/Tooltip';
import { PencilSquareIcon, PlusIcon, TrashIcon } from '@/components/icons/CommonIcons';

import { usePublishedCharacter } from '../PublishedCharacterContext';
import TreeCardDisplay from './TreeCardDisplay';

function useCharacterSnapshot(characterId: string) {
  const publishedCharacter = usePublishedCharacter(characterId);
  const [character] = useEditableEntity(
    { entityType: 'characters', entityId: characterId },
    publishedCharacter
  );
  return character;
}

const e = editable('characters');

const PRIORITY_WARNING_VISIBLE_FROM = Date.parse('2026-09-03T00:00:00+08:00');
const MAX_TIMEOUT_MS = 2_147_483_647;

const subscribeToPriorityWarningVisibility = (onVisible: () => void) => {
  let timeoutId: number | undefined;

  const scheduleVisibilityCheck = () => {
    const remainingTime = PRIORITY_WARNING_VISIBLE_FROM - Date.now();
    if (remainingTime <= 0) {
      onVisible();
      return;
    }

    timeoutId = window.setTimeout(scheduleVisibilityCheck, Math.min(remainingTime, MAX_TIMEOUT_MS));
  };

  if (Date.now() < PRIORITY_WARNING_VISIBLE_FROM) {
    scheduleVisibilityCheck();
  }

  return () => {
    if (timeoutId !== undefined) window.clearTimeout(timeoutId);
  };
};

const useShouldShowPriorityWarnings = () =>
  React.useSyncExternalStore(
    subscribeToPriorityWarningVisibility,
    () => Date.now() >= PRIORITY_WARNING_VISIBLE_FROM,
    () => false
  );

function getMissingCardWarning(combinations: readonly (readonly string[])[]): string | null {
  const warnings: string[] = [];
  if (combinations.some((cards) => !cards.includes('S-铁血'))) warnings.push('无铁血');
  if (combinations.some((cards) => !cards.includes('C-救救我'))) warnings.push('无救救我');
  if (combinations.some((cards) => !cards.includes('S-舍己') && !cards.includes('S-无畏')))
    warnings.push('无救援卡');
  return warnings.length ? '该卡组' + warnings.join('、') + '，慎用' : null;
}

const getPriorityWarningMessage = (
  cardId: string,
  getCardPriority: (cardId: string) => string | undefined,
  isEditMode: boolean,
  shouldShowPriorityWarnings: boolean
) => {
  if (!shouldShowPriorityWarnings || isEditMode || getCardPriority(cardId) !== '3级质变') {
    return null;
  }

  const cardName = cardId.split('-')[1];
  return cardName ? `${cardName}建议升到三级再佩戴` : null;
};

type GroupMetaRowProps = {
  contributor: string | undefined;
  contributorInformation: Contributor | undefined;
  isEditMode: boolean;
  missingWarningMessage: string | null;
};

const GroupMetaRow = ({
  contributor,
  contributorInformation,
  isEditMode,
  missingWarningMessage,
}: GroupMetaRowProps) => {
  const shouldShowContributor =
    !!contributor && !isEditMode && !isHiddenContributorNickname(contributor);
  if (!shouldShowContributor && !missingWarningMessage) {
    return null;
  }

  const contributorTagStyles = getKnowledgeCardGroupMetaColors('contributor');
  const warningTagStyles = getKnowledgeCardGroupMetaColors('missingWarning');

  return (
    <div className='ml-11 flex flex-wrap items-center gap-1 sm:ml-12 md:ml-13 lg:ml-14'>
      {shouldShowContributor && (
        <Tag size='xs' margin='micro' className='opacity-80' colorStyles={contributorTagStyles}>
          推荐人：
          {(contributorInformation?.description !== undefined && (
            <Tooltip content={contributorInformation.description}>
              {contributorInformation.name}
            </Tooltip>
          )) ||
            contributor}
        </Tag>
      )}
      {missingWarningMessage && (
        <Tag
          size='xs'
          margin='micro'
          className='items-center gap-1 opacity-80'
          colorStyles={warningTagStyles}
        >
          {missingWarningMessage}
        </Tag>
      )}
    </div>
  );
};

type GroupDescriptionBlockProps = {
  description: string | undefined;
  isEditMode: boolean;
  descriptionPath: string;
};

type KnowledgeCardGroupDisplayProps = {
  group: DeepReadonly<CardGroup[]>;
  index: number;
  description: string | undefined;
  isEditMode: boolean;
  viewMode: KnowledgeCardViewMode;
  handleSelectCard: (cardName: string, characterId: string) => void;
  characterId: string;
  handleEditClick: (index: number) => void;
  onRemoveGroup: (index: number) => void;
  getCardCost: (cardId: string) => number;
  getCardRank: (cardId: string) => string;
  imageBasePath: string;
  descriptionPath: string;
  contributor: string | undefined;
  getCardPriority: (cardId: string) => string | undefined;
  onConvertToGroupSet?: (index: number) => void;
  isGeneral?: boolean;
};

const GroupDescriptionBlock = ({
  description,
  isEditMode,
  descriptionPath,
}: GroupDescriptionBlockProps) => {
  if (!description && !isEditMode) {
    return null;
  }

  return (
    <div
      className={cn('bg-surface-sunken rounded-lg p-2 sm:p-3', 'ml-11 sm:ml-12 md:ml-13 lg:ml-14')}
    >
      <e.div
        path={descriptionPath}
        initialValue={description ?? ''}
        className='text-sm text-gray-700 dark:text-gray-300'
        enableEdit={isEditMode}
      />
    </div>
  );
};

export function KnowledgeCardGroupDisplay({
  group,
  index,
  description,
  isEditMode,
  viewMode,
  handleSelectCard,
  characterId,
  handleEditClick,
  onRemoveGroup,
  getCardCost,
  getCardRank,
  imageBasePath,
  descriptionPath,
  contributor,
  getCardPriority,
  onConvertToGroupSet,
  isGeneral = false,
}: KnowledgeCardGroupDisplayProps) {
  const charSnap = useCharacterSnapshot(characterId);
  const [isDarkMode] = useDarkMode();
  const shouldShowPriorityWarnings = useShouldShowPriorityWarnings();
  const normalizedGroup = group as unknown as readonly CardGroup[];
  const isSqueezedView = viewMode === 'compact';
  const isHybridMode = viewMode === 'hybrid';

  const isMobile = useMobile();
  const isMouseFaction = charSnap?.factionId === 'mouse';
  const contributorInformation = contributors.find(
    (item) => item.id === contributor || item.name === contributor
  );
  const canEdit = isEditMode && !isGeneral;

  const treeStructure = buildTreeStructure(normalizedGroup);
  const combinations = flattenCardGroup(normalizedGroup);
  const maxCost = calculateMaxCostForTree(combinations, getCardCost);
  const hasAnyOptional = combinations.some((combo) => combo.includes(OPTIONAL_CARD_ID));
  const missingWarningMessage =
    !canEdit && isMouseFaction ? getMissingCardWarning(combinations) : null;

  const { containerClass, tooltipContent } = getKnowledgeCardCostStyles(maxCost);

  return (
    <div className='flex flex-col space-y-2'>
      <div className='flex items-start gap-0.5 sm:gap-1 md:gap-2 lg:gap-4'>
        <Tooltip content={tooltipContent} className='border-none'>
          <div
            className={cn(
              'flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold',
              containerClass
            )}
          >
            {maxCost}
          </div>
        </Tooltip>

        <div className='flex min-w-0 flex-1'>
          <TreeCardDisplay
            tree={treeStructure}
            isEditMode={canEdit}
            isSqueezedView={isSqueezedView}
            handleSelectCard={handleSelectCard}
            characterId={characterId}
            getCardRank={getCardRank}
            imageBasePath={imageBasePath}
            isOptionalCard={(cardId) => cardId === OPTIONAL_CARD_ID && hasAnyOptional}
            isFoldedMode={isMobile}
            isDarkMode={isDarkMode}
            isHybridMode={isHybridMode}
            getCardPriorityWarning={(cardId) =>
              getPriorityWarningMessage(
                cardId,
                getCardPriority,
                canEdit,
                shouldShowPriorityWarnings
              )
            }
          />
        </div>

        {canEdit && (
          <div className='flex flex-col gap-2'>
            <IconButton
              type='button'
              aria-label='编辑知识卡组'
              onClick={() => handleEditClick(index)}
              variant='edit'
              size='md'
            >
              <PencilSquareIcon className={getIconButtonIconClassName('md')} aria-hidden='true' />
            </IconButton>
            <IconButton
              type='button'
              aria-label='添加内部卡组'
              onClick={() => onConvertToGroupSet?.(index)}
              variant='add'
              size='md'
            >
              <PlusIcon className={getIconButtonIconClassName('md')} aria-hidden='true' />
            </IconButton>
            <IconButton
              type='button'
              aria-label='移除知识卡组'
              onClick={() => onRemoveGroup(index)}
              variant='delete'
              size='md'
            >
              <TrashIcon className={getIconButtonIconClassName('md')} aria-hidden='true' />
            </IconButton>
          </div>
        )}
      </div>

      <GroupMetaRow
        contributor={contributor}
        contributorInformation={contributorInformation}
        isEditMode={canEdit}
        missingWarningMessage={missingWarningMessage}
      />

      <GroupDescriptionBlock
        description={description}
        isEditMode={canEdit}
        descriptionPath={descriptionPath}
      />
    </div>
  );
}

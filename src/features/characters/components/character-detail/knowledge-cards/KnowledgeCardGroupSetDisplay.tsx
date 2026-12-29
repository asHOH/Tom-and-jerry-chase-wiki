import { useEffect, useState } from 'react';

import type { DeepReadonly } from '@/types/deep-readonly';
import { cn } from '@/lib/design';
import { useAppContext } from '@/context/AppContext';
import type { KnowledgeCardGroupSet } from '@/data/types';
import type { KnowledgeCardViewMode } from '@/features/settings/localPreferences';
import Button from '@/components/ui/Button';
import { editable } from '@/components/ui/editable';
import IconButton, { getIconButtonIconClassName } from '@/components/ui/IconButton';
import { PlusIcon, TrashIcon } from '@/components/icons/CommonIcons';

import { KnowledgeCardGroupDisplay } from './KnowledgeCardGroupDisplay';

const e = editable('characters');

type KnowledgeCardGroupSetDisplayProps = {
  groupSet: DeepReadonly<KnowledgeCardGroupSet>;
  topIndex: number;
  isEditMode: boolean;
  characterId: string;
  viewMode: KnowledgeCardViewMode;
  handleSelectCard: (cardName: string, characterId: string) => void;
  handleEditClick: (topIndex: number, innerIndex?: number) => void;
  onRemoveInnerGroup: (topIndex: number, innerIndex: number) => void;
  onRemoveGroup: (index: number) => void;
  onEditGroupSetMetadata: (
    topIndex: number,
    field: 'id' | 'description' | 'detailedDescription' | 'defaultFolded',
    value: string | boolean | undefined
  ) => void;
  onAddInnerGroup?: (topIndex: number) => void;
  getCardCost: (cardId: string) => number;
  getCardRank: (cardId: string) => string;
  imageBasePath: string;
  getCardPriority: (cardId: string) => string | undefined;
  isGeneral?: boolean;
};

const KnowledgeCardGroupSetDisplay = ({
  groupSet,
  topIndex,
  isEditMode,
  characterId,
  viewMode,
  handleSelectCard,
  handleEditClick,
  onRemoveInnerGroup,
  onRemoveGroup,
  onEditGroupSetMetadata,
  onAddInnerGroup,
  getCardCost,
  getCardRank,
  imageBasePath,
  getCardPriority,
  isGeneral = false,
}: KnowledgeCardGroupSetDisplayProps) => {
  const { isDetailedView } = useAppContext();
  const canEdit = isEditMode && !isGeneral;
  const [isOpen, setIsOpen] = useState(() => !groupSet.defaultFolded);

  useEffect(() => {
    setIsOpen(canEdit || !groupSet.defaultFolded);
  }, [canEdit, groupSet.defaultFolded]);

  const toggleOpen = () => {
    if (!canEdit) {
      setIsOpen((prev) => !prev);
    }
  };

  return (
    <div
      className={cn(
        'transition-all',
        isOpen ? 'duration-300 ease-out' : 'duration-200 ease-in',
        isOpen ? 'mb-2' : 'mb-0'
      )}
    >
      <div className='flex items-center justify-between gap-2'>
        <Button
          variant='unstyled'
          type='button'
          aria-label={isOpen ? `折叠${groupSet.id}` : `展开${groupSet.id}`}
          className={cn(
            'flex-1 py-1 text-left text-2xl font-bold focus:outline-none dark:text-white',
            { 'cursor-pointer': !canEdit }
          )}
          {...(canEdit ? {} : { onClick: toggleOpen })}
        >
          <e.h3
            path={`knowledgeCardGroups.${topIndex}.id`}
            initialValue={groupSet.id}
            onSave={(v) => onEditGroupSetMetadata(topIndex, 'id', v)}
            className='pl-1 text-lg'
            enableEdit={canEdit}
          />
        </Button>

        {canEdit && (
          <div className='flex gap-2'>
            <div className='flex items-center gap-1 text-xs'>
              <span className='text-muted-foreground text-xs'>显示方式:</span>
              <label className='flex cursor-pointer items-center gap-1'>
                <input
                  type='checkbox'
                  checked={groupSet.defaultFolded}
                  onChange={() => {
                    onEditGroupSetMetadata(topIndex, 'defaultFolded', !groupSet.defaultFolded);
                  }}
                  className='h-3 w-3'
                />
                <span className='font-bold'>
                  {groupSet.defaultFolded ? '默认折叠' : '默认展开'}
                </span>
              </label>
            </div>
            <IconButton
              type='button'
              aria-label='移除知识卡组集合'
              onClick={() => onRemoveGroup(topIndex)}
              variant='delete'
              size='md'
            >
              <TrashIcon className={getIconButtonIconClassName('md')} aria-hidden='true' />
            </IconButton>
          </div>
        )}
      </div>

      <div
        className={cn(
          'transition-all ease-out',
          isOpen ? 'duration-300' : 'duration-200',
          isOpen ? 'max-h-2500 opacity-100' : 'max-h-0 opacity-0'
        )}
        style={{ pointerEvents: isOpen ? 'auto' : 'none' }}
        {...(!isOpen && { 'aria-hidden': true })}
      >
        <div className='mb-6 rounded-lg p-4'>
          <e.div
            path={`knowledgeCardGroups.${topIndex}.${
              isDetailedView ? 'detailedDescription' : 'description'
            }`}
            initialValue={
              isDetailedView && groupSet.detailedDescription
                ? groupSet.detailedDescription
                : groupSet.description
            }
            onSave={(v) =>
              onEditGroupSetMetadata(
                topIndex,
                isDetailedView ? 'detailedDescription' : 'description',
                v
              )
            }
            className='mb-6 text-gray-700 dark:text-gray-300'
            enableEdit={canEdit}
          />

          <div className='flex flex-col gap-y-4'>
            {groupSet.groups.map((group, index) => (
              <KnowledgeCardGroupDisplay
                key={index}
                group={group.cards}
                index={index}
                description={group.description}
                isEditMode={isEditMode}
                isGeneral={isGeneral}
                viewMode={viewMode}
                handleSelectCard={handleSelectCard}
                characterId={characterId}
                handleEditClick={() => handleEditClick(topIndex, index)}
                onRemoveGroup={() => onRemoveInnerGroup(topIndex, index)}
                getCardCost={getCardCost}
                getCardRank={getCardRank}
                imageBasePath={imageBasePath}
                descriptionPath={`knowledgeCardGroups.${topIndex}.groups.${index}.description`}
                contributor={group.contributor}
                getCardPriority={getCardPriority}
              />
            ))}
            {canEdit && onAddInnerGroup && (
              <div className='mt-2'>
                <IconButton
                  type='button'
                  aria-label='添加内部卡组'
                  onClick={() => onAddInnerGroup(topIndex)}
                  variant='add'
                  size='sm'
                >
                  <PlusIcon className={getIconButtonIconClassName('sm')} />
                </IconButton>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default KnowledgeCardGroupSetDisplay;

'use client';

import React, { useEffect, useState } from 'react';
import isEqual from 'lodash-es/isEqual';

import { cn } from '@/lib/design';
import { useMobile } from '@/hooks/useMediaQuery';
import { Card, FactionId } from '@/data/types';
import { catKnowledgeCards } from '@/features/knowledge-cards/data/catKnowledgeCards';
import { mouseKnowledgeCards } from '@/features/knowledge-cards/data/mouseKnowledgeCards';
import {
  getKnowledgeCardGroupCostRange,
  isKnowledgeCardGroupCostValid,
  KNOWLEDGE_CARD_GROUP_COST_MESSAGE,
} from '@/features/knowledge-cards/utils/groupCostValidation';
import { BaseDialog } from '@/components/ui/BaseDialog';
import Button from '@/components/ui/Button';
import Image from '@/components/Image';

import Tooltip from './Tooltip';

interface KnowledgeCardPickerProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (newCards: readonly string[]) => void;
  factionId: FactionId;
  initialSelectedCards: readonly string[];
  onSwitchToAdvancedEditor?: (selectedCards: readonly string[]) => void;
  validateGroupCost?: boolean;
}

const KnowledgeCardPicker: React.FC<KnowledgeCardPickerProps> = ({
  isOpen,
  onClose,
  onSave,
  factionId,
  initialSelectedCards,
  onSwitchToAdvancedEditor,
  validateGroupCost = true,
}) => {
  const [selectedCards, setSelectedCards] = useState<readonly string[]>(initialSelectedCards);
  const isMobile = useMobile();

  useEffect(() => {
    setSelectedCards(initialSelectedCards);
  }, [initialSelectedCards, isOpen]);

  const allCards = factionId === 'cat' ? catKnowledgeCards : mouseKnowledgeCards;
  const imageBasePath = factionId === 'cat' ? '/images/catCards/' : '/images/mouseCards/';

  const handleCardClick = (cardId: string) => {
    setSelectedCards((prev) =>
      prev.includes(cardId) ? prev.filter((c) => c !== cardId) : [...prev, cardId]
    );
  };

  const handleSave = () => {
    if (isSaveBlocked) return;
    onSave(selectedCards);
    onClose();
  };

  const getCardCost = (cardId: string) => {
    const cardName = cardId.split('-')[1];
    if (!cardName) return 0;
    const cardData = allCards[cardName];
    return cardData?.cost ?? 0;
  };

  const totalCost = selectedCards.reduce((sum, cardId) => sum + getCardCost(cardId), 0);
  const isSaveBlocked =
    validateGroupCost &&
    !isEqual(selectedCards, initialSelectedCards) &&
    !isKnowledgeCardGroupCostValid(getKnowledgeCardGroupCostRange(selectedCards, getCardCost));

  return (
    <BaseDialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      ariaLabel='选择知识卡'
      size='3xl'
      fullScreen={isMobile}
      panelClassName='flex flex-col overflow-hidden p-6'
    >
      <h2 className='mb-4 text-2xl font-bold text-gray-900 dark:text-white'>选择知识卡</h2>
      <div className='min-h-0 flex-1 overflow-y-auto'>
        <div className='grid grid-cols-3 gap-4 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-7'>
          {Object.values(allCards).map((card: Card) => {
            const cardIdWithRank = `${card.rank}-${card.id}`;
            const isSelected = selectedCards.includes(cardIdWithRank);
            return (
              <Tooltip key={card.id} content={`${card.id} (${card.cost}费)`} asChild>
                <Button
                  variant='unstyled'
                  aria-label={`${card.id}（${card.cost}费）`}
                  aria-pressed={isSelected}
                  onClick={() => handleCardClick(cardIdWithRank)}
                  className={cn(
                    'focus-visible:ring-focus relative aspect-square w-full cursor-pointer rounded-lg border-4 transition-all duration-200 focus-visible:ring-2 focus-visible:ring-inset motion-reduce:transition-none',
                    isSelected
                      ? 'scale-105 border-blue-500 dark:border-blue-400'
                      : 'border-transparent'
                  )}
                >
                  <Image
                    src={`${imageBasePath}${cardIdWithRank}.png`}
                    alt=''
                    fill
                    className='object-contain'
                  />
                  {isSelected && (
                    <span
                      aria-hidden='true'
                      className='absolute top-0 right-0 flex h-6 w-6 items-center justify-center rounded-full bg-blue-500 text-lg font-bold text-white'
                    >
                      ✓
                    </span>
                  )}
                </Button>
              </Tooltip>
            );
          })}
        </div>
      </div>
      <div className='border-border mt-4 flex flex-none flex-col items-center justify-between gap-4 border-t pt-4 sm:flex-row'>
        <div className='text-center text-gray-800 sm:text-left dark:text-gray-200'>
          <span className='font-bold'>总知识量: {totalCost}</span>
          {totalCost > 21 && (
            <span className='ml-2 text-red-500 dark:text-red-400'>(超出限制!)</span>
          )}
          {totalCost === 21 && (
            <span className='ml-2 text-amber-500 dark:text-amber-400'>(需开启+1上限)</span>
          )}
          {isSaveBlocked && (
            <p role='alert' className='mt-1 text-sm text-red-500 dark:text-red-400'>
              {KNOWLEDGE_CARD_GROUP_COST_MESSAGE}
            </p>
          )}
        </div>
        <div className='flex w-full items-center gap-2 sm:w-auto'>
          {onSwitchToAdvancedEditor && (
            <Button
              onClick={() => onSwitchToAdvancedEditor(selectedCards)}
              variant='secondary'
              className='flex-1 sm:flex-none'
            >
              切换到高级编辑
            </Button>
          )}
          <Button onClick={onClose} variant='secondary' className='flex-1 sm:flex-none'>
            取消
          </Button>
          <Button onClick={handleSave} disabled={isSaveBlocked} className='flex-1 sm:flex-none'>
            保存
          </Button>
        </div>
      </div>
    </BaseDialog>
  );
};

export default KnowledgeCardPicker;

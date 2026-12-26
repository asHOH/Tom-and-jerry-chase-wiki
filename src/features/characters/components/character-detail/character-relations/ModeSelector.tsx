'use client';

import React from 'react';

import { useEditableDomain } from '@/hooks/useEditableGameData';
import { modes } from '@/data/static';

import RelationItemSelector from './RelationItemSelector';

type Props = {
  selected: readonly { id: string }[];
  onSelect: (modeName: string) => void;
  disabled?: boolean;
};

const ModeSelector: React.FC<Props> = ({ selected, onSelect, disabled }) => {
  const [modesSnapshot] = useEditableDomain('modes', modes);
  const selectedIds = new Set(selected.map(({ id }) => id));
  const options = Object.values(modesSnapshot)
    .filter(({ name }) => !selectedIds.has(name))
    .map(({ name, imageUrl }) => ({ id: name, imageUrl, imageClassName: 'rounded' }));

  return (
    <RelationItemSelector
      options={options}
      triggerAriaLabel='添加模式'
      optionAriaLabel={(id) => `选择模式 ${id}`}
      onSelect={onSelect}
      disabled={disabled}
    />
  );
};

export default ModeSelector;

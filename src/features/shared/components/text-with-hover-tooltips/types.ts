import type React from 'react';

import type { characters } from '@/data/static';

export type CharacterRecord = (typeof characters)[string];

export type RenderTextPart = string | React.ReactElement;

export type DamageTagCategory =
  'source' | 'calculation' | 'display' | 'electric' | 'shield' | 'injure' | 'bubble' | 'protection';

export type DamageTagEffects = {
  displayPrefixElements: React.ReactElement[];
  displaySuffixes: string[];
  tooltipAppends: string[];
  preventBoost: boolean;
};

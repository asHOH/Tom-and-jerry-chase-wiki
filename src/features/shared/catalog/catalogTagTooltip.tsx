import type { ReactNode } from 'react';

import { getSpecifyTypePositioningTagTooltipContent } from '@/lib/tooltipUtils';
import Tooltip from '@/components/ui/Tooltip';

export function catalogTagTooltip(type: 'item' | 'fixture' | 'map') {
  return (tag: string, button: ReactNode) => (
    <Tooltip
      key={tag}
      content={getSpecifyTypePositioningTagTooltipContent(tag, type)}
      className='cursor-pointer border-none'
    >
      {button}
    </Tooltip>
  );
}

'use client';

import { useRef, type PointerEvent, type Ref } from 'react';

import { cn, getCardCostColors } from '@/lib/design';

type CostRangeSliderProps = {
  min: number;
  max: number;
  value: [number, number];
  onChange: (value: [number, number]) => void;
  className?: string;
  lowerInputRef?: Ref<HTMLInputElement>;
};

export default function CostRangeSlider({
  min,
  max,
  value: [lower, upper],
  onChange,
  className,
  lowerInputRef,
}: CostRangeSliderProps) {
  const drag = useRef<{
    id: number;
    fixed: number;
    startX: number;
    startY: number;
    pendingTouch: boolean;
  } | null>(null);
  const steps = max - min;
  const costs = Array.from({ length: steps + 1 }, (_, i) => min + i);
  const inset = 50 / costs.length;

  const moveThumb = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary) return;
    const track = event.currentTarget;
    const { left, width } = track.getBoundingClientRect();
    const index = Math.floor(((event.clientX - left) / width) * costs.length);
    const cost = Math.max(min, Math.min(max, min + index));

    if (event.type === 'pointerdown') {
      if (event.button !== 0) return;
      track.setPointerCapture(event.pointerId);
      // Keep the opposite endpoint fixed even if the two thumbs cross.
      drag.current = {
        id: event.pointerId,
        fixed: Math.abs(cost - lower) <= Math.abs(cost - upper) ? upper : lower,
        startX: event.clientX,
        startY: event.clientY,
        pendingTouch: event.pointerType === 'touch',
      };
    }
    const gesture = drag.current;
    if (!gesture || gesture.id !== event.pointerId) return;

    // Wait for a tap or horizontal movement. A vertical swipe scrolls the page.
    if (gesture.pendingTouch) {
      const dx = Math.abs(event.clientX - gesture.startX);
      const dy = Math.abs(event.clientY - gesture.startY);
      if (dy > dx && dy > 5) {
        drag.current = null;
        return;
      }
      if (event.type !== 'pointerup' && dx < 5) return;
      gesture.pendingTouch = false;
    }
    if (event.type === 'pointerup') drag.current = null;
    const { fixed } = gesture;
    if (Math.min(fixed, cost) === lower && Math.max(fixed, cost) === upper) return;
    onChange(cost < fixed ? [cost, fixed] : [fixed, cost]);
  };

  return (
    <div className={cn('w-full select-none', className)}>
      <div className='flex justify-center gap-3 text-sm font-medium'>
        {(['最低', '最高'] as const).map((label, index) => {
          const isLower = index === 0;
          const cost = isLower ? lower : upper;
          return (
            <label key={label}>
              <input
                ref={isLower ? lowerInputRef : undefined}
                type='range'
                aria-label={`${label}费用`}
                aria-valuetext={`${cost}费`}
                min={isLower ? min : lower}
                max={isLower ? upper : max}
                value={cost}
                onChange={(event) => {
                  const next = event.currentTarget.valueAsNumber;
                  onChange(isLower ? [next, upper] : [lower, next]);
                }}
                className='peer sr-only'
              />
              <span className='peer-focus-visible:outline-focus rounded px-1 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2'>
                {label} {cost} 费
              </span>
            </label>
          );
        })}
      </div>

      <div
        aria-hidden='true'
        className='relative flex h-10 cursor-pointer touch-pan-y items-center'
        onPointerDown={moveThumb}
        onPointerMove={moveThumb}
        onPointerUp={moveThumb}
        onPointerCancel={(event) => {
          if (drag.current?.id === event.pointerId) drag.current = null;
        }}
      >
        <div className='relative flex h-1.5 w-full' style={{ marginInline: `${inset}%` }}>
          {costs.slice(0, -1).map((cost) => (
            <div
              key={cost}
              className='flex-1'
              style={{
                backgroundColor: getCardCostColors(cost, false).color,
                opacity: cost >= lower && cost < upper ? 1 : 0.2,
              }}
            />
          ))}
          {[lower, upper].map((cost, index) => {
            const colors = getCardCostColors(cost, false);
            return (
              <div
                key={index}
                className='absolute top-1/2 size-6 -translate-x-1/2 -translate-y-1/2 cursor-grab rounded-full border-2 shadow-sm'
                style={{
                  left: `${((cost - min) / steps) * 100}%`,
                  backgroundColor: colors.backgroundColor,
                  borderColor: colors.color,
                }}
              />
            );
          })}
        </div>
      </div>
      <div aria-hidden='true' className='flex text-center text-xs'>
        {costs.map((cost) => (
          <span
            key={cost}
            className={cn(
              'flex-1',
              cost >= lower && cost <= upper ? 'text-foreground font-bold' : 'text-muted-foreground'
            )}
          >
            {cost}
          </span>
        ))}
      </div>
    </div>
  );
}

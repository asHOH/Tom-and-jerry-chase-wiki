import React, { ReactNode, useId } from 'react';
import type { MotionStyle } from 'motion/react';

import { cn, getFilterButtonActiveToneClasses, type FilterButtonTone } from '@/lib/design';
import MotionButton from '@/components/ui/MotionButton';

import FilterLabel from './FilterLabel';

type FilterButtonStyle = React.CSSProperties & {
  '--filter-button-hover-color'?: string;
};

type FilterOptionColors = Pick<
  React.CSSProperties,
  'color' | 'backgroundColor' | 'background' | 'borderColor'
>;

export type FilterRowProps<T extends string | number> = {
  label: string;
  multiple?: boolean;
  options: readonly T[] | T[];
  isActive: (opt: T) => boolean;
  onToggle: (opt: T) => void;
  // Optional wrappers and styling
  // Provide a custom label for each option; defaults to String(opt)
  getOptionLabel?: ((opt: T, active: boolean) => ReactNode) | undefined;
  renderOption?: ((opt: T, button: ReactNode) => ReactNode) | undefined;
  // Used for selected colors and the unselected hover text color.
  getOptionColors?: ((opt: T) => FilterOptionColors | undefined) | undefined;
  activeTone?: FilterButtonTone | ((opt: T) => FilterButtonTone) | undefined;
  // Option can be disabled (e.g., interlocks)
  getButtonDisabled?: ((opt: T, active: boolean) => boolean | undefined) | undefined;
  // Container overrides
  className?: string | undefined;
  innerClassName?: string | undefined;
  // Accessibility
  ariaLabel?: string | undefined;
};

export default function FilterRow<T extends string | number>(props: FilterRowProps<T>) {
  const {
    label,
    multiple = false,
    options,
    isActive,
    onToggle,
    getOptionLabel,
    renderOption,
    getOptionColors,
    activeTone = 'blue',
    getButtonDisabled,
    className,
    innerClassName,
    ariaLabel,
  } = props;
  const labelId = useId();

  return (
    <div
      className={cn('mt-1 flex items-center justify-center gap-2 md:mt-4', className)}
      role='group'
      aria-labelledby={multiple ? `${labelId} ${labelId}-multiple` : labelId}
    >
      {multiple ? (
        <span className='flex shrink-0 flex-col items-center'>
          <FilterLabel id={labelId} full={label} className='leading-5' />
          <span id={`${labelId}-multiple`} className='text-muted-foreground text-xs'>
            多选
          </span>
        </span>
      ) : (
        <FilterLabel id={labelId} full={label} />
      )}
      <div className='flex'>
        <div
          className={cn('flex flex-wrap gap-1 md:gap-2', innerClassName)}
          aria-label={ariaLabel || label}
        >
          {options.map((opt) => {
            const active = isActive(opt);
            const disabled = getButtonDisabled?.(opt, active) ?? false;
            const resolvedActiveTone =
              typeof activeTone === 'function' ? activeTone(opt) : activeTone;
            const colors = getOptionColors?.(opt);
            const buttonStyle: FilterButtonStyle | undefined = active
              ? colors
              : !disabled && colors?.color
                ? { '--filter-button-hover-color': colors.color }
                : undefined;
            const inactiveHoverTextClassName = colors?.color
              ? 'enabled:hover:text-(--filter-button-hover-color)'
              : 'enabled:hover:text-gray-900 dark:enabled:hover:text-gray-100';
            const labelNode = getOptionLabel ? getOptionLabel(opt, active) : String(opt);
            const button = (
              <MotionButton
                variant='unstyled'
                key={String(opt)}
                type='button'
                aria-pressed={active}
                onClick={() => onToggle(opt)}
                className={cn(
                  'filter-button relative rounded-lg border-none px-3 py-2 text-sm font-medium ease-in-out enabled:cursor-pointer disabled:cursor-not-allowed disabled:opacity-50',
                  active
                    ? cn(
                        getFilterButtonActiveToneClasses(resolvedActiveTone),
                        'after:absolute after:inset-x-2 after:bottom-1 after:h-0.5 after:rounded-full after:bg-current'
                      )
                    : cn(
                        'enabled:hover:bg-control bg-transparent text-gray-700 dark:text-gray-300',
                        inactiveHoverTextClassName
                      )
                )}
                style={buttonStyle as MotionStyle}
                disabled={disabled}
                {...(!disabled && { whileTap: { scale: 0.95 } })}
              >
                {labelNode}
              </MotionButton>
            );
            return renderOption ? renderOption(opt, button) : button;
          })}
        </div>
      </div>
    </div>
  );
}

import { cn } from '@/lib/design';
import { disclosureTriggerFocusClasses } from '@/components/ui/disclosureStyles';

type TraceDerivativeSourceToggleProps = {
  enabled: boolean;
  onToggle: () => void;
};

export default function TraceDerivativeSourceToggle({
  enabled,
  onToggle,
}: TraceDerivativeSourceToggleProps) {
  return (
    <button
      type='button'
      role='switch'
      aria-checked={enabled}
      onClick={onToggle}
      className={cn(
        'inline-flex h-7 cursor-pointer items-center gap-2 rounded-full border px-2.5 text-xs transition-colors',
        'motion-reduce:transition-none',
        disclosureTriggerFocusClasses,
        enabled
          ? 'border-blue-300 bg-blue-50 text-blue-700 dark:border-blue-700 dark:bg-blue-950/40 dark:text-blue-200'
          : 'bg-surface-sunken hover:bg-control-hover border-gray-300 text-gray-600 dark:border-gray-600 dark:text-gray-300'
      )}
    >
      <span
        aria-hidden='true'
        className={cn(
          'relative inline-flex h-3.5 w-6 shrink-0 items-center rounded-full transition-colors',
          'motion-reduce:transition-none',
          enabled ? 'bg-blue-500 dark:bg-blue-400' : 'bg-gray-300 dark:bg-gray-600'
        )}
      >
        <span
          className={cn(
            'absolute h-2.5 w-2.5 rounded-full bg-white shadow-sm transition-transform',
            'motion-reduce:transition-none',
            enabled ? 'translate-x-3' : 'translate-x-0.5'
          )}
        />
      </span>
      <span>追溯衍生物来源</span>
    </button>
  );
}

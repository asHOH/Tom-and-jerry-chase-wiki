import { useFilterState } from '@/lib/filterUtils';
import { isReadonlyArray } from '@/lib/isReadonlyArray';

export function useCatalogFilter<T extends string>(options: readonly T[]) {
  const { selectedFilters, clearFilters, hasAnyFilters, hasFilter, toggleFilter } =
    useFilterState<T>();

  function matches(value: T | readonly T[] | undefined) {
    if (!hasAnyFilters) return true;
    if (value == null) return false;
    return isReadonlyArray(value) ? value.some(hasFilter) : hasFilter(value);
  }

  return {
    matches,
    selected: selectedFilters as ReadonlySet<T>,
    clear: clearFilters,
    rowProps: { multiple: true, options, isActive: hasFilter, onToggle: toggleFilter },
  };
}

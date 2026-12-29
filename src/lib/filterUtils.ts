import { useCallback, useState } from 'react';

export function useFilterState<T extends string>() {
  const [selectedFilters, setSelectedFilters] = useState<Set<T>>(() => new Set());

  const toggleFilter = useCallback((filter: T) => {
    setSelectedFilters((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(filter)) {
        newSet.delete(filter);
      } else {
        newSet.add(filter);
      }
      return newSet;
    });
  }, []);

  const clearFilters = useCallback(() => {
    setSelectedFilters(new Set());
  }, []);

  const setFilters = useCallback((filters: Set<T>) => {
    setSelectedFilters(new Set(filters));
  }, []);

  const hasFilter = useCallback((filter: T) => selectedFilters.has(filter), [selectedFilters]);

  return {
    selectedFilters,
    toggleFilter,
    clearFilters,
    setFilters,
    hasFilter,
    hasAnyFilters: selectedFilters.size > 0,
  };
}

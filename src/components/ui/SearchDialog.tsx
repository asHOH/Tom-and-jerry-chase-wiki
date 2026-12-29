'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { m, useReducedMotion } from 'motion/react';

import { cn, getTypeLabelColors } from '@/lib/design';
import { performSearch, preparePinyinIndex } from '@/lib/searchUtils';
import type { SearchResult } from '@/lib/searchUtils/types';
import { useNavigation } from '@/hooks/useNavigation';
import { useSearchGameData } from '@/hooks/useSearchGameData';
import { BaseDialog } from '@/components/ui/BaseDialog';
import Button from '@/components/ui/Button';
import { FormInput } from '@/components/ui/FormControls';
import Notice from '@/components/ui/Notice';
import Tag from '@/components/ui/Tag';
import { CloseIcon, SearchIcon } from '@/components/icons/CommonIcons';
import Image from '@/components/Image';

type SearchDialogProps = {
  open: boolean;
  onClose: () => void;
  isMobile: boolean;
};

const RESULTS_PER_PAGE = 20;

const renderMatchContext = ({ matchContext, highlightRanges }: SearchResult) => {
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;

  for (const [start, end] of highlightRanges) {
    parts.push(matchContext.substring(lastIndex, start));
    parts.push(
      <span
        key={start}
        className='rounded bg-yellow-300 px-0.5 text-black dark:bg-yellow-800 dark:text-yellow-50'
      >
        {matchContext.substring(start, end)}
      </span>
    );
    lastIndex = end;
  }
  parts.push(matchContext.substring(lastIndex));

  return <>{parts}</>;
};

function ResultText({ result }: { result: SearchResult }) {
  const titleMatch = result.matchContext === result.title;

  return (
    <div className='min-w-0 flex-1'>
      <span
        className={cn(
          'block text-gray-900 dark:text-white',
          titleMatch ? 'wrap-anywhere' : 'truncate'
        )}
      >
        {titleMatch ? renderMatchContext(result) : result.title}
      </span>
      {result.matchContext && !titleMatch && (
        <span className='text-muted-foreground mt-0.5 line-clamp-2 text-sm wrap-anywhere md:line-clamp-none md:block md:truncate dark:text-gray-300'>
          {renderMatchContext(result)}
        </span>
      )}
    </div>
  );
}

const SearchDialog: React.FC<SearchDialogProps> = ({ open, onClose, isMobile }) => {
  const reduceMotion = useReducedMotion();
  const [searchQuery, setSearchQuery] = useState('');
  const [composition, setComposition] = useState<string | null>(null);
  const composing = useRef(false);
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [visibleCount, setVisibleCount] = useState(RESULTS_PER_PAGE);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchIdRef = useRef(0); // To keep track of the latest search request
  const resultsListRef = useRef<HTMLUListElement>(null);
  const resultsScrollRef = useRef<HTMLDivElement>(null);
  const scrollTopRef = useRef(0);
  const { navigate } = useNavigation();
  const gameData = useSearchGameData(open);
  const shownCount = Math.min(visibleCount, searchResults.length);

  useEffect(() => {
    if (!open) {
      // The dialog stays mounted even if the input disappears before compositionend.
      composing.current = false;
      setComposition(null);
      return;
    }
    // A loading dialog may restore trigger focus during this dialog's mount.
    // Focus after that handoff, once BaseDialog has completed its own focus setup.
    const frame = window.requestAnimationFrame(() => {
      searchInputRef.current?.focus();
      if (resultsScrollRef.current) resultsScrollRef.current.scrollTop = scrollTopRef.current;
    });
    return () => window.cancelAnimationFrame(frame);
  }, [open]);

  const getResultLabel = (result: SearchResult): string => {
    switch (result.type) {
      case 'character':
        return '角色';
      case 'card':
        return '知识卡';
      case 'specialSkill':
        return result.factionId === 'mouse' ? '鼠特技' : '猫特技';
      case 'itemGroup':
        return '组合';
      case 'item':
        return '道具';
      case 'entity':
        return '衍生物';
      case 'buff':
        return '状态';
      case 'map':
        return '地图';
      case 'fixture':
        return '地图组件';
      case 'mode':
        return '游戏模式';
      case 'achievement':
        return '对局成就';
      case 'doc':
        return '文档';
      default:
        return '结果';
    }
  };

  const handleResultClick = useCallback(
    (result: SearchResult) => {
      navigate(result.href);
      onClose(); // Close dialog after selection
    },
    [navigate, onClose]
  );

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      // Leave native keyboard activation to the result controls.
      if (
        event.target !== searchInputRef.current &&
        !(event.target instanceof Node && resultsListRef.current?.contains(event.target))
      )
        return;
      if (event.key === 'Enter' && event.target !== searchInputRef.current) return;
      // Handle navigation keys
      const totalResults = shownCount;
      if (totalResults === 0) return;
      switch (event.key) {
        case 'ArrowDown':
        case 'ArrowUp': {
          event.preventDefault();
          const nextIndex =
            event.key === 'ArrowDown'
              ? (highlightedIndex + 1) % totalResults
              : highlightedIndex <= 0
                ? totalResults - 1
                : highlightedIndex - 1;
          setHighlightedIndex(nextIndex);
          if (event.target !== searchInputRef.current) {
            resultsListRef.current?.children[nextIndex]?.querySelector('button')?.focus();
          }
          break;
        }
        case 'Enter':
          // Only handle Enter if search input is not focused or if we have a highlighted result
          if (document.activeElement !== searchInputRef.current || highlightedIndex >= 0) {
            event.preventDefault();
            if (highlightedIndex >= 0) {
              const result = searchResults[highlightedIndex];
              if (result) {
                handleResultClick(result);
              }
            }
          }
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, highlightedIndex, searchResults, shownCount, handleResultClick]);

  // Scroll highlighted item into view
  useEffect(() => {
    if (highlightedIndex >= 0 && resultsListRef.current) {
      const highlightedElement = resultsListRef.current.children[highlightedIndex] as HTMLElement;
      if (highlightedElement) {
        highlightedElement.scrollIntoView({
          behavior: reduceMotion ? 'instant' : 'smooth',
          block: 'nearest',
        });
      }
    }
  }, [highlightedIndex, reduceMotion]);

  useEffect(() => {
    searchIdRef.current += 1;
    const currentId = searchIdRef.current;

    setSearchResults([]);
    setVisibleCount(RESULTS_PER_PAGE);
    setHighlightedIndex(-1);
    scrollTopRef.current = 0;
    setSearchError(null);
    setIsSearching(Boolean(searchQuery.trim()));

    if (/[a-z]/i.test(searchQuery)) void preparePinyinIndex();
    const handler = setTimeout(async () => {
      if (!searchQuery.trim()) return;
      try {
        const results = await performSearch(searchQuery, gameData);
        if (searchIdRef.current === currentId) {
          setSearchResults(results);
          setHighlightedIndex(results.length > 0 ? 0 : -1);
        }
      } catch {
        if (searchIdRef.current === currentId) {
          setSearchError('搜索暂时不可用，请稍后重试');
        }
      } finally {
        if (searchIdRef.current === currentId) setIsSearching(false);
      }
    }, 300);

    return () => {
      clearTimeout(handler);
      searchIdRef.current += 1;
    };
  }, [gameData, searchQuery]);

  return (
    <BaseDialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
      ariaLabelledBy='search-dialog-title'
      fullScreen={isMobile}
      panelClassName='flex flex-col overflow-hidden p-4'
    >
      <Button
        variant='unstyled'
        type='button'
        onClick={onClose}
        className='absolute top-2 right-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
        aria-label='关闭搜索对话框'
      >
        <CloseIcon className='h-6 w-6' />
      </Button>
      <div className='mb-4 shrink-0 pr-8'>
        <h2
          id='search-dialog-title'
          className='mb-1 text-xl font-bold text-gray-900 dark:text-white'
        >
          搜索
        </h2>
        <div role='status' className='text-muted-foreground h-5 text-sm'>
          {searchQuery.length > 0 &&
            (isSearching
              ? '搜索中…'
              : searchError
                ? ''
                : `已显示 ${shownCount} / 共 ${searchResults.length} 条`)}
        </div>
      </div>
      <div className='relative mb-4 shrink-0'>
        <FormInput
          type='text'
          aria-label='搜索内容'
          placeholder='搜索角色、知识卡、道具、状态、地图、文档...'
          size='sm'
          className='rounded-md p-2 pl-10 text-base'
          value={composition ?? searchQuery}
          onCompositionStart={(event) => {
            composing.current = true;
            setComposition(event.currentTarget.value);
          }}
          onCompositionEnd={(event) => {
            composing.current = false;
            setComposition(null);
            setSearchQuery(event.currentTarget.value);
          }}
          onChange={(event) => {
            const value = event.currentTarget.value;
            if (composing.current || (event.nativeEvent as InputEvent).isComposing) {
              setComposition(value);
            } else {
              setComposition(null);
              setSearchQuery(value);
            }
          }}
          onKeyDown={(event) => {
            // Keep IME selection and dismissal out of both document-level dialog handlers.
            if (
              event.key !== 'Tab' &&
              (composing.current || event.nativeEvent.isComposing || event.keyCode === 229)
            ) {
              event.stopPropagation();
            }
          }}
          autoFocus
          ref={searchInputRef}
          id='search-input'
        />
        <div className='pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3'>
          <SearchIcon className='text-muted-foreground h-5 w-5' />
        </div>
      </div>

      {searchQuery.length > 0 && (
        <div className={cn('flex min-h-0 flex-col gap-3', isMobile ? 'flex-1' : 'h-100')}>
          <div
            ref={resultsScrollRef}
            onScroll={(event) => {
              scrollTopRef.current = event.currentTarget.scrollTop;
            }}
            className='border-border min-h-0 flex-1 overflow-y-auto rounded-md border [overflow-anchor:none]'
          >
            <m.ul ref={resultsListRef} initial='hidden' animate='visible'>
              {/* Regular search results */}
              {searchResults.slice(0, shownCount).map((result, index) => (
                <m.li
                  key={result.key}
                  className='border-border border-b last:border-b-0'
                  variants={{
                    hidden: { opacity: 0, y: 10 },
                    visible: { opacity: 1, y: 0 },
                  }}
                  transition={{ duration: 0.2 }}
                >
                  <Button
                    variant='unstyled'
                    type='button'
                    onClick={() => handleResultClick(result)}
                    className={cn(
                      'hover:bg-control flex w-full items-center gap-2 p-2 text-left',
                      highlightedIndex === index && 'bg-control'
                    )}
                    onMouseEnter={() => setHighlightedIndex(index)}
                    onFocus={() => setHighlightedIndex(index)}
                  >
                    {result.imageUrl && (
                      <Image
                        src={result.imageUrl}
                        alt=''
                        width={32}
                        height={32}
                        className='mr-3 object-cover'
                      />
                    )}
                    <ResultText result={result} />
                    <Tag
                      colorStyles={getTypeLabelColors(
                        result.type,
                        result.type === 'specialSkill' ? result.factionId : undefined
                      )}
                      size='xs'
                      margin='compact'
                      className='shrink-0'
                    >
                      {getResultLabel(result)}
                    </Tag>
                  </Button>
                </m.li>
              ))}
            </m.ul>
            {searchError ? (
              <Notice variant='error' className='p-2'>
                {searchError}
              </Notice>
            ) : (
              searchResults.length === 0 && (
                <div className='text-muted-foreground p-2'>
                  {isSearching ? '搜索中…' : '无结果'}
                </div>
              )
            )}
          </div>
          {shownCount < searchResults.length && (
            <Button
              variant='secondary'
              className='shrink-0'
              onClick={() => {
                setVisibleCount((count) => count + RESULTS_PER_PAGE);
                setHighlightedIndex(shownCount);
                window.requestAnimationFrame(() => {
                  resultsListRef.current?.children[shownCount]?.querySelector('button')?.focus();
                });
              }}
            >
              加载更多
            </Button>
          )}
        </div>
      )}
    </BaseDialog>
  );
};

export default SearchDialog;

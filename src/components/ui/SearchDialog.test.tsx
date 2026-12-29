import React, { type JSX } from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useReducedMotion } from 'motion/react';

import { performSearch, preparePinyinIndex } from '@/lib/searchUtils';
import type { SearchResult } from '@/lib/searchUtils/types';
import { useSearchGameData } from '@/hooks/useSearchGameData';

import { BaseDialog } from './BaseDialog';
import SearchDialog from './SearchDialog';

const mockNavigate = jest.fn();
const mockGameData = {} as ReturnType<typeof useSearchGameData>;

jest.mock('@/hooks/useSearchGameData', () => ({
  useSearchGameData: jest.fn(() => mockGameData),
}));
jest.mock('@/lib/searchUtils', () => ({ performSearch: jest.fn(), preparePinyinIndex: jest.fn() }));

jest.mock('@/hooks/useNavigation', () => ({
  useNavigation: () => ({
    navigate: mockNavigate,
  }),
}));

jest.mock('@/context/DarkModeContext', () => ({
  useDarkMode: () => [false],
}));

jest.mock('motion/react', () => {
  const ReactModule = jest.requireActual<typeof import('react')>('react');
  const motionOnlyProps = new Set(['animate', 'exit', 'initial', 'transition', 'variants']);

  const createMotionTag = (tag: 'div' | 'li' | 'ul') => {
    const MotionTag = ReactModule.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement>>(
      ({ children, ...props }, ref) => {
        const htmlProps = Object.fromEntries(
          Object.entries(props).filter(([key]) => !motionOnlyProps.has(key))
        ) as React.HTMLAttributes<HTMLElement>;

        return ReactModule.createElement(tag, { ...htmlProps, ref }, children);
      }
    );
    MotionTag.displayName = `MockMotion(${tag})`;
    return MotionTag;
  };

  return {
    AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
    m: {
      div: createMotionTag('div'),
      li: createMotionTag('li'),
      ul: createMotionTag('ul'),
    },
    useReducedMotion: jest.fn(() => false),
  } satisfies {
    AnimatePresence: (props: { children: React.ReactNode }) => JSX.Element;
    m: {
      div: ReturnType<typeof createMotionTag>;
      li: ReturnType<typeof createMotionTag>;
      ul: ReturnType<typeof createMotionTag>;
    };
    useReducedMotion: () => boolean;
  };
});

describe('SearchDialog', () => {
  const originalScrollIntoView = Object.getOwnPropertyDescriptor(
    HTMLElement.prototype,
    'scrollIntoView'
  );

  beforeEach(() => {
    HTMLElement.prototype.scrollIntoView = jest.fn();
    jest.mocked(useReducedMotion).mockReturnValue(false);
    mockNavigate.mockClear();
    jest.mocked(useSearchGameData).mockReturnValue(mockGameData);
    jest.mocked(performSearch).mockResolvedValue([
      {
        type: 'character',
        key: 'character:tom-key',
        title: '汤姆',
        href: '/characters/tom-key',
        matchContext: '',
        highlightRanges: [],
        priority: 1,
        isPinyinMatch: false,
      },
      {
        type: 'character',
        key: 'character:jerry-key',
        title: '杰瑞',
        href: '/characters/jerry-key',
        matchContext: '',
        highlightRanges: [],
        priority: 1,
        isPinyinMatch: false,
      },
    ]);
  });

  afterEach(() => {
    jest.restoreAllMocks();
    if (originalScrollIntoView) {
      Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', originalScrollIntoView);
    } else {
      Reflect.deleteProperty(HTMLElement.prototype, 'scrollIntoView');
    }
  });

  it('keeps distinct faction labels and colors for shared special-skill names', async () => {
    jest.mocked(performSearch).mockResolvedValue(
      (['cat', 'mouse'] as const).map((factionId) => ({
        type: 'specialSkill',
        key: factionId,
        title: '应急治疗',
        factionId,
        href: `/special-skills/${factionId}/应急治疗`,
        matchContext: '',
        highlightRanges: [],
        priority: 1,
        isPinyinMatch: false,
      }))
    );
    render(<SearchDialog open onClose={jest.fn()} isMobile />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '应急治疗' } });
    expect((await screen.findByText('鼠特技')).style.backgroundColor).toBe(
      'var(--game-violet-background)'
    );
    expect(screen.getByText('猫特技').style.backgroundColor).toBe('var(--game-pink-background)');
  });

  it.each([true, false])(
    'waits for the committed query when the IME input flag is %s',
    async (isComposing) => {
      render(<SearchDialog open onClose={jest.fn()} isMobile />);
      const input = screen.getByRole('textbox');
      // The first input can arrive before React renders the composition start.
      act(() => {
        if (!isComposing) fireEvent.compositionStart(input);
        fireEvent.input(input, { target: { value: 'tangmu' }, isComposing });
      });
      await act(() => new Promise<void>((resolve) => setTimeout(resolve, 350)));
      expect(input).toHaveValue('tangmu');
      expect(performSearch).not.toHaveBeenCalled();
      expect(preparePinyinIndex).not.toHaveBeenCalled();

      fireEvent.compositionEnd(input, { target: { value: '汤姆' }, data: '汤姆' });
      fireEvent.input(input, { target: { value: '汤姆' } });
      await screen.findByRole('button', { name: '汤姆 角色' });
      expect(performSearch).toHaveBeenCalledTimes(1);
      expect(performSearch).toHaveBeenCalledWith('汤姆', mockGameData);
      expect(preparePinyinIndex).not.toHaveBeenCalled();
      fireEvent.keyDown(input, { key: 'Enter', isComposing: true });
      fireEvent.keyDown(input, { key: 'Enter', keyCode: 229 });
      expect(mockNavigate).not.toHaveBeenCalled();
      fireEvent.keyDown(input, { key: 'Enter' });
      expect(mockNavigate).toHaveBeenCalledWith('/characters/tom-key');
    }
  );

  it('leaves candidate keys to the IME and discards interrupted composition on close', async () => {
    const onClose = jest.fn();
    const { rerender } = render(<SearchDialog open onClose={onClose} isMobile />);
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: '汤姆' } });
    await screen.findByRole('button', { name: '汤姆 角色' });
    fireEvent.compositionStart(input);
    fireEvent.change(input, { target: { value: 'jie' } });
    for (const key of ['ArrowDown', 'ArrowUp', 'Enter', 'Escape']) {
      expect(fireEvent.keyDown(input, { key })).toBe(true);
    }
    expect(mockNavigate).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();

    rerender(<SearchDialog open={false} onClose={onClose} isMobile />);
    rerender(<SearchDialog open onClose={onClose} isMobile />);
    expect(screen.getByRole('textbox')).toHaveValue('汤姆');
    expect(screen.getByRole('button', { name: '汤姆 角色' })).toHaveClass('bg-control');
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'jierui' } });
    expect(preparePinyinIndex).toHaveBeenCalledTimes(1);
    expect(performSearch).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(performSearch).toHaveBeenLastCalledWith('jierui', mockGameData));
    await screen.findByRole('button', { name: '杰瑞 角色' });
  });

  it.each([false, true])('labels the search input when isMobile=%s', (isMobile) => {
    render(<SearchDialog open onClose={jest.fn()} isMobile={isMobile} />);

    const input = screen.getByRole('textbox', { name: '搜索内容' });
    expect(input).toHaveAccessibleName('搜索内容');

    fireEvent.change(input, { target: { value: '汤姆' } });

    expect(input).toHaveValue('汤姆');
    expect(input).toHaveAccessibleName('搜索内容');
  });

  it('focuses the search input after replacing a loading dialog and restores the trigger on close', async () => {
    const trigger = document.createElement('button');
    document.body.appendChild(trigger);
    trigger.focus();
    const { rerender } = render(
      <BaseDialog key='loading' open onOpenChange={jest.fn()} ariaLabel='准备搜索'>
        正在准备搜索…
      </BaseDialog>
    );
    await waitFor(() => expect(screen.getByRole('dialog')).toHaveFocus());
    rerender(<SearchDialog key='ready' open onClose={jest.fn()} isMobile={false} />);
    await waitFor(() => expect(screen.getByRole('textbox')).toHaveFocus());
    rerender(<SearchDialog key='ready' open={false} onClose={jest.fn()} isMobile={false} />);
    expect(trigger).toHaveFocus();
    trigger.remove();
  });

  it('keeps search independent of AI and supports keyboard selection', async () => {
    const fetchSpy = jest.fn();
    const originalFetch = global.fetch;
    global.fetch = fetchSpy;
    try {
      render(<SearchDialog open onClose={jest.fn()} isMobile={false} />);
      const input = screen.getByRole('textbox');
      fireEvent.change(input, { target: { value: '汤姆' } });
      await screen.findByRole('button', { name: '汤姆 角色' });
      expect(screen.queryByText('AI 助手')).not.toBeInTheDocument();
      fireEvent.keyDown(input, { key: 'ArrowDown' });
      fireEvent.keyDown(input, { key: 'Enter' });
      expect(mockNavigate).toHaveBeenCalledWith('/characters/jerry-key');
      expect(fetchSpy).not.toHaveBeenCalled();
    } finally {
      global.fetch = originalFetch;
    }
  });

  it.each([false, true])('respects reduced motion when scrolling results (%s)', async (reduced) => {
    jest.mocked(useReducedMotion).mockReturnValue(reduced);
    render(<SearchDialog open onClose={jest.fn()} isMobile={false} />);
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: '汤姆' } });
    await screen.findByRole('button', { name: '汤姆 角色' });

    expect(HTMLElement.prototype.scrollIntoView).toHaveBeenLastCalledWith({
      behavior: reduced ? 'instant' : 'smooth',
      block: 'nearest',
    });
    jest.mocked(HTMLElement.prototype.scrollIntoView).mockClear();
    fireEvent.keyDown(input, { key: 'ArrowDown' });

    expect(screen.getByRole('button', { name: '杰瑞 角色' })).toHaveClass('bg-control');
    expect(HTMLElement.prototype.scrollIntoView).toHaveBeenCalledTimes(1);
    expect(HTMLElement.prototype.scrollIntoView).toHaveBeenLastCalledWith({
      behavior: reduced ? 'instant' : 'smooth',
      block: 'nearest',
    });
  });

  it('ignores an older search that resolves after a newer query', async () => {
    let resolveOldSearch!: (results: SearchResult[]) => void;
    jest.mocked(performSearch).mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveOldSearch = resolve;
        })
    );
    render(<SearchDialog open onClose={jest.fn()} isMobile={false} />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '旧查询' } });
    await waitFor(() => expect(performSearch).toHaveBeenCalledWith('旧查询', mockGameData));
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '新查询' } });
    await screen.findByRole('button', { name: '汤姆 角色' });
    await act(async () => {
      resolveOldSearch([]);
    });
    expect(screen.getByRole('button', { name: '汤姆 角色' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('已显示 2 / 共 2 条');
  });

  it.each([false, true])(
    'shows matching titles once, using only the supplied highlight ranges (pinyin %s)',
    async (isPinyinMatch) => {
      const title = '侦探杰瑞';
      jest.mocked(performSearch).mockResolvedValue([
        {
          type: 'character',
          key: 'character:detective',
          title,
          href: '/characters/侦探杰瑞',
          matchContext: title,
          highlightRanges: isPinyinMatch ? [] : [[2, 4]],
          priority: 1,
          isPinyinMatch,
        },
      ]);
      render(<SearchDialog open onClose={jest.fn()} isMobile />);
      fireEvent.change(screen.getByRole('textbox'), {
        target: { value: isPinyinMatch ? 'jierui' : '杰瑞' },
      });
      const row = await screen.findByRole('button', { name: /侦探/ });
      expect(row).toHaveTextContent(/^侦探杰瑞角色$/);
      expect(row.querySelector('.bg-yellow-300')?.textContent).toBe(
        isPinyinMatch ? undefined : '杰瑞'
      );
    }
  );

  it('renders the supplied excerpt and highlights without reinterpreting the input', async () => {
    jest.mocked(performSearch).mockResolvedValueOnce([
      {
        type: 'item',
        key: 'item:excerpt',
        title: '片段条目',
        href: '/items/excerpt',
        matchContext: 'lead, TARGET / target',
        highlightRanges: [
          [6, 12],
          [15, 21],
        ],
        priority: 1,
        isPinyinMatch: false,
      },
    ]);
    render(<SearchDialog open onClose={jest.fn()} isMobile />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '  TaRgEt  ' } });
    const result = await screen.findByRole('button', { name: /片段条目/ });
    expect(result).toHaveTextContent('lead, TARGET / target');
    expect(screen.getByText('TARGET')).toHaveClass('bg-yellow-300');
    expect(screen.getByText('target')).toHaveClass('bg-yellow-300');
    fireEvent.click(result);
    expect(mockNavigate).toHaveBeenCalledWith('/items/excerpt');
  });

  it('renders the full pinyin excerpt when search supplies no highlight ranges', async () => {
    jest.mocked(performSearch).mockResolvedValueOnce([
      {
        type: 'buff',
        key: 'buff:shield',
        title: '护盾条目',
        href: '/buffs/shield',
        matchContext: '保留前文，护盾',
        highlightRanges: [],
        priority: 1,
        isPinyinMatch: true,
      },
    ]);
    render(<SearchDialog open onClose={jest.fn()} isMobile={false} />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'hudun' } });
    expect(await screen.findByText('保留前文，护盾')).toBeInTheDocument();
    expect(screen.queryByText('护盾', { exact: true })).not.toBeInTheDocument();
  });

  it('reveals all results in batches and keeps keyboard navigation within visible results', async () => {
    jest.mocked(performSearch).mockResolvedValue(
      Array.from({ length: 45 }, (_, index) => ({
        type: 'item',
        key: `item:${index + 1}`,
        title: `道具${index + 1}`,
        imageUrl: '',
        href: `/items/${index + 1}`,
        matchContext: '',
        highlightRanges: [],
        priority: 1,
        isPinyinMatch: false,
      }))
    );
    render(<SearchDialog open onClose={jest.fn()} isMobile />);
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: '道具' } });
    await screen.findByRole('button', { name: '道具20 道具' });
    expect(screen.getAllByRole('listitem')).toHaveLength(20);
    expect(screen.getByRole('status')).toHaveTextContent('已显示 20 / 共 45 条');

    fireEvent.keyDown(input, { key: 'ArrowUp' });
    expect(screen.getByRole('button', { name: '道具20 道具' })).toHaveClass('bg-control');
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect(screen.getByRole('button', { name: '道具1 道具' })).toHaveClass('bg-control');

    fireEvent.click(screen.getByRole('button', { name: '加载更多' }));
    await waitFor(() => expect(screen.getByRole('button', { name: '道具21 道具' })).toHaveFocus());
    expect(screen.getAllByRole('listitem')).toHaveLength(40);
    expect(screen.getByRole('status')).toHaveTextContent('已显示 40 / 共 45 条');
    fireEvent.click(screen.getByRole('button', { name: '加载更多' }));
    await waitFor(() => expect(screen.getByRole('button', { name: '道具41 道具' })).toHaveFocus());
    expect(screen.getAllByRole('listitem')).toHaveLength(45);
    expect(screen.getByRole('status')).toHaveTextContent('已显示 45 / 共 45 条');
    expect(screen.queryByRole('button', { name: '加载更多' })).not.toBeInTheDocument();

    fireEvent.keyDown(screen.getByRole('button', { name: '道具41 道具' }), { key: 'ArrowDown' });
    const nextResult = screen.getByRole('button', { name: '道具42 道具' });
    expect(nextResult).toHaveFocus();
    expect(nextResult).toHaveClass('bg-control');
    // jsdom does not synthesize the native button click produced by Enter.
    fireEvent.keyDown(nextResult, { key: 'Enter' });
    expect(mockNavigate).not.toHaveBeenCalled();
    fireEvent.click(nextResult);
    expect(mockNavigate).toHaveBeenCalledWith('/items/42');
  });

  it('keeps detailed buff results distinct when they share a fallback destination', async () => {
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
    const results: SearchResult[] = Array.from({ length: 21 }, (_, index) => ({
      type: 'buff',
      title: `状态${index + 1}`,
      key: `buff-detail:${index + 1}`,
      href: '/buffs',
      matchContext: '',
      highlightRanges: [],
      priority: 1,
      isPinyinMatch: false,
    }));
    jest.mocked(performSearch).mockResolvedValueOnce(results).mockResolvedValueOnce([results[0]!]);
    render(<SearchDialog open onClose={jest.fn()} isMobile={false} />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '状态' } });
    fireEvent.click(await screen.findByRole('button', { name: '加载更多' }));
    await waitFor(() => expect(screen.getByRole('button', { name: '状态21 状态' })).toHaveFocus());
    expect(screen.getAllByRole('listitem')).toHaveLength(21);

    fireEvent.change(screen.getByRole('textbox'), { target: { value: '状态1' } });
    await screen.findByRole('button', { name: '状态1 状态' });
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(consoleError).not.toHaveBeenCalled();
  });

  it.each(['query', 'snapshot'])('resets expanded results after a %s change', async (change) => {
    jest.mocked(performSearch).mockResolvedValue(
      Array.from({ length: 21 }, (_, index) => ({
        type: 'item',
        key: `item:${index + 1}`,
        title: `道具${index + 1}`,
        imageUrl: '',
        href: `/items/${index + 1}`,
        matchContext: '',
        highlightRanges: [],
        priority: 1,
        isPinyinMatch: false,
      }))
    );
    const { rerender } = render(<SearchDialog open onClose={jest.fn()} isMobile={false} />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '道具' } });
    fireEvent.click(await screen.findByRole('button', { name: '加载更多' }));
    await waitFor(() => expect(screen.getByRole('button', { name: '道具21 道具' })).toHaveFocus());

    if (change === 'query') {
      fireEvent.change(screen.getByRole('textbox'), { target: { value: '新查询' } });
    } else {
      jest.mocked(useSearchGameData).mockReturnValue({ ...mockGameData, characters: {} });
      rerender(<SearchDialog open onClose={jest.fn()} isMobile={false} />);
    }

    await screen.findByRole('button', { name: '加载更多' });
    expect(screen.getAllByRole('listitem')).toHaveLength(20);
    expect(screen.getByRole('status')).toHaveTextContent('已显示 20 / 共 21 条');
  });

  it('shows local search failures and recovers on a new query', async () => {
    jest.mocked(performSearch).mockRejectedValueOnce(new Error('search failed'));
    render(<SearchDialog open onClose={jest.fn()} isMobile={false} />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '汤姆' } });
    expect(await screen.findByRole('alert')).toHaveTextContent('搜索暂时不可用');
    expect(screen.queryByText('无结果')).not.toBeInTheDocument();

    fireEvent.change(screen.getByRole('textbox'), { target: { value: '杰瑞' } });
    fireEvent.click(await screen.findByRole('button', { name: '杰瑞 角色' }));
    expect(mockNavigate).toHaveBeenCalledWith('/characters/jerry-key');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('reruns the current query when a published snapshot arrives', async () => {
    const { rerender } = render(<SearchDialog open onClose={jest.fn()} isMobile={false} />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '新别名' } });
    await screen.findByRole('button', { name: '汤姆 角色' });
    const published = { ...mockGameData, characters: {} };
    jest.mocked(useSearchGameData).mockReturnValue(published);
    jest.mocked(performSearch).mockResolvedValueOnce([]);
    rerender(<SearchDialog open onClose={jest.fn()} isMobile={false} />);
    await waitFor(() => expect(performSearch).toHaveBeenLastCalledWith('新别名', published));
    expect(await screen.findByText('无结果')).toBeInTheDocument();
  });

  it('keeps the search glyph decorative beside the input', () => {
    render(<SearchDialog open onClose={jest.fn()} isMobile={false} />);

    const searchIcon = screen.getByRole('textbox').parentElement?.querySelector('svg');

    expect(searchIcon).toHaveAttribute('aria-hidden', 'true');
    expect(searchIcon).toHaveAttribute('focusable', 'false');
    expect(screen.queryByRole('img', { name: '搜索图标' })).not.toBeInTheDocument();
  });

  it.each(['close', 'result'])('preserves the search after %s and reopening', async (action) => {
    const onClose = jest.fn();
    jest.mocked(performSearch).mockResolvedValue(
      Array.from({ length: 25 }, (_, index) => ({
        type: 'item',
        key: `item:${index + 1}`,
        title: `道具${index + 1}`,
        href: `/items/${index + 1}`,
        matchContext: '匹配说明',
        highlightRanges: [],
        priority: 1,
        isPinyinMatch: false,
      }))
    );
    const { rerender } = render(<SearchDialog open onClose={onClose} isMobile />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '道具' } });
    fireEvent.click(await screen.findByRole('button', { name: '加载更多' }));
    const selectedResult = screen.getByRole('button', { name: '道具21 匹配说明 道具' });
    await waitFor(() => expect(selectedResult).toHaveFocus());
    const scrollContainer = screen.getByRole('list').parentElement!;
    fireEvent.scroll(scrollContainer, { target: { scrollTop: 600 } });
    const searchCalls = jest.mocked(performSearch).mock.calls.length;
    if (action === 'result') {
      fireEvent.click(selectedResult);
      expect(mockNavigate).toHaveBeenCalledWith('/items/21');
    } else {
      fireEvent.keyDown(document, { key: 'Escape' });
    }
    expect(onClose).toHaveBeenCalledTimes(1);

    rerender(<SearchDialog open={false} onClose={onClose} isMobile />);
    expect(screen.queryByRole('dialog', { name: '搜索' })).not.toBeInTheDocument();

    rerender(<SearchDialog open onClose={onClose} isMobile />);
    expect(screen.getByRole('textbox')).toHaveValue('道具');
    expect(screen.getByRole('status')).toHaveTextContent('已显示 25 / 共 25 条');
    expect(screen.getByRole('button', { name: '道具21 匹配说明 道具' })).toHaveClass('bg-control');
    await waitFor(() => expect(screen.getByRole('list').parentElement?.scrollTop).toBe(600));
    expect(performSearch).toHaveBeenCalledTimes(searchCalls);
  });

  it('finishes an in-flight search while closed and shows it on reopening', async () => {
    let resolveSearch!: (results: SearchResult[]) => void;
    jest.mocked(performSearch).mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveSearch = resolve;
        })
    );
    const { rerender } = render(<SearchDialog open onClose={jest.fn()} isMobile />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '汤姆' } });
    await waitFor(() => expect(resolveSearch).toBeDefined());
    rerender(<SearchDialog open={false} onClose={jest.fn()} isMobile />);
    await act(async () =>
      resolveSearch([
        {
          type: 'character',
          key: 'character:tom',
          title: '汤姆',
          href: '/characters/tom',
          matchContext: '',
          highlightRanges: [],
          priority: 1,
          isPinyinMatch: false,
        },
      ])
    );
    rerender(<SearchDialog open onClose={jest.fn()} isMobile />);
    expect(screen.getByRole('textbox')).toHaveValue('汤姆');
    expect(screen.getByRole('button', { name: '汤姆 角色' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('已显示 1 / 共 1 条');
  });
});

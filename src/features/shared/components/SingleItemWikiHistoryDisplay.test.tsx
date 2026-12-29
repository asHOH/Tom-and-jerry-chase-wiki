import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import { PublishedEntityHistoryProvider } from '@/context/PublishedEntityHistoryContext';
import { WikiChangeType, type WikiYearData } from '@/data/types';

import SingleItemWikiHistoryDisplay from './SingleItemWikiHistoryDisplay';

const mockReadLocalHistory = jest.fn<WikiYearData[], []>();
const getHistoryLine = (text: string) =>
  screen.getByText((_, element) => element?.tagName === 'SPAN' && element.textContent === text);

jest.mock('@/data/wikiHistory', () => ({
  get wikiHistoryData() {
    return mockReadLocalHistory();
  },
}));

const item = { name: '测试条目', type: 'character' } as const;
const change = { item, changeType: WikiChangeType.UPDATE };
const publishedEntry = {
  year: 2026,
  date: '4.6',
  type: WikiChangeType.UPDATE,
  description: '更新 collaborators',
};

describe('SingleItemWikiHistoryDisplay', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-05-04T00:00:00+08:00'));
    mockReadLocalHistory.mockReturnValue([
      {
        year: 2026,
        events: [
          {
            date: '4.6',
            description: '更新 collaborators',
            details: { data: { changes: [change] } },
          },
        ],
      },
      {
        year: 2025,
        events: [
          {
            date: '12.31',
            description: 'event',
            details: { data: { batchChanges: [{ changes: [change], description: 'aliases.0' }] } },
          },
        ],
      },
    ]);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('renders compact history lines and hides zero-count change type totals', async () => {
    render(<SingleItemWikiHistoryDisplay singleItem={item} />);

    fireEvent.click(await screen.findByRole('button', { name: '百科历史记录' }));

    expect(screen.getByText(`${WikiChangeType.UPDATE}:`)).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.queryByText(`${WikiChangeType.CREATE}:`)).not.toBeInTheDocument();
    expect(screen.queryByText(`${WikiChangeType.ADD}:`)).not.toBeInTheDocument();
    expect(screen.queryByText(`${WikiChangeType.REMOVE}:`)).not.toBeInTheDocument();
    expect(screen.queryByText(`${WikiChangeType.REWORK}:`)).not.toBeInTheDocument();
    expect(getHistoryLine(`4.6 - ${WikiChangeType.UPDATE} collaborators`)).toBeInTheDocument();
    expect(getHistoryLine(`2025.12.31 - ${WikiChangeType.UPDATE} aliases.0`)).toBeInTheDocument();
    expect(
      getHistoryLine(`4.6 - ${WikiChangeType.UPDATE} collaborators`).closest('li')
    ).toHaveClass('grid', 'grid-cols-[3.25rem_auto_1fr]', 'gap-x-1');
  });

  it('omits unrelated local history without a published provider', async () => {
    render(<SingleItemWikiHistoryDisplay singleItem={{ name: '测试条目', type: 'item' }} />);
    await waitFor(() => expect(mockReadLocalHistory).toHaveBeenCalled());
    expect(screen.queryByRole('button', { name: '百科历史记录' })).not.toBeInTheDocument();
  });

  it('matches history with an unspecified faction but not the opposite faction', async () => {
    const skill = { name: '应急治疗', type: 'specialSkill' } as const;
    const { rerender } = render(
      <PublishedEntityHistoryProvider
        item={{ ...skill, factionId: 'cat' }}
        history={{ entries: [publishedEntry], unavailable: false }}
      >
        <SingleItemWikiHistoryDisplay singleItem={skill} />
      </PublishedEntityHistoryProvider>
    );
    expect(screen.getByRole('button', { name: '百科历史记录' })).toBeInTheDocument();
    expect(mockReadLocalHistory).not.toHaveBeenCalled();
    rerender(
      <PublishedEntityHistoryProvider
        item={{ ...skill, factionId: 'cat' }}
        history={{ entries: [publishedEntry], unavailable: false }}
      >
        <SingleItemWikiHistoryDisplay singleItem={{ ...skill, factionId: 'mouse' }} />
      </PublishedEntityHistoryProvider>
    );
    await waitFor(() => expect(mockReadLocalHistory).toHaveBeenCalled());
    expect(screen.queryByRole('button', { name: '百科历史记录' })).not.toBeInTheDocument();
  });

  it.each([false, true])(
    'does not load fallback history when published entries exist: %s',
    (empty) => {
      const item = { name: '汤姆', type: 'character' } as const;
      render(
        <PublishedEntityHistoryProvider
          item={item}
          history={{
            entries: empty
              ? []
              : [
                  {
                    year: 2026,
                    date: '4.6',
                    type: WikiChangeType.UPDATE,
                    description: 'published entry',
                  },
                ],
            unavailable: false,
          }}
        >
          <SingleItemWikiHistoryDisplay singleItem={item} />
        </PublishedEntityHistoryProvider>
      );
      expect(mockReadLocalHistory).not.toHaveBeenCalled();
      if (!empty) {
        fireEvent.click(screen.getByRole('button', { name: '百科历史记录' }));
        expect(screen.getByText('更新 published entry')).toBeInTheDocument();
      }
    }
  );

  it.each([false, true])('shows an unavailable notice with preserved entries: %s', (hasEntries) => {
    render(
      <PublishedEntityHistoryProvider
        item={item}
        history={{
          entries: hasEntries ? [publishedEntry] : [],
          unavailable: true,
        }}
      >
        <SingleItemWikiHistoryDisplay singleItem={item} />
      </PublishedEntityHistoryProvider>
    );
    expect(screen.getByRole('status')).toHaveTextContent(
      hasEntries ? '部分更新记录未能加载' : '更新记录加载失败'
    );
    expect(screen.getByRole('button', { name: '刷新页面' })).toHaveAttribute('type', 'button');
    if (hasEntries) {
      fireEvent.click(screen.getByRole('button', { name: '百科历史记录' }));
      expect(getHistoryLine(`4.6 - ${WikiChangeType.UPDATE} collaborators`)).toBeInTheDocument();
    } else {
      expect(screen.queryByRole('button', { name: '百科历史记录' })).not.toBeInTheDocument();
    }
  });

  it('shares failure status with related skills without leaking it to unrelated items', () => {
    mockReadLocalHistory.mockReturnValue([]);
    const { rerender } = render(
      <PublishedEntityHistoryProvider
        item={{ name: '汤姆', type: 'character' }}
        history={{ entries: [], unavailable: true }}
        relatedHistory={[{ item: { name: '发怒', type: 'skill' }, history: [] }]}
      >
        <SingleItemWikiHistoryDisplay singleItem={{ name: '发怒', type: 'skill' }} />
      </PublishedEntityHistoryProvider>
    );
    expect(screen.getByRole('status')).toHaveTextContent('更新记录加载失败');
    rerender(
      <PublishedEntityHistoryProvider
        item={{ name: '汤姆', type: 'character' }}
        history={{ entries: [], unavailable: true }}
      >
        <SingleItemWikiHistoryDisplay singleItem={{ name: '无关', type: 'item' }} />
      </PublishedEntityHistoryProvider>
    );
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});

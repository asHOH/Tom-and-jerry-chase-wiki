import { fireEvent, render, screen, within } from '@testing-library/react';

import { officialUpdateNotices } from '@/data/officialUpdateNotices';

import TodayHighlightsCard from './TodayHighlightsCard';

jest.mock('@/lib/gameUtils', () => ({
  ...jest.requireActual('@/lib/gameUtils'),
  getGameDate: () => new Date(2026, 10, 22),
}));

jest.mock('@/context/TraitsContext', () => ({
  useTraitsData: () => ({
    测试特性: {
      description: '测试特性描述',
      group: [
        { name: '汤姆', type: 'character' },
        { name: '番茄', type: 'item' },
      ],
    },
  }),
}));

jest.mock('@/features/shared/history/onThisDay', () => ({
  ...jest.requireActual('@/features/shared/history/onThisDay'),
  getOnThisDayEvents: () => ({
    topTier: [
      {
        year: 2015,
        date: '5.13',
        description: '网易获得《猫和老鼠》IP代理权。',
        milestone: 'IP代理权确认',
      },
    ],
    others: [],
  }),
}));

describe('TodayHighlightsCard', () => {
  it('opens the archive on the newest year and lets readers browse other years', () => {
    render(<TodayHighlightsCard />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '历年更新公告' }));
    const archive = within(screen.getByRole('dialog', { name: '官方更新公告' }));
    const year = archive.getByRole('combobox', { name: '公告年份' });
    expect(year).toHaveValue(Object.keys(officialUpdateNotices).at(-1));

    fireEvent.change(year, { target: { value: '2026' } });
    expect(
      archive.getAllByRole('link', { name: /2026年7月/ }).map((link) => link.textContent)
    ).toEqual(['02', '09', '16', '23', '30']);
    const months = archive
      .getAllByRole('term')
      .map((term) => Number.parseInt(term.textContent!, 10));
    expect(months).toEqual([...months].sort((a, b) => b - a));
    expect(archive.getByRole('link', { name: /2026年7月30日/ })).toHaveAttribute(
      'href',
      'https://mp.weixin.qq.com/s/s3WpuWWiyOOIbHnXRVfOhg'
    );
    fireEvent.change(year, { target: { value: '2020' } });
    expect(archive.queryByRole('link', { name: /2026年/ })).not.toBeInTheDocument();
    expect(archive.getByRole('link', { name: /2020年9月30日/ })).toHaveAttribute(
      'href',
      'https://mp.weixin.qq.com/s/C5ZTF9RHrHnwiULOa3ZHrg'
    );
    expect(archive.queryByRole('link', { name: /2020年10月1日/ })).not.toBeInTheDocument();
  });

  it('renders the daily trait and history entries without a wrapper heading', () => {
    render(<TodayHighlightsCard />);

    expect(screen.queryByRole('heading', { name: '今日' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: '每日特性' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: '历史上的今天' })).toBeInTheDocument();
    expect(screen.getByText(/测试特性描述/)).toBeInTheDocument();
    expect(screen.getByText('网易获得《猫和老鼠》IP代理权。')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '查看全部特性' })).toHaveAttribute(
      'href',
      '/mechanics/traitCollection'
    );
    expect(screen.getAllByText('2026年11月22日')).toHaveLength(1);
  });
});

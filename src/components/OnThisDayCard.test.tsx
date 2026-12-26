import { fireEvent, render, screen } from '@testing-library/react';

import { getOnThisDayEvents } from '@/features/shared/history/onThisDay';

import OnThisDayCard from './OnThisDayCard';

jest.mock('@/features/shared/history/onThisDay', () => ({
  ...jest.requireActual('@/features/shared/history/onThisDay'),
  getOnThisDayEvents: jest.fn(),
}));

const getEntriesMock = jest.mocked(getOnThisDayEvents);

beforeEach(() => {
  getEntriesMock.mockReturnValue({
    topTier: [
      {
        year: 2015,
        date: '5.13',
        description: '网易获得《猫和老鼠》IP代理权。',
        milestone: 'IP代理权确认',
      },
    ],
    others: [
      { year: 2018, date: '5.12-5.19', description: '游戏开启第三次测试。' },
      { year: 2019, date: '5.14-5.20', description: '游戏开启第四次测试。' },
    ],
  });
});

describe('OnThisDayCard', () => {
  it('links only exact notice dates, not ranges or missing years', () => {
    getEntriesMock.mockReturnValue({
      topTier: [
        { year: 2019, date: '6.13', description: '角色上线' },
        { year: 2019, date: '6.13-06.20', description: '活动期间' },
        { year: 2018, date: '6.13', description: '测试期间' },
      ],
      others: [],
    });
    render(<OnThisDayCard />);

    const link = screen.getByRole('link');
    expect(link).toHaveTextContent(/^2019\.6\.13$/);
    expect(link).toHaveAccessibleName('2019.6.13官方更新公告（在新标签页打开）');
    expect(screen.getByText('2019.6.13-6.20')).toBeInTheDocument();
    expect(screen.getByText('2018.6.13')).toBeInTheDocument();
    expect(link).toHaveAttribute('href', 'https://mp.weixin.qq.com/s/nr8_1MeE1PHf86dmqZWG9w');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link.closest('li')).toHaveTextContent('角色上线');
  });

  it('shows only the top tier by default', () => {
    render(<OnThisDayCard />);

    expect(screen.getByRole('heading', { name: '历史上的今天' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(screen.getByText('2015.5.13')).toBeInTheDocument();
    expect(screen.getByText('网易获得《猫和老鼠》IP代理权。')).toBeInTheDocument();
    expect(screen.getAllByText('IP代理权确认')).toHaveLength(1);
    expect(screen.queryByText('游戏开启第三次测试。')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: '展开其余 2 条' })).toHaveAttribute(
      'aria-expanded',
      'false'
    );
  });

  it('reveals the remaining entries when expanded and hides them again', () => {
    render(<OnThisDayCard />);

    expect(screen.queryByRole('button', { name: '历年更新公告' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '展开其余 2 条' }));

    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    expect(screen.getByText('游戏开启第三次测试。')).toBeInTheDocument();
    expect(screen.getByText('游戏开启第四次测试。')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '历年更新公告' })).toHaveAttribute(
      'aria-haspopup',
      'dialog'
    );

    const collapseButton = screen.getByRole('button', { name: '收起' });
    expect(collapseButton).toHaveAttribute('aria-expanded', 'true');

    fireEvent.click(collapseButton);

    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(screen.queryByText('游戏开启第三次测试。')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '历年更新公告' })).not.toBeInTheDocument();
  });

  it('omits the toggle when every entry is already visible', () => {
    getEntriesMock.mockReturnValue({
      topTier: [{ year: 2015, date: '5.13', description: '网易获得《猫和老鼠》IP代理权。' }],
      others: [],
    });

    render(<OnThisDayCard />);

    expect(screen.getByText('网易获得《猫和老鼠》IP代理权。')).toBeInTheDocument();
    expect(screen.getByRole('button')).toHaveAccessibleName('历年更新公告');
  });

  it('keeps the archive available when no entry matches the date', () => {
    getEntriesMock.mockReturnValue({ topTier: [], others: [] });

    render(<OnThisDayCard />);

    expect(screen.queryByRole('heading', { name: '历史上的今天' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: '历年更新公告' })).toBeInTheDocument();
  });
});

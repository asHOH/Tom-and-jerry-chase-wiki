import { fireEvent, render, screen } from '@testing-library/react';

import { getSingleItemOwnedBuffs } from '@/lib/singleItemOwnbuffs';

import SingleItemOwnbuffsCard from './SingleItemOwnbuffsCard';

jest.mock('@/lib/singleItemOwnbuffs', () => ({ getSingleItemOwnedBuffs: jest.fn() }));
jest.mock('@/components/Image', () => ({ __esModule: true, default: () => null }));
jest.mock('./TextWithHoverTooltips', () => ({
  __esModule: true,
  default: ({ text }: { text: string }) => <span>{text}</span>,
}));

describe('SingleItemOwnbuffsCard', () => {
  it('passes bare group names and explicit group links unchanged to the text renderer', () => {
    const description = '“测试”：隶属于分组3、7；免疫{分组8}。';
    jest.mocked(getSingleItemOwnedBuffs).mockReturnValue([{ id: '1', description }]);
    render(<SingleItemOwnbuffsCard singleItem={{ name: '测试', type: 'skill' }} />);

    expect(screen.getByText(description)).toBeInTheDocument();
  });

  it('keeps uncomparable descriptions and their group order', () => {
    jest.mocked(getSingleItemOwnedBuffs).mockReturnValue([
      { id: '1', description: '“测试-1”：{眩晕}。' },
      { id: '2', description: '“测试-2”缺少冒号' },
      { id: '3', description: '“测试-3”也缺少冒号' },
    ]);
    const { container } = render(
      <SingleItemOwnbuffsCard singleItem={{ name: '测试', type: 'item' }} />
    );

    fireEvent.click(screen.getByText('比对模式'));

    expect(screen.getByText('“测试-2”缺少冒号')).toBeInTheDocument();
    expect(screen.getByText('“测试-3”也缺少冒号')).toBeInTheDocument();
    expect(screen.queryByText(/效果相同/)).not.toBeInTheDocument();
    expect(Array.from(container.querySelectorAll('[id^="buff-"]'), (node) => node.id)).toEqual([
      'buff-1',
      'buff-2',
      'buff-3',
    ]);
  });

  it('still abbreviates equivalent descriptions', () => {
    jest.mocked(getSingleItemOwnedBuffs).mockReturnValue([
      {
        id: '1',
        description: '“测试-1”：{眩晕}；持续3秒；不会被[强制移除](不会因被猫咪抓起而被移除)。',
      },
      {
        id: '2',
        description: '“测试-2”：{眩晕}；持续3秒；不会被[强制移除](不会因被猫咪抓起而被移除)。',
      },
    ]);
    render(<SingleItemOwnbuffsCard singleItem={{ name: '测试', type: 'item' }} />);

    fireEvent.click(screen.getByText('比对模式'));

    expect(screen.getByText('“测试-2”：与“测试-1”效果相同。')).toBeInTheDocument();
  });
});

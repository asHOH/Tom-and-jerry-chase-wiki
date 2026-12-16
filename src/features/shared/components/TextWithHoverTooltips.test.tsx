import React from 'react';
import { render, screen } from '@testing-library/react';

import { characters } from '@/data/static';
import { actorProfilesByName } from '@/features/actor-profiles/data';
import { PublishedCharacterProvider } from '@/features/characters/components/character-detail/PublishedCharacterContext';
import Tooltip from '@/components/ui/Tooltip';
import { createActorProfileFixture } from '@/testUtils/actorProfiles';

import TextWithHoverTooltips from './TextWithHoverTooltips';

jest.mock('@/features/actor-profiles/data', () => ({ actorProfilesByName: { get: jest.fn() } }));
jest.mock('@/features/actor-profiles/pendingProfiles', () => ({
  PENDING_ACTOR_PROFILE_NAMES: new Set(['待补充角色']),
}));

let mockCharacterId = '汤姆';

jest.mock('@/context/DarkModeContext', () => ({
  useDarkMode: () => [false, jest.fn()] as const,
}));

jest.mock('@/hooks/useLocalEditEntity', () => ({
  useLocalCharacter: () => ({ characterId: mockCharacterId }),
}));

jest.mock('@/components/ui/Tooltip', () => ({
  __esModule: true,
  default: jest.fn(
    ({ children, content }: { children: React.ReactNode; content: React.ReactNode }) => {
      const getTextContent = (node: React.ReactNode): string =>
        React.Children.toArray(node)
          .map((child) => {
            if (typeof child === 'string' || typeof child === 'number') {
              return String(child);
            }
            if (React.isValidElement(child)) {
              const props = child.props as { children?: React.ReactNode };
              return getTextContent(props.children);
            }
            return '';
          })
          .join('');

      return <span data-tooltip={getTextContent(content)}>{children}</span>;
    }
  ),
}));

jest.mock('@/components/GotoLink', () => ({
  __esModule: true,
  default: ({
    name,
    categoryHint,
    children,
  }: {
    name: string;
    categoryHint?: string;
    children: React.ReactNode;
  }) => (
    <a data-name={name} data-category={categoryHint}>
      {children}
    </a>
  ),
}));

describe('TextWithHoverTooltips', () => {
  it('renders descriptions while a character profile is pending', () => {
    mockCharacterId = '待补充角色';
    render(
      <PublishedCharacterProvider character={{ ...characters['巴特']!, id: mockCharacterId }}>
        <TextWithHoverTooltips text='[小蜘蛛](救援队友)' />
      </PublishedCharacterProvider>
    );
    expect(screen.getByText('小蜘蛛')).toHaveAttribute('data-tooltip', '救援队友');
  });

  beforeEach(() => {
    mockCharacterId = '汤姆';
    jest
      .mocked(actorProfilesByName.get)
      .mockImplementation((name) =>
        name === '待补充角色' ? undefined : createActorProfileFixture({ name })
      );
  });

  it('renders plain text unchanged', () => {
    render(<TextWithHoverTooltips text='普通描述' />);

    expect(screen.getByText('普通描述')).toBeInTheDocument();
  });

  it('renders number+unit quantities as blue links with unit tooltips', () => {
    render(<TextWithHoverTooltips text='移速790单位长/s，范围300单位长' />);

    const rate = screen.getByText('790单位长/s');
    expect(rate.closest('a')).toHaveAttribute('href', '/mechanics/move');
    expect(rate).toHaveClass('text-blue-500', 'underline', 'dark:text-sky-300');
    expect(rate.closest('[data-tooltip]')).toHaveAttribute(
      'data-tooltip',
      expect.stringContaining('1米=32单位长')
    );
    expect(rate.closest('[data-tooltip]')).toHaveAttribute(
      'data-tooltip',
      expect.stringContaining('角色脚下阴影的横向长度约为100单位长')
    );
    expect(rate.closest('[data-tooltip]')).toHaveAttribute(
      'data-tooltip',
      expect.stringContaining('“/s”表示每秒')
    );

    expect(screen.getByText('300单位长').closest('a')).toHaveAttribute('href', '/mechanics/move');
  });

  it('renders bare per-second speeds as unit links', () => {
    render(<TextWithHoverTooltips text='以100/s的速度飞行' />);

    const rate = screen.getByText('100/s');
    expect(rate.closest('a')).toHaveAttribute('href', '/mechanics/move');
    expect(rate.closest('[data-tooltip]')).toHaveAttribute(
      'data-tooltip',
      expect.stringContaining('“/s”表示每秒')
    );
  });

  it.each(['{推速}+2.5%/秒', '额外固定增加2.5%/秒推速'])(
    'renders pushing rates with their own conversion and mechanics link: %s',
    (text) => {
      render(<TextWithHoverTooltips text={text} />);

      const rate = screen.getByRole('link', { name: '2.5%/秒' });
      expect(rate).toHaveAttribute('href', '/mechanics/object');
      expect(rate.closest('[data-tooltip]')).toHaveAttribute(
        'data-tooltip',
        expect.stringContaining('1点=5%/秒')
      );
      expect(rate.closest('[data-tooltip]')).not.toHaveAttribute(
        'data-tooltip',
        expect.stringContaining('单位长')
      );
    }
  );

  it('does not explain the English seconds abbreviation for a Chinese movement rate', () => {
    render(<TextWithHoverTooltips text='移速790单位长/秒' />);

    expect(screen.getByText('790单位长/秒').closest('[data-tooltip]')).not.toHaveAttribute(
      'data-tooltip',
      expect.stringContaining('“/s”表示每秒')
    );
  });

  it('keeps existing manual pushing tooltips without nesting unit links', () => {
    const { container } = render(
      <TextWithHoverTooltips text='[推速固定提高3%/秒](固定值加成，推速提高3%/秒)' />
    );

    expect(container.querySelector('[data-tooltip="固定值加成，推速提高3%/秒"]')).toHaveTextContent(
      '推速固定提高3%/秒'
    );
    expect(container.querySelector('a[href="/mechanics/object"]')).not.toBeInTheDocument();
  });

  it('does not link low-value resource rates to movement mechanics', () => {
    const { container } = render(<TextWithHoverTooltips text='Hp恢复速度提升1.5/秒' />);

    expect(container.querySelector('a[href="/mechanics/move"]')).not.toBeInTheDocument();
  });

  it('does not nest unit links inside bracket tooltips', () => {
    const { container } = render(<TextWithHoverTooltips text='[移速790单位长/s](移动速度)' />);

    const trigger = container.querySelector('[data-tooltip="移动速度"]');
    expect(trigger).toHaveTextContent('移速790单位长/s');
    expect(container.querySelector('a[href="/mechanics/move"]')).not.toBeInTheDocument();
  });

  it('does not nest unit links inside bracket tooltip content', () => {
    const { container } = render(<TextWithHoverTooltips text='[速度](790单位长/s)' />);

    expect(container.querySelector('[data-tooltip="790单位长/s"]')).toBeInTheDocument();
    expect(container.querySelector('a[href="/mechanics/move"]')).not.toBeInTheDocument();
  });

  it('does not treat character names as unit quantities', () => {
    const { container } = render(<TextWithHoverTooltips text='第10米可登场' />);

    expect(screen.getByText('米可')).toHaveAttribute('data-name', '米可');
    expect(container.querySelector('a[href="/mechanics/move"]')).not.toBeInTheDocument();
  });

  it('renders amber highlights', () => {
    render(<TextWithHoverTooltips text='造成==眩晕==效果' />);

    expect(screen.getByText('眩晕')).toHaveClass(
      'box-decoration-clone',
      'bg-amber-100/70',
      'font-medium'
    );
  });

  it('renders automatic links inside markdown highlights', () => {
    render(<TextWithHoverTooltips text='==布奇==登场' />);

    const link = screen.getByText('布奇');
    expect(link).toHaveAttribute('data-name', '布奇');
    expect(link.closest('.box-decoration-clone')).toHaveClass('bg-amber-100/70');
  });

  it('bolds names without changing an adjacent footnote or link destination', () => {
    const { container } = render(<TextWithHoverTooltips text='**跟随***，**{2级主动}**' />);
    expect(container.textContent).toBe('跟随*，2级主动');
    expect(screen.getByText('跟随').tagName).toBe('STRONG');
    expect(screen.getByText('2').closest('strong')).toHaveTextContent('2级主动');
    expect(screen.getByText('2').closest('a')).toHaveAttribute('data-name', '2级发怒冲刺');
  });

  it('renders emphasis in an annotation without splitting the trigger', () => {
    const { container } = render(
      <TextWithHoverTooltips text='[**名称**在==禁用==时](每隔**5秒**)' />
    );
    expect(container.querySelector('[data-tooltip="每隔5秒"]')).toHaveTextContent('名称在禁用时');
    expect(screen.getByText('名称').tagName).toBe('STRONG');
    expect(screen.getByText('禁用')).toHaveClass('bg-amber-100/70');
  });

  it('renders bracket tooltip text', () => {
    render(<TextWithHoverTooltips text='[短按](用于触发技能)' />);

    expect(screen.getByText('短按')).toHaveAttribute('data-tooltip', '用于触发技能');
  });

  it('colors numbers in annotation labels and on the dark tooltip surface', () => {
    jest.mocked(Tooltip).mockImplementationOnce(({ children, content }) => (
      <>
        <span>{children}</span>
        <span role='tooltip'>{content}</span>
      </>
    ));
    render(<TextWithHoverTooltips text='[移速提高12.5%](每层+2.5%，仅限{5V5经典奶酪赛})' />);

    expect(screen.getByText('12.5')).toHaveClass('text-blue-500', 'dark:text-sky-300');
    const tooltip = screen.getByRole('tooltip');
    expect(tooltip).toHaveTextContent('每层+2.5%，仅限5V5经典奶酪赛');
    const mode = tooltip.querySelector('a');
    expect(mode).toHaveAttribute('data-name', '5V5经典奶酪赛');
    expect(mode?.querySelectorAll('.text-sky-300')).toHaveLength(2);
    expect(
      Array.from(tooltip.querySelectorAll('.text-sky-300'), (node) => node.textContent)
    ).toEqual(['+', '2.5', '%', '5', '5']);
  });

  it('keeps bold, damage and highlighted numbers distinct inside annotations', () => {
    const { container } = render(
      <TextWithHoverTooltips text='[持续**3秒**，造成{10}伤害](说明)==[持续5秒](说明)==' />
    );

    expect(container.textContent).toBe('持续3秒，造成10伤害持续5秒');
    expect(screen.getByText('3').closest('strong')).toHaveTextContent('3秒');
    expect(screen.getByText('10')).toHaveClass('text-red-500');
    expect(container.querySelector('.box-decoration-clone')).toHaveTextContent('持续5秒');
    expect(container.querySelector('.box-decoration-clone .text-blue-500')).toBeNull();
  });

  it('renders bracket tooltips inside markdown highlights', () => {
    render(<TextWithHoverTooltips text='==[短按](用于触发技能)==' />);

    const trigger = screen.getByText('短按');
    expect(trigger).toHaveAttribute('data-tooltip', '用于触发技能');
    expect(trigger.closest('.box-decoration-clone')).toHaveClass('bg-amber-100/70');
  });

  it('renders semantic markup inside bracket-tooltip content through the same parser', () => {
    render(<TextWithHoverTooltips text='[短按](获得{隐身})' />);

    expect(screen.getByText('短按')).toHaveAttribute('data-tooltip', '获得隐身');
  });

  it('renders braced text as a goto link', () => {
    render(<TextWithHoverTooltips text='获得{主动技能}' />);

    expect(screen.getByText('主动技能')).toHaveAttribute('data-category', '技能');
    expect(screen.getByText('主动技能')).toHaveAttribute('data-name', '发怒冲刺');
  });

  it('renders numeric damage tooltip when attack boost is available', () => {
    render(<TextWithHoverTooltips text='造成{5}伤害' />);

    expect(screen.getByText('5')).toHaveClass('text-red-500');
    expect(screen.getByText(/伤害/)).toBeInTheDocument();
  });

  it('colors addition totals red without adding a damage suffix', () => {
    const { container } = render(<TextWithHoverTooltips text='{5+2}伤害' />);

    const total = screen.getByText('7');
    expect(total).toHaveClass('text-red-500');
    expect(total.closest('[data-tooltip]')).toHaveAttribute('data-tooltip', '基础伤害5+角色增伤2');
    expect(container.textContent).toBe('7伤害');
  });

  it.each(['5+2+999', '5abc+2xyz', '5+2xyz'])(
    'preserves malformed addition expression %s instead of partially evaluating it',
    (expression) => {
      render(<TextWithHoverTooltips text={`{${expression}}`} />);

      expect(screen.getByText(expression)).toHaveAttribute('data-tooltip', expression);
    }
  );

  it('never applies contributor-supplied classes', () => {
    const { container } = render(<TextWithHoverTooltips text='$暂未收录$hidden#' />);
    expect(container.querySelector('.hidden')).toBeNull();
    expect(container).toHaveTextContent('暂未收录');
  });

  it('normalizes book-title brackets to goto links', () => {
    render(<TextWithHoverTooltips text='升级《主动技能》' />);

    expect(screen.getByText('主动技能')).toHaveAttribute('data-category', '技能');
    expect(screen.getByText('主动技能')).toHaveAttribute('data-name', '发怒冲刺');
  });

  it('renders knowledge card links with category hints', () => {
    render(<TextWithHoverTooltips text='携带{击晕(知识卡)}' />);

    expect(screen.getByText('击晕').closest('a')).toHaveAttribute('data-name', '击晕');
    expect(screen.getByText('击晕').closest('a')).toHaveAttribute('data-category', '知识卡');
  });

  it('preserves knowledge card links inside markdown highlights', () => {
    render(<TextWithHoverTooltips text='=={击晕(知识卡)}==' />);

    const card = screen.getByText('击晕');
    expect(card.closest('a')).toHaveAttribute('data-category', '知识卡');
    expect(card.closest('.box-decoration-clone')).toHaveClass('bg-amber-100/70');
  });

  it('renders generic goto links for non-card entries', () => {
    render(<TextWithHoverTooltips text='获得{隐身}' />);

    expect(screen.getByText('隐身')).toHaveAttribute('data-name', '隐身');
  });

  it('links repeated entries once across automatic links, highlights and styled markup', () => {
    const { container } = render(
      <TextWithHoverTooltips text='布奇登场，==布奇==和**{布奇}**再次登场。' />
    );

    expect(container.textContent).toBe('布奇登场，布奇和布奇再次登场。');
    expect(container.querySelectorAll('[data-name="布奇"]')).toHaveLength(1);
    expect(container.querySelector('.box-decoration-clone')).toHaveTextContent('布奇');
    expect(container.querySelector('strong')).toHaveTextContent('布奇');
  });

  it.each([
    ['{击晕(知识卡)}和《击晕(知识卡)》', '击晕', '击晕和击晕'],
    ['{2级主动}和{2级发怒冲刺}', '2级发怒冲刺', '2级主动和2级发怒冲刺'],
  ])('links the repeated target once in %s', (text, target, visibleText) => {
    const { container } = render(<TextWithHoverTooltips text={text} />);

    expect(container.querySelectorAll(`[data-name="${target}"]`)).toHaveLength(1);
    expect(container.textContent).toBe(visibleText);
  });

  it('keeps same-name entries in different categories and repeated damage tooltips', () => {
    const { container } = render(
      <TextWithHoverTooltips text='{隐身(技能)}{隐身(状态)}{隐身(技能)}{5*}伤害{5*}伤害' />
    );

    expect(container.querySelectorAll('[data-name="隐身"]')).toHaveLength(2);
    expect(container.querySelector('[data-category="技能"]')).toBeInTheDocument();
    expect(container.querySelector('[data-category="状态"]')).toBeInTheDocument();
    expect(container.querySelectorAll('[data-tooltip]')).toHaveLength(2);
    expect(container.textContent).toBe('隐身隐身隐身5伤害5伤害');
  });

  it('keeps link tracking local to each description and separate from hidden tooltip content', () => {
    const { container, rerender } = render(
      <>
        <TextWithHoverTooltips text='[说明](布奇)布奇' />
        <TextWithHoverTooltips text='布奇和[布奇](说明)' />
      </>
    );

    expect(container.querySelectorAll('[data-name="布奇"]')).toHaveLength(2);

    rerender(<TextWithHoverTooltips text='布奇和布奇' />);
    expect(container.querySelectorAll('[data-name="布奇"]')).toHaveLength(1);

    rerender(<TextWithHoverTooltips text='布奇再次登场' />);
    expect(container.querySelectorAll('[data-name="布奇"]')).toHaveLength(1);
  });

  it('resolves leveled skill aliases for the current character', () => {
    render(<TextWithHoverTooltips text='强化{2级主动}' />);

    const level = screen.getByText('2');
    expect(level).toHaveClass('text-blue-500', 'dark:text-sky-300');
    const link = level.closest('a');
    expect(link).toHaveTextContent('2级主动');
    expect(link).toHaveAttribute('data-name', '2级发怒冲刺');
    expect(link).toHaveAttribute('data-category', '技能');
  });

  it('colors repeated link labels without linking the same target twice', () => {
    const { container } = render(
      <TextWithHoverTooltips text='[《2级主动》持续2秒](说明){2级主动}' />
    );

    expect(container.textContent).toBe('2级主动持续2秒2级主动');
    expect(container.querySelectorAll('a')).toHaveLength(1);
    expect(container.querySelectorAll('.text-blue-500')).toHaveLength(3);
  });

  it('resolves current character expressions', () => {
    render(<TextWithHoverTooltips text='命中CD为{:clawKnifeCdHit}秒' />);

    expect(screen.getByText('4')).toHaveClass('text-blue-500');
  });

  it('auto-wraps other character names but not the current character', () => {
    const { container, rerender } = render(<TextWithHoverTooltips text='布奇登场' />);

    expect(screen.getByText('布奇')).toHaveAttribute('data-name', '布奇');

    rerender(<TextWithHoverTooltips text='汤姆登场' />);

    expect(container.querySelector('[data-name="汤姆"]')).not.toBeInTheDocument();
    expect(screen.getByText('汤姆登场')).toBeInTheDocument();
  });

  it('auto-wraps eligible names around existing semantic markup', () => {
    render(<TextWithHoverTooltips text='布奇造成{5*}伤害' />);

    expect(screen.getByText('布奇')).toHaveAttribute('data-name', '布奇');
  });

  it('replaces buff id placeholders before rendering', () => {
    const { container } = render(<TextWithHoverTooltips text='状态：!{2}' />);

    expect(container).toHaveTextContent('“冰冻-1”');
    expect(screen.getByText('眩晕')).toHaveAttribute('data-name', '眩晕');
  });

  it('renders base-only damage with character attack boost in the tooltip', () => {
    mockCharacterId = '布奇';
    jest.mocked(actorProfilesByName.get).mockReturnValue(createActorProfileFixture({ attack: 12 }));

    render(<TextWithHoverTooltips text='造成{5*}伤害' />);

    expect(screen.getByText('17')).toHaveClass('text-red-500');
    expect(screen.getByText('17').closest('[data-tooltip]')).toHaveAttribute(
      'data-tooltip',
      expect.stringContaining('基础伤害5+角色增伤12')
    );
  });

  it('omits the page character boost without changing regular damage mechanics', () => {
    jest.mocked(actorProfilesByName.get).mockReturnValue(createActorProfileFixture({ attack: 20 }));
    const { container } = render(
      <TextWithHoverTooltips text='造成{50*,仅基础值}伤害，另造成{50*}伤害' />
    );

    expect(container.textContent).toBe('造成50伤害，另造成70伤害');
    const tooltip = screen.getByText('50').closest('[data-tooltip]')?.getAttribute('data-tooltip');
    expect(tooltip).toBe('基础伤害50，未计入当前角色增伤；实际伤害受双方增减伤影响');
    expect(screen.getByText('70').closest('[data-tooltip]')).toHaveAttribute(
      'data-tooltip',
      '基础伤害50+角色增伤20；实际伤害受双方增减伤影响'
    );
  });

  it('uses zero attack boost for damage on non-character pages', () => {
    mockCharacterId = '非角色页面';

    render(<TextWithHoverTooltips text='造成{5*}伤害' />);

    expect(screen.getByText('5').closest('[data-tooltip]')).toHaveAttribute(
      'data-tooltip',
      expect.stringContaining('基础伤害5')
    );
    expect(screen.getByText('5')).not.toHaveAttribute('data-name');
  });

  it('renders tagged damage as a tooltip on non-character pages', () => {
    mockCharacterId = '非角色页面';

    const { container } = render(<TextWithHoverTooltips text='受到{30*,不受来源影响}伤害' />);

    expect(screen.getByText('30').closest('[data-tooltip]')).toHaveAttribute(
      'data-tooltip',
      expect.stringContaining('不受攻击增伤/减伤影响')
    );
    expect(screen.getByText('不计来源影响的')).toBeInTheDocument();
    expect(screen.getByText('30')).not.toHaveAttribute('data-name');
    expect(container.textContent).toBe('受到30不计来源影响的伤害');
  });

  it('renders tagged damage notes and avoids duplicate trailing damage text', () => {
    const { container } = render(<TextWithHoverTooltips text='造成{5*,无来源}伤害' />);

    expect(screen.getByText('无来源')).toBeInTheDocument();
    expect(screen.getByText('5').closest('[data-tooltip]')).toHaveAttribute(
      'data-tooltip',
      expect.stringContaining('该伤害无来源')
    );
    expect(container.textContent).toBe('造成5无来源伤害');
  });

  it.each([
    ['=={5*}伤害==', '5伤害'],
    ['=={5*}==伤害', '5伤害'],
    ['=={_20*}==伤害', '20伤害'],
  ])('renders highlighted damage suffixes exactly once for %s', (text, expectedText) => {
    const { container } = render(<TextWithHoverTooltips text={text} />);

    expect(container.textContent).toBe(expectedText);
    expect(container.querySelector('.box-decoration-clone')).toHaveTextContent(expectedText);
  });

  it('keeps the damage suffix unique across bold markup', () => {
    const { container } = render(<TextWithHoverTooltips text='**{5*}**伤害' />);
    expect(container.textContent).toBe('5伤害');
    expect(screen.getByText('5')).toHaveClass('text-red-500');
  });

  it('renders wall crack damage tooltips', () => {
    render(<TextWithHoverTooltips text='对墙缝造成{_20*}伤害' />);

    expect(screen.getByText('20')).toHaveClass('text-red-500');
    expect(screen.getByText('20').closest('[data-tooltip]')).toHaveAttribute(
      'data-tooltip',
      expect.stringContaining('基础墙缝伤害20')
    );
  });

  it('colors tagged wall crack totals red without coloring the tag', () => {
    const { container } = render(<TextWithHoverTooltips text='{_20*,无来源}伤害' />);

    expect(container.textContent).toBe('20无来源伤害');
    expect(screen.getByText('20')).toHaveClass('text-red-500');
    expect(screen.getByText('无来源').closest('.text-red-500')).toBeNull();
    expect(screen.getByText('无来源').closest('[data-tooltip]')).toHaveAttribute(
      'data-tooltip',
      expect.stringContaining('基础墙缝伤害20')
    );
  });

  it('keeps quoted text and tooltip labels neutral while coloring numbers and operators', () => {
    const { container } = render(<TextWithHoverTooltips text='“速度+10%”外加5，“[说明](提示)”' />);

    expect(container.textContent).toBe('“速度+10%”外加5，“说明”');
    expect(container.querySelector('.text-orange-500')).toBeNull();
    expect(screen.getByText('说明')).toHaveAttribute('data-tooltip', '提示');
    expect(screen.getByText('10')).toHaveClass('text-blue-500', 'dark:text-sky-300');
    expect(screen.getByText('%')).toHaveClass('text-blue-500', 'dark:text-sky-300');
    expect(screen.getByText('5')).toHaveClass('text-blue-500', 'dark:text-sky-300');
  });

  it('does not reuse highlight keys after braced buff fields split text', () => {
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    try {
      render(<TextWithHoverTooltips text='{移速}×0.7；{跳跃能力}×0.9；{视野范围缩放}×1.2' />);

      const duplicateKeyMessages = consoleErrorSpy.mock.calls.filter(([message]) =>
        String(message).includes('Encountered two children with the same key')
      );
      expect(duplicateKeyMessages).toHaveLength(0);
    } finally {
      consoleErrorSpy.mockRestore();
    }
  });
});

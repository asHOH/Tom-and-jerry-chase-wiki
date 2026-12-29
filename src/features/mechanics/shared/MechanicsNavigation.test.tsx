import { render, screen } from '@testing-library/react';

import type { SectionNavigationShellProps } from '@/components/ui/SectionNavigationShell';

import MechanicsNavigation from './MechanicsNavigation';

const mockSectionNavigationShell = jest.fn();

jest.mock('@/components/ui/SectionNavigationShell', () => ({
  __esModule: true,
  default: function MockSectionNavigationShell(props: SectionNavigationShellProps) {
    mockSectionNavigationShell(props);
    return (
      <div>
        <span>{props.title}</span>
        <span>{props.description}</span>
        {props.children}
      </div>
    );
  },
}));

describe('MechanicsNavigation', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('configures the shared shell with conditional bottom navigation', () => {
    render(
      <MechanicsNavigation description='Mechanics description'>
        Mechanics content
      </MechanicsNavigation>
    );

    expect(screen.getByText('局内机制')).toBeInTheDocument();
    expect(screen.getByText('Mechanics description')).toBeInTheDocument();
    expect(screen.getByText('Mechanics content')).toBeInTheDocument();

    const props = mockSectionNavigationShell.mock.calls[0]?.[0] as SectionNavigationShellProps;
    expect(props).toMatchObject({
      title: '局内机制',
      description: 'Mechanics description',
      bottomNavigation: 'when-active',
    });
    expect(props.items.map(({ href }) => href)).toEqual(
      [
        'object',
        'move',
        'character',
        'role',
        'exp',
        'skill',
        'buff',
        'damage',
        'item',
        'map',
        'mode',
        'prepare',
        'view',
        'refresh',
        'traitCollection',
      ].map((id) => `/mechanics/${id}`)
    );
    expect(props.items).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          href: '/mechanics/object',
          label: '物体',
          iconSrc: '/images/entities/方块.png',
          iconAlt: '物体图标',
        }),
        expect.objectContaining({
          href: '/mechanics/refresh',
          label: '刷新',
          iconSrc: '/images/items/神秘饮料.png',
          iconAlt: '道具刷新图标',
        }),
        expect.objectContaining({
          href: '/mechanics/traitCollection',
          label: '特性大全',
          iconSrc: '/images/mouseSkills/莱恩2-蘸水笔.png',
          iconAlt: '特性图标',
        }),
      ])
    );
  });
});

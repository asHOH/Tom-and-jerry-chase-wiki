import { createElement, type ImgHTMLAttributes } from 'react';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';

import { maps } from '@/data/static';

import MapDetails from './MapDetails';

jest.mock('@/context/AppContext', () => ({ useAppContext: () => ({ isDetailedView: false }) }));
jest.mock('@/context/EditModeContext', () => ({ useEditMode: () => ({ isEditMode: false }) }));
let mockMapName = '测试地图';
jest.mock('@/hooks/useLocalEditEntity', () => ({ useLocalMap: () => ({ mapName: mockMapName }) }));
jest.mock('@/hooks/useMediaQuery', () => ({ useMobile: () => false }));
jest.mock('@/hooks/useSpecifyTypeKeyboardNavigation', () => ({
  useSpecifyTypeKeyboardNavigation: jest.fn(),
}));
jest.mock('./MapAttributesCard', () => ({ __esModule: true, default: () => null }));
jest.mock('@/features/shared/detail-view/DetailTextSection', () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock('@/features/characters/components/MapModeCharacterRelations', () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock('@/components/Image', () => ({
  __esModule: true,
  default: ({
    fill: _fill,
    priority: _priority,
    placeholder: _placeholder,
    unoptimized: _unoptimized,
    ...props
  }: ImgHTMLAttributes<HTMLImageElement> & {
    fill?: boolean;
    priority?: boolean;
    placeholder?: string;
    unoptimized?: boolean;
  }) => createElement('img', props),
}));

it('locks scrolling, moves focus into the preview, and restores focus on dismissal', async () => {
  const map = { ...Object.values(maps)[0]!, name: '测试地图', mapImageUrl: '/preview.png' };
  render(<MapDetails map={map} fixtureNames={[]} modeNames={[]} charactersData={{}} />);

  expect(screen.getByRole('img', { name: '测试地图地图预览' })).toHaveAttribute(
    'src',
    '/preview.png'
  );
  const preview = screen.getByRole('button', { name: /点击放大/ });
  expect(preview).toHaveProperty('tabIndex', 0);
  preview.focus();
  fireEvent.keyDown(preview, { key: 'Enter' });

  const dialog = screen.getByRole('dialog', { name: '全屏图片预览' });
  expect(document.body.style.overflow).toBe('hidden');
  await waitFor(() => expect(dialog).toHaveFocus());
  expect(within(dialog).getByRole('img', { name: '测试地图地图预览' })).toHaveAttribute(
    'src',
    '/preview.png'
  );
  fireEvent.mouseDown(dialog.previousElementSibling!);
  expect(dialog).toBeInTheDocument();
  fireEvent.keyDown(document, { key: 'Escape' });
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  expect(document.body.style.overflow).toBe('');
  expect(preview).toHaveFocus();

  fireEvent.click(preview);
  fireEvent.click(screen.getByRole('button', { name: '关闭全屏预览' }));
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  expect(preview).toHaveFocus();
});

it('links to the interactive map with its scene-site thumbnail', () => {
  mockMapName = '经典之家I';
  const map = maps[mockMapName]!;
  render(<MapDetails map={map} fixtureNames={[]} modeNames={[]} charactersData={{}} />);

  expect(screen.getByRole('img', { name: '经典之家I交互地图预览' })).toHaveAttribute(
    'src',
    'https://maps.tjwiki.com/map-data/classic-home-i/thumbnail.webp'
  );
  expect(screen.getByRole('link', { name: /打开交互地图/ })).toHaveAttribute(
    'href',
    'https://maps.tjwiki.com/maps/classic-home-i'
  );
  mockMapName = '测试地图';
});

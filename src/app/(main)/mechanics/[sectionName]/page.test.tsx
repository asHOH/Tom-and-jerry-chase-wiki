import type { PropsWithChildren } from 'react';
import { render, screen } from '@testing-library/react';

import { SITE_URL } from '@/constants/seo';
import MechanicsSection from '@/features/mechanics/mechanicsSection';
import { MECHANICS_NAV_ITEMS } from '@/features/mechanics/sections';

import MechanicsDetailPage, { generateMetadata, generateStaticParams } from './page';

jest.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('NEXT_NOT_FOUND');
  },
}));
jest.mock(
  '@/features/mechanics/shared/MechanicsNavigation',
  () =>
    ({ children }: PropsWithChildren) =>
      children
);
jest.mock('@/features/mechanics/sections/ArticlesIndex', () => ({ name }: { name: string }) => (
  <article>{name}</article>
));
jest.mock('@/features/mechanics/sections/TraitCollection', () => () => <h1>特性大全</h1>);

function route(sectionName: string) {
  return { params: Promise.resolve({ sectionName }) };
}

it('prerenders all and only the linked mechanics sections', () => {
  expect(generateStaticParams()).toEqual(
    MECHANICS_NAV_ITEMS.map(({ id }) => ({ sectionName: id }))
  );
});

it('shows the selection prompt on the guide index', () => {
  render(<MechanicsSection />);
  expect(screen.getByText('请在上方选择界面')).toBeInTheDocument();
  expect(screen.queryByRole('article')).not.toBeInTheDocument();
});

it('uses the decoded section for the article, title and canonical URL', async () => {
  const request = route('%6Dove');
  expect(await generateMetadata(request)).toMatchObject({
    title: '物理',
    alternates: { canonical: `${SITE_URL}/mechanics/move/` },
  });
  render(await MechanicsDetailPage(request));
  expect(screen.getByRole('article')).toHaveTextContent('move');
});

it('renders the interactive trait collection outside the article wrapper', async () => {
  render(await MechanicsDetailPage(route('traitCollection')));
  expect(screen.getByRole('heading', { name: '特性大全' })).toBeInTheDocument();
  expect(screen.queryByRole('article')).not.toBeInTheDocument();
});

it.each(['hp', 'constructor'])('does not publish an unknown section %s', async (id) => {
  expect(await generateMetadata(route(id))).toEqual({});
  await expect(MechanicsDetailPage(route(id))).rejects.toThrow('NEXT_NOT_FOUND');
});

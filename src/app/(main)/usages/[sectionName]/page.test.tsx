import { render, screen, within } from '@testing-library/react';

import { SITE_URL } from '@/constants/seo';
import UsagesSection from '@/features/usages/usagesSection';

import UsagesDetailPage, { generateMetadata, generateStaticParams } from './page';

jest.mock('next/navigation', () => ({
  usePathname: () => '/usages/',
  notFound: () => {
    throw new Error('NEXT_NOT_FOUND');
  },
}));
jest.mock('@/hooks/useMediaQuery', () => ({ useMobile: () => false }));
jest.mock('@/components/Link', () => 'a');
jest.mock('@/components/Image', () => 'img');
jest.mock('@/features/usages/articles/Use.mdx', () => () => <h1>网站使用指南</h1>);
jest.mock('@/features/usages/articles/Edit.mdx', () => () => <h1>网站编辑指南</h1>);
jest.mock('@/features/usages/articles/Manage.mdx', () => () => <h1>网站管理指南</h1>);

const guides = [
  { id: 'use', label: '使用指南', icon: '/images/mouseSkills/莱恩1-蓝图.png' },
  { id: 'edit', label: '编辑指南', icon: '/images/mouseSkills/莱恩2-蘸水笔.png' },
  { id: 'manage', label: '管理指南', icon: '/images/icons/article.png' },
];

function route(sectionName: string) {
  return { params: Promise.resolve({ sectionName }) };
}

it('keeps both navigation rows on the index, with decorative icons and no article', () => {
  render(<UsagesSection description='指南简介' />);
  expect(screen.getByRole('heading', { name: '网站说明' })).toBeInTheDocument();
  expect(screen.getByText('指南简介')).toBeInTheDocument();
  expect(screen.getByText('请在上方选择界面')).toBeInTheDocument();
  expect(screen.queryByRole('article')).not.toBeInTheDocument();

  const rows = screen.getAllByRole('list');
  expect(rows).toHaveLength(2);
  for (const row of rows) {
    const links = within(row).getAllByRole('link');
    expect(links.map((link) => link.getAttribute('href'))).toEqual(
      guides.map(({ id }) => `/usages/${id}`)
    );
    for (const { id, label, icon } of guides) {
      const link = within(row).getByRole('link', { name: label });
      expect(link).toHaveAttribute('href', `/usages/${id}`);
      const image = within(link).getByRole('presentation');
      expect(image).toHaveAttribute('alt', '');
      expect(decodeURIComponent(image.getAttribute('src')!)).toBe(icon);
    }
  }
});

it('generates one static parameter per guide', () => {
  const ids = generateStaticParams().map(({ sectionName }) => sectionName);
  expect(ids.sort()).toEqual(guides.map(({ id }) => id).sort());
});

it.each(guides)(
  'matches the $id article and metadata to its decoded URL',
  async ({ id, label }) => {
    const request = route(id === 'edit' ? '%65dit' : id);
    expect(await generateMetadata(request)).toMatchObject({
      title: label,
      alternates: { canonical: `${SITE_URL}/usages/${id}/` },
    });
    render(await UsagesDetailPage(request));
    const article = screen.getByRole('article');
    expect(article).toHaveClass('article-content');
    expect(within(article).getByRole('heading', { name: `网站${label}` })).toBeInTheDocument();
  }
);

it.each(['missing', 'constructor'])('rejects an unknown guide %s', async (id) => {
  expect(await generateMetadata(route(id))).toEqual({});
  await expect(UsagesDetailPage(route(id))).rejects.toThrow('NEXT_NOT_FOUND');
});

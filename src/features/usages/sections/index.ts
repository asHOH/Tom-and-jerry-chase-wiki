// 新增指南时，在这里登记导航项，并在 usagesSection.tsx 中关联对应的 MDX 文件。
const sections = [
  {
    id: 'use',
    label: '使用指南',
    iconSrc: '/images/mouseSkills/%E8%8E%B1%E6%81%A91-%E8%93%9D%E5%9B%BE.png',
  },
  {
    id: 'edit',
    label: '编辑指南',
    iconSrc: '/images/mouseSkills/%E8%8E%B1%E6%81%A92-%E8%98%B8%E6%B0%B4%E7%AC%94.png',
  },
  { id: 'manage', label: '管理指南', iconSrc: '/images/icons/article.png' },
] as const;

export type SectionName = (typeof sections)[number]['id'];

export const USAGES_NAV_ITEMS = sections.map((section) => ({
  ...section,
  href: `/usages/${section.id}`,
  iconAlt: '',
}));

export const usagesSectionsList = sections.map(({ id }) => id);

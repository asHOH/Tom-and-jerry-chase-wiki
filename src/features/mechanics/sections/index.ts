// 新增文章时，在这里登记导航项，并在 ArticlesIndex.tsx 中关联对应的 MDX 文件。
const sections = [
  { id: 'object', label: '物体', iconSrc: '/images/entities/方块.png' },
  { id: 'move', label: '物理', iconSrc: '/images/fixtures/侦查金丝雀.png' },
  { id: 'character', label: '角色', iconSrc: '/images/icons/mouse-faction.png' },
  { id: 'role', label: '属性', iconSrc: '/images/catSpecialSkills/应急治疗.png' },
  { id: 'exp', label: '经验', iconSrc: '/images/items/经验蛋糕.png' },
  { id: 'skill', label: '技能', iconSrc: '/images/mouseSkills/杰瑞2-大铁锤.png' },
  { id: 'buff', label: '状态', iconSrc: '/images/icons/buff.png' },
  { id: 'damage', label: '伤害', iconSrc: '/images/buffs/ic_battle_debuff_11.png' },
  { id: 'item', label: '道具', iconSrc: '/images/icons/item.png' },
  { id: 'map', label: '地图', iconSrc: '/images/icons/map.png' },
  { id: 'mode', label: '模式', iconSrc: '/images/icons/mode.png' },
  { id: 'prepare', label: '备战', iconSrc: '/images/icons/prepare.png' },
  { id: 'view', label: '视野', iconSrc: '/images/buffs/ic_battle_buff_12.png' },
  { id: 'refresh', label: '刷新', iconSrc: '/images/items/神秘饮料.png', iconAlt: '道具刷新图标' },
  {
    id: 'traitCollection',
    label: '特性大全',
    iconSrc: '/images/mouseSkills/莱恩2-蘸水笔.png',
    iconAlt: '特性图标',
  },
] as const;

export type SectionName = (typeof sections)[number]['id'];

export const MECHANICS_NAV_ITEMS = sections.map((section) => ({
  ...section,
  href: `/mechanics/${section.id}`,
  iconAlt: 'iconAlt' in section ? section.iconAlt : `${section.label}图标`,
}));

export const mechanicsSectionsList = sections.map(({ id }) => id);

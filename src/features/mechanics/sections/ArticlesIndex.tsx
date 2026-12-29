'use client';

import type { ComponentType } from 'react';

import StyledMDX from '@/components/ui/StyledMDX';

import BuffMDX from '../articles/Buff.mdx';
import CharacterMDX from '../articles/Character.mdx';
import DamageMDX from '../articles/Damage.mdx';
import ExpMDX from '../articles/Exp.mdx';
import ItemMDX from '../articles/Item.mdx';
import MapMDX from '../articles/Map.mdx';
import ModeMDX from '../articles/Mode.mdx';
import MoveMDX from '../articles/Move.mdx';
import ObjectMDX from '../articles/Object.mdx';
import PrepareMDX from '../articles/Prepare.mdx';
import RefreshMDX from '../articles/Refresh.mdx';
import RoleMDX from '../articles/Role.mdx';
import SkillMDX from '../articles/Skill.mdx';
import ViewMDX from '../articles/View.mdx';
import type { SectionName } from './index';

type ArticleName = Exclude<SectionName, 'traitCollection'>;

const articles = {
  object: ObjectMDX,
  move: MoveMDX,
  character: CharacterMDX,
  role: RoleMDX,
  exp: ExpMDX,
  skill: SkillMDX,
  buff: BuffMDX,
  damage: DamageMDX,
  item: ItemMDX,
  map: MapMDX,
  mode: ModeMDX,
  prepare: PrepareMDX,
  view: ViewMDX,
  refresh: RefreshMDX,
} satisfies Record<ArticleName, ComponentType>;

export default function MechanicsArticle({ name }: { name: ArticleName }) {
  const Article = articles[name];
  return (
    <StyledMDX className='article-content'>
      <Article />
    </StyledMDX>
  );
}

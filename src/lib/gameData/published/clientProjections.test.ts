import { characters } from '@/data/static';

import {
  projectFactionCharacters,
  projectKnowledgeCardCharacters,
  projectSpecialSkillCharacters,
} from './clientProjections';
import type { PublishedGameDataByType } from './types';

const characterId = Object.keys(characters)[0]!;
const character = characters[characterId]!;
const characterRecord = { [characterId]: character };

describe('published client projections', () => {
  it('keeps only knowledge-card usage fields for card detail pages', () => {
    const projected = projectKnowledgeCardCharacters(characterRecord)[characterId]!;

    expect(projected).toEqual({
      id: character.id,
      imageUrl: character.imageUrl,
      factionId: character.faction.id,
      knowledgeCardGroups: character.knowledgeCardGroups,
    });
    expect(projected).not.toHaveProperty('description');
    expect(projected).not.toHaveProperty('skills');
  });

  it('keeps only special-skill usage fields for skill detail pages', () => {
    const projected = projectSpecialSkillCharacters(characterRecord)[characterId]!;

    expect(projected).toEqual({
      id: character.id,
      imageUrl: character.imageUrl,
      factionId: character.faction.id,
      ...(character.specialSkills === undefined ? {} : { specialSkills: character.specialSkills }),
    });
    expect(projected).not.toHaveProperty('description');
    expect(projected).not.toHaveProperty('knowledgeCardGroups');
  });
});

it('sends only one faction and derives compact tags and weapon URLs from the supplied snapshot', () => {
  const tom: PublishedGameDataByType['characters'][string] = characters['汤姆']!;
  const edited = {
    ...tom,
    catPositioningTags: [
      {
        tagName: '进攻' as const,
        level: 4 as const,
        weapon: 1 as const,
        description: 'omitted',
        additionalDescription: 'omitted',
      },
    ],
    skills: tom.skills.map((skill) =>
      skill.type === 'weapon1' ? { ...skill, name: '新武器' } : skill
    ),
  };
  const data = { 杰瑞: characters['杰瑞']!, 汤姆: edited };
  expect(projectFactionCharacters(data, 'cat')).toEqual({
    汤姆: {
      id: '汤姆',
      imageUrl: tom.imageUrl,
      positioningTags: [
        {
          tagName: '进攻',
          level: 4,
          weapon: 1,
          weaponImageUrl: '/images/catSkills/汤姆2-新武器.png',
        },
      ],
    },
  });
  expect(Object.keys(projectFactionCharacters(data, 'mouse'))).toEqual(['杰瑞']);
});

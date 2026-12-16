import { parseDescriptionMarkup, type DescriptionToken } from '@/lib/descriptionMarkup';

import { replaceBuffIds } from '../replaceBuffIds';
import { preprocessText } from './characterText';
import { endsWithCalculatedDamageMarkup } from './damageDisplay';

export function buildTextWithHoverTooltipTokens(rawText: string, characterId: string | undefined) {
  const text = replaceBuffIds(rawText);
  return {
    text,
    tokens: parseDescriptionMarkup(text, (value) => preprocessText(value, characterId)),
  };
}

// Calculated damage already includes 伤害. Consume a following suffix even
// when the closing marker sits between the damage and the suffix.
export function claimDamageSuffixes(tokens: DescriptionToken[], hasAttackBoost: boolean) {
  return tokens.map((token, index) => {
    const previous = tokens[index - 1];
    if (
      token.type !== 'text' ||
      !/^(伤害|点伤害)/.test(token.text) ||
      !previous ||
      previous.type === 'text' ||
      previous.type === 'hoverTooltip'
    )
      return token;
    let last = previous.children.at(-1);
    while (last?.type === 'bold' || last?.type === 'highlight') last = last.children.at(-1);
    if (last?.type !== 'text' || !endsWithCalculatedDamageMarkup(last.text, hasAttackBoost))
      return token;
    return { ...token, text: token.text.replace(/^(伤害|点伤害)/, '') };
  });
}

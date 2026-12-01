import { isCalculatedDamageContentText } from './damageDisplay';
import { parseExplicitMarkup, type ParsedExplicitMarkup } from './explicitMarkup';
import { buildInlineClassTokens, type InlineClassToken } from './inlineMarkup';

type ExplicitMarkupToken = {
  type: 'explicitMarkup';
  rawContent: string;
  parsed: ParsedExplicitMarkup;
  sourceIndex: number;
  sourceEnd: number;
};

type UnitQuantityToken = {
  type: 'unitQuantity';
  kind: UnitQuantityKind;
  text: string;
  sourceIndex: number;
};

export type UnitQuantityKind = 'length' | 'cheesePushSpeed';

export type SemanticTextToken = InlineClassToken | ExplicitMarkupToken | UnitQuantityToken;

const UNIT_QUANTITY_PATTERN =
  /\d+(?:\.\d+)?\s*(?:%\s*[\/／]\s*(?:秒|s)(?!\s*[²2])|单位(?:长(?:度)?|距离)(?:\s*[\/／]\s*(?:秒|s)(?!\s*[²2]))?|单位\s*[\/／]\s*(?:秒|s)(?!\s*[²2])|[\/／]\s*(?:秒|s)(?!\s*[²2]))/g;

const BARE_RATE_PATTERN = /^\d+(?:\.\d+)?\s*[\/／]\s*(?:秒|s)$/;

// Bare per-second values below 100 are resource rates (Hp, timers), not 单位长 speeds.
const MIN_BARE_RATE_VALUE = 100;

const isCheesePushRate = (source: string, index: number, length: number): boolean => {
  // Keep explicit markup in the context: {推速} has already become a separate token.
  const before =
    source
      .slice(0, index)
      .split(/[，,；;。！？!?\n]/)
      .at(-1) ?? '';
  const after = source.slice(index + length).split(/[，,；;。！？!?\n]/)[0] ?? '';
  const clause = before + after;
  return /推速|推奶酪速度/.test(clause) && !/[=＝]/.test(clause);
};

const splitUnitQuantities = (
  text: string,
  sourceOffset: number,
  source: string
): SemanticTextToken[] => {
  const tokens: SemanticTextToken[] = [];
  const pattern = new RegExp(UNIT_QUANTITY_PATTERN.source, 'g');
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    const isPercentRate = match[0].includes('%');
    if (isPercentRate && !isCheesePushRate(source, sourceOffset + match.index, match[0].length)) {
      continue;
    }
    if (BARE_RATE_PATTERN.test(match[0]) && Number.parseFloat(match[0]) < MIN_BARE_RATE_VALUE) {
      continue;
    }

    if (match.index > lastIndex) {
      tokens.push({
        type: 'text',
        text: text.slice(lastIndex, match.index),
        sourceIndex: sourceOffset + lastIndex,
      });
    }

    tokens.push({
      type: 'unitQuantity',
      kind: isPercentRate ? 'cheesePushSpeed' : 'length',
      text: match[0],
      sourceIndex: sourceOffset + match.index,
    });

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push({
      type: 'text',
      text: text.slice(lastIndex),
      sourceIndex: sourceOffset + lastIndex,
    });
  }

  return tokens;
};

const appendTextTokens = (
  tokens: SemanticTextToken[],
  text: string,
  sourceOffset: number,
  enableUnitQuantityTokens: boolean,
  source: string
): void => {
  for (const token of buildInlineClassTokens(text)) {
    if (token.type === 'text' && enableUnitQuantityTokens) {
      tokens.push(...splitUnitQuantities(token.text, sourceOffset + token.sourceIndex, source));
      continue;
    }

    tokens.push({ ...token, sourceIndex: sourceOffset + token.sourceIndex });
  }
};

export const buildSemanticTextTokens = (
  text: string,
  hasAttackBoost: boolean,
  enableUnitQuantityTokens = true
): SemanticTextToken[] => {
  const tokens: SemanticTextToken[] = [];
  const explicitMarkupPattern = /\{([^}]+?)\}|《([^》]+?)》/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = explicitMarkupPattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      appendTextTokens(
        tokens,
        text.slice(lastIndex, match.index),
        lastIndex,
        enableUnitQuantityTokens,
        text
      );
    }

    const rawContent = match[1] ?? match[2] ?? '';
    const parsed = parseExplicitMarkup(rawContent);
    let sourceEnd = explicitMarkupPattern.lastIndex;
    if (isCalculatedDamageContentText(parsed.contentText, hasAttackBoost)) {
      const suffixMatch = /^(伤害|点伤害)/.exec(text.slice(sourceEnd));
      if (suffixMatch) {
        sourceEnd += suffixMatch[0].length;
        explicitMarkupPattern.lastIndex = sourceEnd;
      }
    }

    tokens.push({
      type: 'explicitMarkup',
      rawContent,
      parsed,
      sourceIndex: match.index,
      sourceEnd,
    });
    lastIndex = sourceEnd;
  }

  if (lastIndex < text.length) {
    appendTextTokens(tokens, text.slice(lastIndex), lastIndex, enableUnitQuantityTokens, text);
  }

  return tokens;
};

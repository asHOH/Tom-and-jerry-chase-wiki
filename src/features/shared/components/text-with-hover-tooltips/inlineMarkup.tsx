import type { RenderTextPart } from './types';

export type InlineClassToken =
  | {
      type: 'text';
      text: string;
      sourceIndex: number;
    }
  | {
      type: 'styledText';
      text: string;
      className: string;
      sourceIndex: number;
    };

export const buildInlineClassTokens = (text: string): InlineClassToken[] => {
  const tokens: InlineClassToken[] = [];
  let lastIndex = 0;
  const classPattern = /\$([^$]+)\$([^#]+)#?/g;
  let match: RegExpExecArray | null;

  while ((match = classPattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({
        type: 'text',
        text: text.slice(lastIndex, match.index),
        sourceIndex: lastIndex,
      });
    }

    tokens.push({
      type: 'styledText',
      text: match[1] || '',
      className: match[2] || '',
      sourceIndex: match.index,
    });

    lastIndex = classPattern.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push({ type: 'text', text: text.slice(lastIndex), sourceIndex: lastIndex });
  }

  return tokens;
};

export const extractTextFromInlineClassTokens = (tokens: InlineClassToken[]): string =>
  tokens.map((token) => token.text).join('');

export const renderInlineClassTokens = (
  tokens: InlineClassToken[],
  keyPrefix: string = 'class'
): RenderTextPart[] =>
  tokens.map((token) =>
    token.type === 'text' ? (
      token.text
    ) : (
      <span key={`${keyPrefix}-${token.sourceIndex}`} className={token.className}>
        {token.text}
      </span>
    )
  );

export type NumberStyle = 'default' | 'tooltip' | 'inherit';

const renderNumbers = (text: string, style: NumberStyle, partIndex: number): RenderTextPart[] => {
  const parts: RenderTextPart[] = [];
  const regex = /(\d+(?:\.\d+)?)|([+\-×÷±%])/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }

    parts.push(
      <span
        key={`numop-${partIndex}-${match.index}`}
        className={style === 'tooltip' ? 'text-sky-300' : 'text-blue-500 dark:text-sky-300'}
      >
        {match[0]}
      </span>
    );
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
};

export const colorNumbers = (parts: RenderTextPart[], style: NumberStyle): RenderTextPart[] =>
  style === 'inherit'
    ? parts
    : parts.flatMap((part, index) =>
        typeof part === 'string' ? renderNumbers(part, style, index) : part
      );

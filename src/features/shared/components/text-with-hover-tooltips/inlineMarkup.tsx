import type { RenderTextPart } from './types';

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

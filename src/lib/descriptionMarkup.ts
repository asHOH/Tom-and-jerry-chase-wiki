export type DescriptionToken =
  | { type: 'text'; text: string }
  | { type: 'bold' | 'highlight'; children: DescriptionToken[] }
  | { type: 'hoverTooltip'; label: DescriptionToken[]; content: DescriptionToken[] };

// Recognize a complete annotation before looking for closing emphasis markers.
// The label and note have independent formatting, and can contain directed links.
export function parseDescriptionMarkup(
  text: string,
  prepareText: (text: string) => string = (value) => value,
  allowTooltip = true
): DescriptionToken[] {
  const root: DescriptionToken[] = [];
  const open: { marker: string; parent: DescriptionToken[] }[] = [];
  let parts = root;
  let offset = 0;
  const plain = (value: string) => {
    if (value) parts.push({ type: 'text', text: prepareText(value) });
  };

  const pattern = allowTooltip ? /\[([^\]]+)\]\(((?:[^()]|\([^()]*\))+)\)|\*\*|==/g : /\*\*|==/g;
  for (const match of text.matchAll(pattern)) {
    plain(text.slice(offset, match.index));
    const marker = match[0];
    if (match[1] && match[2]) {
      parts.push({
        type: 'hoverTooltip',
        label: parseDescriptionMarkup(match[1], prepareText, false),
        content: parseDescriptionMarkup(match[2], prepareText, false),
      });
    } else if (open.at(-1)?.marker === marker) {
      const children = parts;
      parts = open.pop()!.parent;
      // Empty pairs separate words that must not auto-link as a card name.
      if (children.length) parts.push({ type: marker === '**' ? 'bold' : 'highlight', children });
    } else if (open.some((frame) => frame.marker === marker)) {
      // Crossing pairs are literal. At most one pair of each kind can be open.
      plain(marker);
    } else {
      open.push({ marker, parent: parts });
      parts = [];
    }
    offset = match.index + marker.length;
  }
  plain(text.slice(offset));

  // Preserve unmatched opening markers rather than silently eating text.
  while (open.length) {
    const { marker, parent } = open.pop()!;
    parent.push({ type: 'text', text: marker });
    for (const part of parts) parent.push(part);
    parts = parent;
  }
  return root;
}

export function descriptionLabelText(value: string): string {
  const visible = (token: DescriptionToken): string => {
    if (token.type === 'text') return token.text;
    return (token.type === 'hoverTooltip' ? token.label : token.children).map(visible).join('');
  };
  return parseDescriptionMarkup(value).map(visible).join('');
}

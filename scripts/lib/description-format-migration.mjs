import { createHash } from 'node:crypto';

// This is a one-time conversion. After cutover ** means bold, so a second pass
// would corrupt the new data. Pin the reviewed lines, independent of CRLF/LF.
const reviewedDigest = '722cb277fd76ca25ff2666aabb0cd57b82c5a62c89c771b234a42e3a74721572';

export const descriptionSources = [
  'src/data/maps.ts',
  ...[
    'buffs/data/buffs.ts',
    'characters/data/catCharacters.ts',
    'characters/data/mouseCharacters.ts',
    'entities/data/entities.ts',
    'fixtures/data/fixtures.ts',
    'items/data/items.ts',
    'knowledge-cards/data/catKnowledgeCards.ts',
    'knowledge-cards/data/mouseKnowledgeCards.ts',
    'modes/data/modes.ts',
    'special-skills/data/catSpecialSkills.ts',
    'special-skills/data/mouseSpecialSkills.ts',
    'buffs/data/allBuffDetailedDescriptions.json',
  ].map((file) => 'src/features/' + file),
];

const namedLabels = new Set(['被照射', '可附身角色', '竞技', '特殊机制']);
const namedRoles =
  /^(?:地形更改|彩蛋区域)\d*$|^(?:地球人|预言大师|鲁莽骑士|私人保镖|法医学者|警察局长|外星人|暴躁星人|赏金星人|黑暗星人|清理星人|混乱星人)$/;

function classify(label, classes, preceding) {
  if (preceding.endsWith('播放')) return 'sound';
  // 7 is a multiplier, 10 is a stated value. Neither is a damage calculation.
  if (/^-?\d+$/.test(label) || label === '128*208' || label === '15×当前感电层数') return 'plain';
  if (
    classes.includes('font-bold') ||
    classes === 'text-bold' ||
    namedLabels.has(label) ||
    namedRoles.test(label)
  )
    return 'bold';
  return 'highlight';
}

export function convertDescription(value, count = () => {}) {
  // Convert old highlights first. Never re-scan newly emitted bold markers.
  return (
    value
      // Empty markers split words that would otherwise auto-link unrelated cards.
      .replaceAll('$$#', '****')
      .replace(/\*\*(.*?)\*\*/g, (_, label) => {
        count(label ? 'existingHighlight' : 'emptyMarker');
        return label ? '==' + label + '==' : '****';
      })
      .replace(/\$([^$\r\n]+)\$([^#\r\n]+)#/g, (_, label, classes, index, text) => {
        const kind = classify(label, classes, text.slice(Math.max(0, index - 2), index));
        count(kind);
        if (kind === 'plain') return label;
        if (kind === 'sound') return '“' + label + '”';
        if (kind === 'bold') {
          // 米雪儿 uses a trailing literal star as a footnote, outside the delimiter.
          return label.endsWith('*') ? '**' + label.slice(0, -1) + '***' : '**' + label + '**';
        }
        return '==' + label + '==';
      })
  );
}

export function planDescriptionMigration(sources) {
  const digest = createHash('sha256');
  const counts = {};
  const changes = [];
  for (const [file, source] of sources) {
    const lines = source
      .split(/\r?\n/)
      .filter((line) => /\*\*.*?\*\*|\$[^$]+\$[^#]+#|\$\$#/.test(line));
    digest.update(JSON.stringify([file, lines]));
    const updated = convertDescription(source, (kind) => {
      counts[kind] = (counts[kind] ?? 0) + 1;
    });
    if (updated !== source) changes.push({ file, source, updated });
  }
  if (digest.digest('hex') !== reviewedDigest) {
    throw new Error(
      'Not the reviewed pre-migration source. Refusing a second or partial conversion.'
    );
  }
  return { changes, counts };
}

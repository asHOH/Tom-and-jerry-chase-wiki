import { descriptionLabelText } from '@/lib/descriptionMarkup';

import { buildTextWithHoverTooltipTokens, claimDamageSuffixes } from './textWithHoverTooltipTokens';

const parse = (text: string) => buildTextWithHoverTooltipTokens(text, '汤姆').tokens;
const plain = (text: string) => ({ type: 'text', text });

describe('description formatting', () => {
  it.each(['**', '=='])(
    'isolates matching %s markers inside a tooltip from its wrapper',
    (marker) => {
      const type = marker === '**' ? 'bold' : 'highlight';
      const input = marker + '[标记](' + marker + '说明' + marker + ')' + marker;
      expect(parse(input)).toEqual([
        {
          type,
          children: [
            {
              type: 'hoverTooltip',
              label: [plain('标记')],
              content: [{ type, children: [plain('说明')] }],
            },
          ],
        },
      ]);
      expect(descriptionLabelText(input)).toBe('标记');
    }
  );

  it('keeps only the displayed label for directed links inside annotations', () => {
    expect(descriptionLabelText('==[**说明**](见{汤姆(角色)}的技能)==')).toBe('说明');
  });

  it('keeps emphasis within each half of an annotation', () => {
    expect(parse('A[**B**](C==D==)E')).toEqual([
      plain('A'),
      {
        type: 'hoverTooltip',
        label: [{ type: 'bold', children: [plain('B')] }],
        content: [plain('C'), { type: 'highlight', children: [plain('D')] }],
      },
      plain('E'),
    ]);
  });

  it('preserves whole annotations and category hints inside emphasis', () => {
    expect(parse('==[布奇]({隐身(技能)})==')).toEqual([
      {
        type: 'highlight',
        children: [
          { type: 'hoverTooltip', label: [plain('{布奇}')], content: [plain('{隐身(技能)}')] },
        ],
      },
    ]);
  });

  it.each(['**{5*,无来源}**伤害', '=={_20*}==点伤害'])(
    'claims a damage suffix once for %s',
    (text) => {
      expect(claimDamageSuffixes(parse(text), true).at(-1)).toEqual(plain(''));
    }
  );

  it('does not consume addition suffixes or damage when an attack profile is unavailable', () => {
    for (const [text, boost] of [
      ['=={5+2}==伤害', true],
      ['**{5}**伤害', false],
    ] as const) {
      const tokens = parse(text);
      expect(claimDamageSuffixes(tokens, boost)).toEqual(tokens);
    }
  });

  it('does not turn words separated by empty markers into knowledge-card links', () => {
    expect(parse('飞****跃')).toEqual([plain('飞'), plain('跃')]);
  });

  it('retains unmatched punctuation and a literal footnote after a bold label', () => {
    const input = '**跟随***，==未闭合';
    expect(parse(input)[0]).toEqual({ type: 'bold', children: [plain('跟随')] });
    expect(descriptionLabelText(input)).toBe('跟随*，==未闭合');
  });
});

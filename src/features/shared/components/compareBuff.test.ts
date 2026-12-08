import buffData from '@/features/buffs/data/allBuffDetailedDescriptions.json';

import { compareBuffDescriptions } from './compareBuff';

const descriptions: Record<string, string> = buffData;

describe('compareBuffDescriptions', () => {
  it.each([
    {
      kind: 'clearance',
      current: '“新”：可被[清除](会被“隐身-（4、8、9、10）”清除)。',
      reference: '“旧”：可被[清除](会被“隐身-（1、2、3、4、5、6、7、8、9、10）”清除)。',
      removed: ['隐身-1', '隐身-2', '隐身-3', '隐身-5', '隐身-6', '隐身-7'],
    },
    {
      kind: 'immunity',
      current: '“新”：免疫[部分状态](“踩碎片”、“眩晕-（6、14）”)。',
      reference: '“旧”：免疫[部分状态](“踩碎片”、“眩晕-（6、7、8、10、11、12、13、14）”)。',
      removed: ['眩晕-7', '眩晕-8', '眩晕-10', '眩晕-11', '眩晕-12', '眩晕-13'],
    },
  ])(
    'reports only the partially removed variants in $kind lists',
    ({ current, reference, removed }) => {
      const diff = compareBuffDescriptions(current, reference, '旧');

      expect(diff).toContain(`删除${removed.map((variant) => `“${variant}”`).join('、')}`);
      expect(diff?.match(/“(?:隐身|眩晕)-[^”]+”/g)).toHaveLength(removed.length);
    }
  );

  it('retains every partially added variant and groups complete changes only once', () => {
    expect(
      compareBuffDescriptions('“新”：清除“隐身-（1、2、3）”。', '“旧”：清除“隐身-3”。', '旧')
    ).toBe('“新”：相比“旧”：[清除列表变化](新增“隐身-1”、“隐身-2”)。');
    expect(compareBuffDescriptions('“新”：清除“隐身-（1、2、3）”。', '“旧”：', '旧')).toBe(
      '“新”：相比“旧”：[清除列表变化](新增“隐身-（1、2、3）”)。'
    );
  });

  it.each(['清除{眩晕}', '清除本状态', '免疫{直接抓起}效果', '清除{护盾}/{无敌}'])(
    'compares unquoted immunity/clearance clauses as ordinary text: %s',
    (clause) => {
      expect(compareBuffDescriptions(`“新”：${clause}。`, '“旧”：', '旧')).toContain(
        `新增${clause}`
      );
      expect(compareBuffDescriptions('“新”：', `“旧”：${clause}。`, '旧')).toContain(
        `删除${clause}`
      );
    }
  );

  it.each([
    ['30102', '30101'],
    ['5119', '870222'],
  ])('reports clearance in the live %s versus %s comparison', (current, reference) => {
    expect(
      compareBuffDescriptions(descriptions[current]!, descriptions[reference]!, reference)
    ).toContain('新增清除{眩晕}');
  });

  it.each(['也', '且', '并', '或', '但', '同时', '而且', '以及', '另外', '但是', '或者'])(
    'preserves meaningful connector %s',
    (connector) => {
      const diff = compareBuffDescriptions(`“新”：${connector}{眩晕}。`, '“旧”：{眩晕}。', '旧');
      expect(diff).toContain(`新增${connector}{眩晕}`);
      expect(diff).toContain('删除{眩晕}');
    }
  );

  it.each([
    ['也可被[强制移除](会因被猫咪抓起而被移除)', '可被[强制移除](会因被猫咪抓起而被移除)'],
    ['且不会被[强制移除](不会因被猫咪抓起而被移除)', '不会被[强制移除](不会因被猫咪抓起而被移除)'],
    ['且播放警报音效', '播放警报音效'],
  ])('ignores only supported boilerplate prefix in %s', (current, reference) => {
    expect(
      compareBuffDescriptions(`“新”：持续3秒，${current}。`, `“旧”：持续3秒，${reference}。`, '旧')
    ).toBe('');
  });

  it('does not normalize sound clauses with additional conditions', () => {
    expect(
      compareBuffDescriptions(
        '“新”：且播放警报音效时{眩晕}。',
        '“旧”：播放警报音效时{眩晕}。',
        '旧'
      )
    ).toContain('新增且播放警报音效时{眩晕}');
  });

  it('distinguishes unavailable comparisons from equivalent descriptions', () => {
    expect(compareBuffDescriptions('“新”缺少冒号', '“旧”：{眩晕}。', '旧')).toBeNull();
    expect(compareBuffDescriptions('“新”：{眩晕}。', '“旧”缺少冒号', '旧')).toBeNull();
    expect(
      compareBuffDescriptions('“新”：{眩晕}；持续3秒。', '“旧”：持续3秒；{眩晕}。', '旧')
    ).toBe('');
  });

  it('does not assert equality when specialized parsing ignores different words', () => {
    expect(
      compareBuffDescriptions('“新”：清除“隐身”并恢复生命值。', '“旧”：清除“隐身”。', '旧')
    ).toBeNull();
  });
});

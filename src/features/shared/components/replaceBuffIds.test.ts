import { replaceBuffIds } from './replaceBuffIds';

jest.mock('@/features/buffs/data/allBuffDetailedDescriptions.json', () => ({
  '1': '“测试-1”：{眩晕}。',
  '2': '“测试-2”缺少冒号',
  '3': '“测试-3”：{眩晕}。',
  '4': '“测试-4”：清除{眩晕}。',
  '5': '缺少状态名称：{眩晕}。',
}));

describe('replaceBuffIds comparisons', () => {
  it('keeps the current description when comparison is unavailable', () => {
    expect(replaceBuffIds('!{2-1}')).toBe('“测试-2”缺少冒号');
    expect(replaceBuffIds('!{1-2}')).toBe('“测试-1”：{眩晕}。');
    expect(replaceBuffIds('!{1-5}')).toBe('“测试-1”：{眩晕}。');
  });

  it('shows equality only for equivalent descriptions', () => {
    expect(replaceBuffIds('!{3-1}')).toBe('“测试-3”：与“测试-1”效果相同。');
    expect(replaceBuffIds('!{4-1}')).toContain('新增清除{眩晕}');
    expect(replaceBuffIds('!{4-1}')).not.toContain('效果相同');
  });
});

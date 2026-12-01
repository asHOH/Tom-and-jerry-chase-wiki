import { getBuffIcons, getBuffIconSrc } from './buffIconMap';

describe('getBuffIconSrc', () => {
  it('corrects exported pushing and attack debuff names without changing the raw map', () => {
    const icons = getBuffIcons();
    const originalIcons = { ...icons };

    expect(icons['300']).toBe('ic_battle_debuff_11');
    expect(getBuffIconSrc(icons['300'])).toBe('/images/buffs/ic_battle_debuff_10.png');
    expect(icons['2095']).toBe('ic_battle_debuff_10');
    expect(getBuffIconSrc(icons['2095'])).toBe('/images/buffs/ic_battle_debuff_11.png');
    expect(getBuffIcons()).toEqual(originalIcons);
  });

  it.each([
    '/images/buffs/ic_battle_debuff_10.png',
    '/images/buffs/ic_battle_debuff_11.png',
    'https://example.com/ic_battle_debuff_10.png',
    'data:image/png;base64,example',
    './ic_battle_debuff_11.png',
  ])('preserves explicit asset address %s', (address) => {
    expect(getBuffIconSrc(address)).toBe(address);
  });

  it.each(['ic_battle_debuff_10.png', 'ic_battle_debuff_11.webp'])(
    'preserves an explicit filename %s',
    (filename) => {
      expect(getBuffIconSrc(filename)).toBe(`/images/buffs/${filename}`);
    }
  );

  it.each(['ic_battle_buff_10', 'ic_battle_buff_11', 'other_icon'])(
    'leaves unverified and unrelated game names unchanged: %s',
    (name) => {
      expect(getBuffIconSrc(name)).toBe(`/images/buffs/${name}.png`);
    }
  );

  it('retains the missing-icon fallback', () => {
    expect(getBuffIconSrc(undefined)).toBe('/images/buffs/undefined.png');
  });
});

export const PINYIN_OPTIONS = { toneType: 'none', v: true, type: 'array' } as const;

let pinyinModule: typeof import('pinyin-pro') | null = null;

/**
 * Converts Chinese text to pinyin.
 * @param text The Chinese text to convert.
 * @returns The pinyin string, or an empty string if the input is null/undefined.
 */
export const convertToPinyin = async (text: string | undefined | null): Promise<string> => {
  if (!text) {
    return '';
  }

  if (!pinyinModule) {
    pinyinModule = await import('pinyin-pro');
  }

  return pinyinModule.pinyin(text, PINYIN_OPTIONS).join('');
};

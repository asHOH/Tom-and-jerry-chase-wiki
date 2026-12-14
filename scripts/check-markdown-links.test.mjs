import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkMarkdownLinks } from './check-markdown-links.mjs';

function check(files) {
  return checkMarkdownLinks(Object.keys(files), (file) => files[file]);
}

test('skips archived documents without hiding broken links to them from active docs', () => {
  const files = ['docs/README.md', 'docs/archive/completed/old.md', 'docs/archive/old.mdx'];
  const result = checkMarkdownLinks(files, (file) => {
    assert.equal(file, 'docs/README.md');
    return '[old](archive/completed/old.md#gone)\n[missing](archive/missing.md)';
  });
  assert.deepEqual(result, {
    documents: 1,
    checked: 2,
    errors: ['docs/README.md:2:1 Missing path — archive/missing.md'],
  });
});

test('resolves repository paths, encoded names and GitHub heading fragments across files', () => {
  const result = check({
    'README.md': '## 💻 本地开发\n\n[docs](docs/) [start](#-本地开发)',
    'docs/Guide.md': [
      '## **安装** `CLI`',
      '## 安装 CLI',
      '[intro](../README.md#-%E6%9C%AC%E5%9C%B0%E5%BC%80%E5%8F%91)',
      '[repeat](#安装-cli-1)',
      '[code](/src/%28main%29/%5Bid%5D/page.tsx#L42)',
      '![image](assets/icon%20%231.png?raw=true)',
    ].join('\n'),
    'src/(main)/[id]/page.tsx': '',
    'docs/assets/icon #1.png': '',
  });
  assert.deepEqual(result, { errors: [], checked: 6, documents: 2 });
});

test('reports every broken path, reference definition, fragment and malformed escape at its source', () => {
  const { errors } = check({
    'docs/old.md': [
      '[wrong case](../readme.md)',
      '- [gone](../README.md#old)',
      '- ![icon][logo]',
      '- [bad](%zz.md)',
      '',
      '[logo]: ./missing.png',
    ].join('\n'),
    'README.md': '# New',
  });
  assert.deepEqual(errors, [
    'docs/old.md:1:1 Missing path — ../readme.md',
    'docs/old.md:2:3 Missing heading — ../README.md#old',
    'docs/old.md:4:3 Invalid URL encoding — %zz.md',
    'docs/old.md:6:1 Missing path — ./missing.png',
  ]);
});

test('ignores example syntax, comments, external URLs and site routes but checks MDX assets', () => {
  const result = check({
    'docs/examples.md': [
      '`[text](annotation)`',
      '<!-- [obsolete](deleted.md) -->',
      '[web](https://example.com) [email](mailto:wiki@example.com) [cdn](//example.com)',
      '~~~md',
      '[example](example.md)',
      '~~~',
    ].join('\n'),
    'src/article.mdx': [
      '[route](/mechanics/damage)',
      '![icon](/images/角色.png)',
      '![gone](/images/missing.png)',
      '[guide](../docs/examples.md)',
    ].join('\n'),
    'public/images/角色.png': '',
  });
  assert.equal(result.checked, 3);
  assert.deepEqual(result.errors, ['src/article.mdx:3:1 Missing path — /images/missing.png']);
});

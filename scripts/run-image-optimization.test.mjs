import { strict as assert } from 'node:assert';
import { execFile } from 'node:child_process';
import { copyFile, mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import sharp from 'sharp';

const script = fileURLToPath(new URL('./run-image-optimization.cjs', import.meta.url));
const run = promisify(execFile);

test('optimizes portrait thumbnails separately, restores them and invalidates on source changes', async (t) => {
  const cwd = await mkdtemp(path.join(tmpdir(), 'tjwiki-portraits-'));
  t.after(() => rm(cwd, { recursive: true, force: true }));
  const images = path.join(cwd, 'public', 'images');
  const generate = async () => (await run(process.execPath, [script], { cwd })).stdout;
  const file = (name) => path.join(images, name);
  const dimensions = async (name) => {
    const { width, height } = await sharp(await readFile(file(name))).metadata();
    return [width, height];
  };
  for (const dir of ['cats', 'mice', 'icons']) await mkdir(file(dir), { recursive: true });
  const portrait = file('cats/汤姆.png');
  await sharp({ create: { width: 560, height: 720, channels: 4, background: 'red' } })
    .png()
    .toFile(portrait);
  await copyFile(portrait, file('icons/cat.png'));
  await sharp({ create: { width: 80, height: 90, channels: 4, background: 'blue' } })
    .png()
    .toFile(file('mice/杰瑞.png'));
  // A sibling from an unknown resize policy must not seed the new cache.
  await writeFile(file('cats/汤姆.grid.avif'), 'stale');
  assert.match(await generate(), /outputs=10 converted=10/);
  for (const format of ['avif', 'webp']) {
    assert.deepEqual(await dimensions('cats/汤姆.' + format), [560, 720]);
    assert.deepEqual(await dimensions('cats/汤姆.grid.' + format), [373, 480]);
    assert.deepEqual(await dimensions('mice/杰瑞.grid.' + format), [80, 90]);
  }
  assert.deepEqual((await readdir(file('icons'))).sort(), ['cat.avif', 'cat.png', 'cat.webp']);
  await rm(file('cats/汤姆.grid.avif'));
  assert.match(await generate(), /converted=0 restored=10/);
  assert.deepEqual(await dimensions('cats/汤姆.grid.avif'), [373, 480]);
  await copyFile(file('mice/杰瑞.png'), portrait);
  await generate();
  assert.deepEqual(await dimensions('cats/汤姆.grid.avif'), [80, 90]);
  assert.deepEqual(await dimensions('cats/汤姆.grid.webp'), [80, 90]);
});

import assert from 'node:assert/strict';
import test from 'node:test';

import { convertDescription, planDescriptionMigration } from './description-format-migration.mjs';

test('preserves annotations, links and damage while mapping names and logic separately', () => {
  assert.equal(
    convertDescription(
      '**{50*}**伤害，[$勇气值$text-blue-700 font-bold#达到$5$text-blue-500#](暂时$解禁$text-green-700#)'
    ),
    '=={50*}==伤害，[**勇气值**达到5](暂时==解禁==)'
  );
});

test('keeps sound names, labels, footnotes and empty word separators readable', () => {
  assert.equal(
    convertDescription(
      '播放$冻住$text-blue-700#音效，$地形更改1$text-fuchsia-600#，$跟随*$font-bold#，飞****跃，飞$$#跃'
    ),
    '播放“冻住”音效，**地形更改1**，**跟随***，飞****跃，飞****跃'
  );
});

test('manual damage quantities stay literal and cannot gain an attack bonus', () => {
  assert.equal(
    convertDescription('($7$text-red-500#*时间)，伤害提升至$10$text-red-500#'),
    '(7*时间)，伤害提升至10'
  );
});

test('refuses mismatched or already converted inputs', () => {
  for (const value of ['**新加粗**', '==高亮==', '$不同$font-bold#']) {
    assert.throws(() => planDescriptionMigration([['file.ts', value]]), /reviewed pre-migration/);
  }
});

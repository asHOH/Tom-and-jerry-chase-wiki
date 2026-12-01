import Tooltip from '@/components/ui/Tooltip';
import Link from '@/components/Link';

import type { UnitQuantityKind } from './semanticTextTokens';

type UnitQuantityProps = {
  text: string;
  kind?: UnitQuantityKind;
};

const buildUnitTooltip = (text: string, kind: UnitQuantityKind): string => {
  if (kind === 'cheesePushSpeed') {
    return '推奶酪速度单位“%/秒”（或“%/s”），表示每秒推入正常洞口的奶酪进度百分比。游戏内使用“点”，1点=5%/秒。更多信息详见机制-物体。';
  }
  const isRate = /[\/／]\s*s\s*$/.test(text);

  return `长度单位“单位长”，1米=32单位长。角色脚下阴影的横向长度约为100单位长。更多信息详见机制-物理。${isRate ? '“/s”表示每秒。' : ''}`;
};

export default function UnitQuantity({ text, kind = 'length' }: UnitQuantityProps) {
  return (
    <Tooltip asChild content={buildUnitTooltip(text, kind)}>
      <Link
        href={kind === 'cheesePushSpeed' ? '/mechanics/object' : '/mechanics/move'}
        className='text-blue-500 underline decoration-dotted decoration-1 underline-offset-2 dark:text-sky-300'
      >
        {text}
      </Link>
    </Tooltip>
  );
}

import { cn, getBuffTypeColors } from '@/lib/design';
import type { Buff, buffTypelist } from '@/data/types';
import EntityCardFrame from '@/components/ui/EntityCardFrame';
import Tag from '@/components/ui/Tag';
import Image from '@/components/Image';

const borderColorList: Record<buffTypelist, string> = {
  状态: 'border-amber-200 dark:border-amber-800',
  瞬时效果: 'border-purple-200 dark:border-purple-800',
  持续效果: 'border-blue-200 dark:border-blue-800',
  类状态: 'border-red-200 dark:border-red-800',
  属性: 'border-red-200 dark:border-red-800',
  底层效果: 'border-red-200 dark:border-red-800',
};
export default function BuffCardDisplay({ buff }: { buff: Buff }) {
  return (
    <EntityCardFrame
      variant='catalog'
      href={`/buffs/${encodeURIComponent(buff.name)}`}
      aria-label={`查看${buff.name}效果详情`}
    >
      <div
        className={cn(
          'flex w-full items-center justify-center border border-dotted pt-1 pb-1.5 text-center md:pb-3',
          borderColorList[buff.type]
        )}
      >
        {!buff.unuseImage && (
          <Image
            src={buff.imageUrl}
            alt=''
            className='h-12 w-12 object-contain'
            width={90}
            height={90}
          />
        )}
        <div className='ml-1.5 items-center justify-center text-center'>
          <h3
            className={cn(
              'mb-1 h-6 font-bold whitespace-pre text-gray-800 dark:text-white',
              buff.name.length >= 6 ? 'text-base' : 'text-lg'
            )}
          >
            {buff.name}
          </h3>
          <div
            className={cn(
              'flex items-center gap-0.5 text-sm text-gray-600 dark:text-gray-300',
              buff.unuseImage && 'justify-center'
            )}
            role='group'
            aria-label='状态属性'
          >
            {/* 正面/负面标签 */}
            <Tag
              size='xs'
              margin='compact'
              colorStyles={getBuffTypeColors(buff.type)}
              className='whitespace-nowrap'
            >
              {buff.type}
            </Tag>
          </div>
        </div>
      </div>
    </EntityCardFrame>
  );
}

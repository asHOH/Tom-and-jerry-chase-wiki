import type { ArticleDiffSegment } from '../utils/articleDiff';

export default function DiffSegments({
  segments,
  side,
}: {
  segments: ArticleDiffSegment[];
  side: 'old' | 'new';
}) {
  return segments.map((segment, index) => {
    if (segment.kind === 'removed') {
      return (
        <del
          key={`${index}-${segment.value}`}
          className='rounded-sm bg-red-300 px-0.5 font-bold text-red-950 no-underline ring-1 ring-red-400/60 dark:bg-red-700 dark:text-red-50 dark:ring-red-600'
        >
          {segment.value}
        </del>
      );
    }
    if (segment.kind === 'added') {
      return (
        <ins
          key={`${index}-${segment.value}`}
          className='rounded-sm bg-emerald-300 px-0.5 font-bold text-emerald-950 no-underline ring-1 ring-emerald-400/60 dark:bg-emerald-700 dark:text-emerald-50 dark:ring-emerald-600'
        >
          {segment.value}
        </ins>
      );
    }
    return <span key={`${side}-${index}-${segment.value}`}>{segment.value}</span>;
  });
}

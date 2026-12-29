'use client';

import { memo, useCallback, useMemo, useState, type CSSProperties } from 'react';

import { cn } from '@/lib/design';
import type { CategoryHint } from '@/lib/types';
import { usePendingFieldAwareness } from '@/context/PendingActionAwarenessContext';
import { getCharacterRelationPairLocation } from '@/features/characters/utils/characterRelationPairs';
import Button from '@/components/ui/Button';
import {
  getPendingActionWarningClassName,
  PendingActionWarningIndicator,
} from '@/components/ui/PendingActionWarning';
import Tooltip from '@/components/ui/Tooltip';
import GotoLink from '@/components/GotoLink';
import {
  ChevronDownIcon,
  ChevronUpIcon,
  PlusIcon,
  SvgIcon,
  type IconProps,
} from '@/components/icons/CommonIcons';

import { relationPresentation } from '../relationPresentation';
import { getLegalRelationKinds } from './relationMatrixEditing';
import {
  getRelationMatrixCell,
  type RelationMatrixCell,
  type RelationMatrixColumnCategory,
  type RelationMatrixDisplayKind,
  type RelationMatrixEntity,
  type RelationMatrixRowFaction,
  type RelationMatrixViewModel,
} from './relationMatrixViewModel';

type CharacterRelationsMatrixProps = {
  viewModel: RelationMatrixViewModel;
  cellSize?: number;
  isEditMode?: boolean;
  onCellSelect?: (selection: RelationMatrixCellSelection) => void;
};

export type RelationMatrixCellSelection = {
  row: RelationMatrixEntity;
  column: RelationMatrixEntity;
  cell: RelationMatrixCell | undefined;
};

const DEFAULT_RELATION_MATRIX_CELL_SIZE = 28;
const MIN_RELATION_MATRIX_CELL_SIZE = 22;
const MAX_RELATION_MATRIX_CELL_SIZE = 40;

type RelationMatrixSizing = {
  cell: CSSProperties;
  columnHeader: CSSProperties;
  cornerHeader: CSSProperties;
  rowHeader: CSSProperties;
  minorDot: CSSProperties;
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const createRelationMatrixSizing = (cellSize: number): RelationMatrixSizing => {
  const normalizedCellSize = clamp(
    cellSize,
    MIN_RELATION_MATRIX_CELL_SIZE,
    MAX_RELATION_MATRIX_CELL_SIZE
  );
  const columnHeaderHeight = clamp(normalizedCellSize * 4, 96, 152);
  const minorDotSize = clamp(Math.round(normalizedCellSize * 0.55), 14, 18);

  return {
    cell: { height: normalizedCellSize, minWidth: normalizedCellSize, width: normalizedCellSize },
    columnHeader: {
      height: columnHeaderHeight,
      minWidth: normalizedCellSize,
      width: normalizedCellSize,
    },
    cornerHeader: { height: columnHeaderHeight },
    rowHeader: { height: normalizedCellSize },
    minorDot: { height: minorDotSize, width: minorDotSize },
  };
};

const relationSymbols = {
  counter: ChevronUpIcon,
  counteredBy: ChevronDownIcon,
  collaborator: PlusIcon,
  counterEachOther: (props: IconProps) => (
    <SvgIcon {...props}>
      <path strokeLinecap='round' d='M5 8h14M5 16h14' />
    </SvgIcon>
  ),
} satisfies Record<RelationMatrixDisplayKind, (props: IconProps) => React.ReactNode>;

const getPresentation = (
  kind: RelationMatrixDisplayKind,
  category: RelationMatrixColumnCategory
) => {
  if (category === 'map' || category === 'mode') {
    if (kind === 'counter') return relationPresentation.advantage;
    if (kind === 'counteredBy') return relationPresentation.disadvantage;
  }
  return relationPresentation[kind];
};

const getLegendKinds = (
  rowFaction: RelationMatrixRowFaction,
  category: RelationMatrixColumnCategory
): RelationMatrixDisplayKind[] => {
  if (rowFaction === category) return rowFaction === 'mouse' ? ['collaborator'] : [];
  if (category === 'mouse' || category === 'cat')
    return ['counter', 'counteredBy', 'counterEachOther'];
  return ['counter', 'counteredBy'];
};

const CHARACTER_CATEGORY_HINT_BY_FACTION = {
  mouse: '鼠角色',
  cat: '猫角色',
} satisfies Record<RelationMatrixRowFaction, CategoryHint>;

const getFactionScopedCategoryHint = (
  factionId: RelationMatrixEntity['factionId'],
  hints: Record<RelationMatrixRowFaction, CategoryHint>,
  fallbackHint: CategoryHint
): CategoryHint => (factionId ? hints[factionId] : fallbackHint);

const getColumnCategoryHint = (
  column: RelationMatrixEntity,
  columnCategory: RelationMatrixColumnCategory
): CategoryHint => {
  switch (columnCategory) {
    case 'mouse':
    case 'cat':
      return CHARACTER_CATEGORY_HINT_BY_FACTION[columnCategory];
    case 'knowledgeCard':
      return getFactionScopedCategoryHint(
        column.factionId,
        { mouse: '鼠知识卡', cat: '猫知识卡' },
        '知识卡'
      );
    case 'specialSkill':
      return getFactionScopedCategoryHint(
        column.factionId,
        { mouse: '鼠特技', cat: '猫特技' },
        '特技'
      );
    case 'map':
      return '地图';
    case 'mode':
      return '游戏模式';
  }
};

const columnHeaderChunkPattern = /[A-Za-z0-9]+|./gu;

const getColumnHeaderChunks = (label: string): string[] => {
  const rawChunks = label.match(columnHeaderChunkPattern) ?? [label];
  if (Array.from(label).length <= 6) return rawChunks;

  const compactChunks: string[] = [];
  let chineseBuffer = '';
  const flushChineseBuffer = () => {
    if (!chineseBuffer) return;
    compactChunks.push(chineseBuffer);
    chineseBuffer = '';
  };

  for (const chunk of rawChunks) {
    if (/^[A-Za-z0-9]+$/.test(chunk)) {
      flushChineseBuffer();
      compactChunks.push(chunk);
      continue;
    }

    chineseBuffer += chunk;
    if (Array.from(chineseBuffer).length === 2) {
      flushChineseBuffer();
    }
  }

  flushChineseBuffer();
  return compactChunks;
};

const CellMarker = ({
  cell,
  dotStyle,
  category,
}: {
  cell: RelationMatrixCell;
  dotStyle: CSSProperties;
  category: RelationMatrixColumnCategory;
}) => {
  const SymbolIcon = relationSymbols[cell.displayKind];
  if (!cell.isMinor) {
    return <SymbolIcon size='75%' strokeWidth={4} className='max-h-5 max-w-5' />;
  }

  return (
    <span
      data-testid='relation-minor-dot'
      aria-hidden='true'
      className={cn('flex rounded-full', getPresentation(cell.displayKind, category).marker)}
      style={dotStyle}
    >
      <SymbolIcon size='100%' strokeWidth={4} />
    </span>
  );
};

const MatrixCell = memo(function MatrixCell({
  row,
  column,
  viewModel,
  sizing,
  isEditMode,
  onCellSelect,
  isRowHighlighted,
  isColumnHighlighted,
  onCellClick,
}: {
  row: RelationMatrixEntity;
  column: RelationMatrixEntity;
  viewModel: RelationMatrixViewModel;
  sizing: RelationMatrixSizing;
  isEditMode: boolean;
  onCellSelect: ((selection: RelationMatrixCellSelection) => void) | undefined;
  isRowHighlighted: boolean;
  isColumnHighlighted: boolean;
  onCellClick: (rowKey: string, columnKey: string) => void;
}) {
  const cell = getRelationMatrixCell(viewModel, row.key, column.key);
  const legalKinds = getLegalRelationKinds(row, column, viewModel.columnCategory);
  const isEditableCell = isEditMode && legalKinds.length > 0;
  const pendingDescriptors = useMemo(() => {
    if (column.type === 'character') {
      return [
        {
          op: 'set' as const,
          path: getCharacterRelationPairLocation(row.id, column.id).path,
          hasNewValue: true,
        },
      ];
    }
    return legalKinds.map((kind) => ({
      op: 'set' as const,
      path: `${row.id}.${kind}`,
      hasNewValue: true,
    }));
  }, [column.id, column.type, legalKinds, row.id]);
  const pendingSummary = usePendingFieldAwareness(pendingDescriptors);
  const majorFill =
    cell && !cell.isMinor && getPresentation(cell.displayKind, viewModel.columnCategory).marker;
  const marker = cell ? (
    <CellMarker cell={cell} dotStyle={sizing.minorDot} category={viewModel.columnCategory} />
  ) : null;
  const trigger =
    !isEditableCell && (cell || !isEditMode) ? (
      <Button
        variant='unstyled'
        aria-label={cell?.tooltipContent ?? `${row.label} 与 ${column.label}：暂无关系记录`}
        aria-pressed={isRowHighlighted && isColumnHighlighted}
        disabled={isEditMode}
        className={cn(
          'focus-visible:ring-focus flex cursor-pointer items-center justify-center border-0 p-0 transition-opacity hover:opacity-85 focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset',
          majorFill
        )}
        style={sizing.cell}
        onClick={() => onCellClick(row.key, column.key)}
      >
        {marker}
      </Button>
    ) : null;

  return (
    <td
      data-testid={`relation-cell-${row.key}-${column.key}`}
      data-highlighted-row={isRowHighlighted ? '' : undefined}
      data-highlighted-col={isColumnHighlighted ? '' : undefined}
      className={cn(
        'border-border border p-0 align-middle',
        isRowHighlighted &&
          isColumnHighlighted &&
          'bg-blue-100 ring-2 ring-blue-500 ring-inset dark:bg-blue-900',
        isRowHighlighted && !isColumnHighlighted && 'bg-blue-50 dark:bg-blue-950',
        !isRowHighlighted && isColumnHighlighted && 'bg-blue-50 dark:bg-blue-950'
      )}
      style={sizing.cell}
    >
      {isEditableCell ? (
        <Button
          variant='unstyled'
          type='button'
          aria-label={`编辑 ${row.label} 与 ${column.label} 的关系`}
          className={cn(
            'focus:ring-focus flex items-center justify-center border-0 p-0 transition-opacity hover:opacity-85 focus:ring-2 focus:outline-none',
            getPendingActionWarningClassName(pendingSummary),
            majorFill
          )}
          style={sizing.cell}
          onClick={() => onCellSelect?.({ row, column, cell })}
        >
          {marker}
          <PendingActionWarningIndicator summary={pendingSummary} />
        </Button>
      ) : cell ? (
        <Tooltip
          asChild
          clickToToggle
          content={cell.tooltipContent}
          contentClassName='pointer-coarse:pointer-events-none'
        >
          {trigger}
        </Tooltip>
      ) : (
        trigger
      )}
    </td>
  );
});

const ColumnHeader = ({
  column,
  columnCategory,
  sizing,
  isHighlighted,
}: {
  column: RelationMatrixEntity;
  columnCategory: RelationMatrixColumnCategory;
  sizing: RelationMatrixSizing;
  isHighlighted: boolean;
}) => (
  <th
    scope='col'
    className={cn(
      'border-border sticky top-0 z-20 border p-0 align-bottom',
      isHighlighted ? 'bg-blue-100 dark:bg-blue-900' : 'bg-surface-sunken'
    )}
    style={sizing.columnHeader}
  >
    <GotoLink
      name={column.label}
      href={column.href}
      categoryHint={getColumnCategoryHint(column, columnCategory)}
      className='focus:ring-focus flex h-full w-full items-end justify-center overflow-hidden px-0.5 py-1 text-center text-[12px] leading-tight font-medium text-gray-700 no-underline hover:text-blue-600 focus:ring-2 focus:outline-none dark:text-gray-200 dark:hover:text-blue-300'
    >
      <span className='flex max-h-full flex-col items-center justify-end gap-0.5 overflow-hidden'>
        {getColumnHeaderChunks(column.label).map((chunk, index) => (
          <span key={`${column.key}-${chunk}-${index}`} className='max-w-full truncate'>
            {chunk}
          </span>
        ))}
      </span>
    </GotoLink>
  </th>
);

const RowHeader = ({
  row,
  rowFaction,
  sizing,
  isHighlighted,
}: {
  row: RelationMatrixEntity;
  rowFaction: RelationMatrixRowFaction;
  sizing: RelationMatrixSizing;
  isHighlighted: boolean;
}) => (
  <th
    scope='row'
    className={cn(
      'border-border sticky left-0 z-10 max-w-28 min-w-24 border p-0',
      isHighlighted ? 'bg-blue-100 dark:bg-blue-900' : 'bg-surface-sunken'
    )}
    style={sizing.rowHeader}
  >
    <GotoLink
      name={row.label}
      href={row.href}
      categoryHint={CHARACTER_CATEGORY_HINT_BY_FACTION[rowFaction]}
      triggerClassName='block h-full leading-none'
      className='focus:ring-focus flex h-full max-w-28 items-center truncate px-2 text-left text-[12px] leading-none font-medium text-gray-700 no-underline hover:text-blue-600 focus:ring-2 focus:outline-none dark:text-gray-200 dark:hover:text-blue-300'
    >
      {row.label}
    </GotoLink>
  </th>
);

export const RelationMatrixLegend = ({
  rowFaction,
  columnCategory,
}: {
  rowFaction: RelationMatrixRowFaction;
  columnCategory: RelationMatrixColumnCategory;
}) => (
  <div className='flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-600 dark:text-gray-300'>
    {getLegendKinds(rowFaction, columnCategory).map((kind) => {
      const { label, marker } = getPresentation(kind, columnCategory);
      const SymbolIcon = relationSymbols[kind];
      return (
        <span key={kind} className='inline-flex items-center gap-1'>
          <span aria-hidden='true' className={cn('flex size-4 rounded-xs', marker)}>
            <SymbolIcon size='100%' strokeWidth={4} />
          </span>
          {label}
        </span>
      );
    })}
    <span className='inline-flex items-center gap-1'>
      <span aria-hidden='true' className='h-2.5 w-2.5 rounded-xs bg-gray-400' />
      主要关系为整格
    </span>
    <span className='inline-flex items-center gap-1'>
      <span aria-hidden='true' className='h-2 w-2 rounded-full bg-gray-400' />
      次要关系为圆点
    </span>
  </div>
);

export default function CharacterRelationsMatrix({
  viewModel,
  cellSize = DEFAULT_RELATION_MATRIX_CELL_SIZE,
  isEditMode = false,
  onCellSelect,
}: CharacterRelationsMatrixProps) {
  const sizing = useMemo(() => createRelationMatrixSizing(cellSize), [cellSize]);
  const [highlightedCell, setHighlightedCell] = useState<{
    rowKey: string;
    columnKey: string;
  } | null>(null);

  const handleCellClick = useCallback((rowKey: string, columnKey: string) => {
    setHighlightedCell((prev) =>
      prev?.rowKey === rowKey && prev?.columnKey === columnKey ? null : { rowKey, columnKey }
    );
  }, []);

  return (
    <div className='border-border bg-surface-sunken mx-auto max-h-[calc(100vh-15rem)] w-fit max-w-full overflow-auto border'>
      <table
        aria-label='角色关系矩阵'
        className='w-max border-separate border-spacing-0 text-xs text-gray-700 dark:text-gray-200'
      >
        <thead>
          <tr>
            <th
              scope='col'
              className='border-border bg-surface-sunken sticky top-0 left-0 z-30 min-w-24 border p-2 text-left align-bottom'
              style={sizing.cornerHeader}
            ></th>
            {viewModel.columns.map((column) => (
              <ColumnHeader
                key={column.key}
                column={column}
                columnCategory={viewModel.columnCategory}
                sizing={sizing}
                isHighlighted={highlightedCell?.columnKey === column.key}
              />
            ))}
          </tr>
        </thead>
        <tbody>
          {viewModel.rows.map((row) => (
            <tr key={row.key}>
              <RowHeader
                row={row}
                rowFaction={viewModel.rowFaction}
                sizing={sizing}
                isHighlighted={highlightedCell?.rowKey === row.key}
              />
              {viewModel.columns.map((column) => (
                <MatrixCell
                  key={column.key}
                  row={row}
                  column={column}
                  viewModel={viewModel}
                  sizing={sizing}
                  isEditMode={isEditMode}
                  onCellSelect={onCellSelect}
                  isRowHighlighted={highlightedCell?.rowKey === row.key}
                  isColumnHighlighted={highlightedCell?.columnKey === column.key}
                  onCellClick={handleCellClick}
                />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

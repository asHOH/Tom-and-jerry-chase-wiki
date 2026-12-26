'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, m, useDragControls, useReducedMotion } from 'motion/react';
import { createPortal } from 'react-dom';

import { cn } from '@/lib/design';
import type { DraftSummaryItem } from '@/lib/edit/editModeDrafts';
import type { EditDraftState, EditPublishOptions } from '@/lib/edit/editSession';
import type {
  PendingActionOverlapResponse,
  PendingActionOverlapSummary,
} from '@/lib/gameData/pendingActionAwarenessTypes';
import {
  getGameDataSubmitModeDescription,
  getGameDataSubmitModeLabel,
  type GameDataAdvancedSubmit,
  type GameDataSubmitMode,
} from '@/lib/gameData/submitMode';
import { useEditMode } from '@/context/EditModeContext';
import { FACTION_NAMES } from '@/constants/factions';
import Button from '@/components/ui/Button';
import { FormTextarea } from '@/components/ui/FormControls';
import {
  CheckBadgeIcon,
  CloseIcon,
  EyeIcon,
  FolderIcon,
  GripVerticalIcon,
  TrashIcon,
} from '@/components/icons/CommonIcons';
import OnboardingTutorial from '@/components/OnboardingTutorial';

export interface EditModeToolbarProps {
  /** Whether there are unsaved changes */
  isDirty: boolean;
  /** Number of changes made */
  actionCount: number;
  /** Draft info for current entity */
  draftInfo?: Pick<EditDraftState, 'actionCount' | 'retry'> | null;
  /** Summary of drafts for all entity types */
  draftsSummary?: DraftSummaryItem[];
  /** Whether publish is in progress */
  isPublishing: boolean;
  /** Called when user clicks discard */
  onDiscard: () => boolean;
  /** Called when user clicks publish */
  onPublish: (message?: string, options?: Omit<EditPublishOptions, 'message'>) => Promise<boolean>;
  /** Advanced submit controls for temporary permission downgrade */
  advancedSubmit?: GameDataAdvancedSubmit;
  pendingAwarenessUnavailable?: boolean;
  pendingDraftSummary?: PendingActionOverlapSummary | null;
  pendingOverlap?: PendingActionOverlapResponse | null;
  /** Called when user wants to exit edit mode */
  onExitEditMode: () => void;
  /** Entity display name for better UX */
  entityName?: string;
  /** Whether the one-time toolbar tutorial may be shown */
  isTutorialEnabled?: boolean;
}

export default function EditModeToolbar({
  isDirty,
  actionCount,
  draftInfo = null,
  draftsSummary = [],
  isPublishing,
  onDiscard,
  onPublish,
  advancedSubmit,
  pendingAwarenessUnavailable = false,
  pendingDraftSummary = null,
  pendingOverlap = null,
  onExitEditMode,
  entityName,
  isTutorialEnabled = false,
}: EditModeToolbarProps) {
  const shouldReduceMotion = useReducedMotion();
  const dragControls = useDragControls();
  const [showMessageInput, setShowMessageInput] = useState(false);
  const [publishMessage, setPublishMessage] = useState('');
  const [submitMode, setSubmitMode] = useState<GameDataSubmitMode>('default');
  const [isConfirmingDiscard, setIsConfirmingDiscard] = useState(false);
  const [isDraftsOpen, setIsDraftsOpen] = useState(false);
  const [agreedToLicense, setAgreedToLicense] = useState(false);
  const [acknowledgedPendingOverlap, setAcknowledgedPendingOverlap] = useState(false);
  const discardResetTimerRef = useRef<number | null>(null);
  const { isPreviewMode, setIsPreviewMode } = useEditMode();
  const retry = draftInfo?.retry;

  useEffect(() => {
    if (advancedSubmit?.modes.includes(submitMode)) return;
    setSubmitMode('default');
  }, [advancedSubmit?.modes, submitMode]);

  useEffect(() => {
    setAcknowledgedPendingOverlap(false);
  }, [pendingOverlap?.pendingAcknowledgementToken]);

  useEffect(() => {
    return () => {
      if (discardResetTimerRef.current !== null) {
        window.clearTimeout(discardResetTimerRef.current);
      }
      if (typeof document !== 'undefined') {
        document.body.classList.remove('select-none');
      }
    };
  }, []);

  const handlePublish = async () => {
    if (showMessageInput) {
      const mode = retry?.submitMode ?? (advancedSubmit?.available ? submitMode : undefined);
      const token = acknowledgedPendingOverlap
        ? pendingOverlap?.pendingAcknowledgementToken
        : undefined;
      const didPublish = await onPublish(
        (retry?.message ?? publishMessage) || undefined,
        mode || token
          ? {
              ...(mode ? { submitMode: mode } : {}),
              ...(token ? { pendingAcknowledgementToken: token } : {}),
            }
          : undefined
      );
      if (!didPublish) return;
      setPublishMessage('');
      setShowMessageInput(false);
      setSubmitMode('default');
      setAgreedToLicense(false);
      setAcknowledgedPendingOverlap(false);
      onExitEditMode();
    } else {
      setShowMessageInput(true);
    }
  };

  const handleDiscard = () => {
    if (isDirty) {
      if (isConfirmingDiscard) {
        if (!onDiscard()) return;
        setIsConfirmingDiscard(false);
        onExitEditMode();
      } else {
        setIsConfirmingDiscard(true);
        if (discardResetTimerRef.current !== null) {
          window.clearTimeout(discardResetTimerRef.current);
        }
        discardResetTimerRef.current = window.setTimeout(() => {
          setIsConfirmingDiscard(false);
          discardResetTimerRef.current = null;
        }, 3000);
      }
    } else {
      onExitEditMode();
    }
  };

  useEffect(() => {
    if (!isDraftsOpen) return;
    const onDocClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('[data-drafts-dropdown-root]')) return;
      setIsDraftsOpen(false);
    };
    document.addEventListener('click', onDocClick);
    return () => document.removeEventListener('click', onDocClick);
  }, [isDraftsOpen]);

  const totalDraftCount = useMemo(
    () => draftsSummary.reduce((total, item) => total + item.count, 0),
    [draftsSummary]
  );

  const draftLabel = draftInfo ? `草稿：${draftInfo.actionCount} 条修改` : null;
  const draftsButtonLabel = totalDraftCount > 0 ? `草稿(${totalDraftCount})` : '草稿';
  const advancedSubmitDescription = advancedSubmit
    ? getGameDataSubmitModeDescription(submitMode, advancedSubmit.defaultOutcome)
    : null;
  const confirmLabel = retry ? '确认重试' : '确认发布';

  const toolbarContent = (
    <m.div
      className='fixed inset-x-0 bottom-4 z-9999 mx-auto w-[calc(100%-2rem)] max-w-lg'
      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 20 }}
      transition={{ duration: 0.2 }}
      drag
      dragListener={false}
      dragControls={dragControls}
      dragMomentum={false}
      onDragStart={() => document.body.classList.add('select-none')}
      onDragEnd={() => document.body.classList.remove('select-none')}
    >
      <div className='bg-surface-raised/95 text-foreground ring-border relative rounded-xl py-3 pr-4 pl-10 shadow-lg ring-1 backdrop-blur-sm'>
        {/* Drag handle */}
        <div
          data-tutorial-id='edit-mode-toolbar-drag'
          className='hover:bg-control/50 absolute top-0 bottom-0 left-0 flex w-8 cursor-grab items-center justify-center rounded-l-xl transition-colors active:cursor-grabbing'
          onPointerDown={(e) => dragControls.start(e)}
          style={{ touchAction: 'none' }}
          title='拖动位置'
        >
          <GripVerticalIcon className='h-4 w-4 text-gray-400 dark:text-gray-500' />
        </div>

        {/* Header with edit status */}
        <div className='mb-3 flex items-center justify-between text-sm'>
          <div className='flex items-center gap-2'>
            <span className='inline-flex h-2 w-2 animate-pulse rounded-full bg-amber-500' />
            <span className='font-medium text-gray-900 dark:text-white'>
              编辑模式
              {entityName && (
                <span className='ml-1 text-gray-500 dark:text-gray-400'>· {entityName}</span>
              )}
            </span>
          </div>
          <span className='text-gray-500 dark:text-gray-400'>
            {draftLabel || (actionCount > 0 ? `${actionCount} 条修改` : '暂无修改')}
          </span>
        </div>

        {/* Publish message input */}
        <AnimatePresence>
          {showMessageInput && (
            <m.div
              className='mb-3'
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
              transition={{ duration: 0.15 }}
            >
              <div className='relative'>
                <FormTextarea
                  size='sm'
                  className='resize-none p-2.5'
                  rows={2}
                  placeholder={retry ? '未填写修改说明' : '描述您的修改内容（可选）'}
                  value={retry?.message ?? publishMessage}
                  readOnly={!!retry}
                  onChange={(e) => setPublishMessage(e.target.value)}
                  disabled={isPublishing}
                />
                <button
                  type='button'
                  onClick={() => {
                    setShowMessageInput(false);
                    setPublishMessage('');
                    setSubmitMode('default');
                    setAgreedToLicense(false);
                    setAcknowledgedPendingOverlap(false);
                  }}
                  className='hover:bg-control-hover absolute top-1 right-1 rounded p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
                  aria-label='取消'
                >
                  <CloseIcon className='h-4 w-4' />
                </button>
              </div>
              {pendingAwarenessUnavailable && !pendingOverlap ? (
                <div className='mt-2 rounded-md border border-amber-300 bg-amber-50 px-2.5 py-2 text-xs text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200'>
                  暂时无法检查待审核改动，仍可继续提交。
                </div>
              ) : pendingOverlap ? (
                <div className='mt-2 rounded-md border border-amber-400 bg-amber-50 px-2.5 py-2 text-xs text-amber-900 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-100'>
                  <p className='font-medium'>提交内容与待审核改动存在重叠</p>
                  <p className='mt-1'>
                    涉及 {pendingOverlap.affectedPathCount} 个字段；自己的待审核改动{' '}
                    {pendingOverlap.ownCount} 条，其他编辑者的待审核改动 {pendingOverlap.otherCount}{' '}
                    条。
                  </p>
                  {pendingOverlap.publicCount > 0 ? (
                    <p className='mt-1'>
                      其中 {pendingOverlap.publicCount} 条已公开但仍在等待复核。
                    </p>
                  ) : null}
                  {pendingOverlap.truncated ? (
                    <p className='mt-1'>待审核改动较多，当前摘要可能不完整。</p>
                  ) : null}
                  <label className='mt-2 flex cursor-pointer items-start gap-2'>
                    <input
                      type='checkbox'
                      checked={acknowledgedPendingOverlap}
                      onChange={(event) =>
                        setAcknowledgedPendingOverlap(event.currentTarget.checked)
                      }
                      disabled={isPublishing}
                      className='mt-0.5 shrink-0 rounded border-amber-400 text-amber-600 focus:ring-amber-500'
                    />
                    <span>我了解继续提交可能导致覆盖或审核冲突</span>
                  </label>
                </div>
              ) : pendingDraftSummary ? (
                <div className='mt-2 rounded-md border border-amber-300 bg-amber-50 px-2.5 py-2 text-xs text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200'>
                  当前草稿可能影响 {pendingDraftSummary.affectedPathCount}{' '}
                  个有待审核改动的字段，提交时将再次检查。
                </div>
              ) : null}
              <div className='mt-2 flex items-start gap-2'>
                <input
                  type='checkbox'
                  id='toolbar-license-agreement'
                  checked={agreedToLicense}
                  onChange={(e) => setAgreedToLicense(e.target.checked)}
                  className='bg-control focus:ring-focus mt-0.5 shrink-0 rounded border-gray-300 text-blue-600 disabled:opacity-50 dark:border-gray-600'
                  disabled={isPublishing}
                />
                <label
                  htmlFor='toolbar-license-agreement'
                  className='text-muted-foreground cursor-pointer text-xs select-none'
                >
                  提交即表示您同意将修改内容根据{' '}
                  <a
                    href='https://creativecommons.org/licenses/by/4.0/deed.zh-hans'
                    className='text-blue-600 hover:underline dark:text-blue-400'
                    target='_blank'
                    rel='noopener noreferrer'
                    title='Creative Commons Attribution 4.0 International'
                  >
                    CC BY 4.0 许可协议
                  </a>{' '}
                  进行授权发布。
                </label>
              </div>
              {retry && !isPublishing && (
                <p className='text-muted-foreground mt-2 text-xs'>
                  将使用原提交方式「
                  {retry.submitMode === 'default'
                    ? '默认方式'
                    : getGameDataSubmitModeLabel(
                        retry.submitMode,
                        advancedSubmit?.defaultOutcome ?? 'pending'
                      )}
                  」重试。
                </p>
              )}
              {!retry && advancedSubmit?.available && advancedSubmitDescription && (
                <div className='mt-2 rounded-lg bg-blue-50 px-3 py-2 text-xs text-blue-900 dark:bg-blue-900/30 dark:text-blue-100'>
                  <div>{advancedSubmitDescription}</div>
                  <div className='mt-2 flex flex-wrap gap-2'>
                    {advancedSubmit.modes.map((mode) => {
                      const isActive = mode === submitMode;
                      return (
                        <button
                          key={mode}
                          type='button'
                          onClick={() => setSubmitMode(mode)}
                          disabled={isPublishing || isActive}
                          className={cn(
                            'rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors',
                            isActive
                              ? 'border-blue-700 bg-blue-700 text-white dark:border-blue-400 dark:bg-blue-400 dark:text-slate-950'
                              : 'bg-surface/80 border-blue-200 text-blue-900 hover:bg-blue-100 dark:border-blue-500/40 dark:text-blue-100 dark:hover:bg-blue-950/40',
                            'disabled:cursor-not-allowed disabled:opacity-60'
                          )}
                        >
                          {getGameDataSubmitModeLabel(mode, advancedSubmit.defaultOutcome)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </m.div>
          )}
        </AnimatePresence>

        {/* Action buttons */}
        <div className='flex items-center gap-2'>
          {/* Discard */}
          <Button
            variant={isConfirmingDiscard ? 'danger' : 'secondary'}
            size='sm'
            onClick={handleDiscard}
            disabled={isPublishing}
            className='rounded-lg font-medium'
            leadingIcon={
              isDirty ? (
                <TrashIcon size={16} strokeWidth={2} />
              ) : (
                <CloseIcon className='h-4 w-4' strokeWidth={2} />
              )
            }
            title={isDirty ? '放弃修改' : '退出编辑'}
          >
            <span className='hidden sm:inline'>
              {isDirty ? (isConfirmingDiscard ? '确认放弃？' : '放弃') : '退出'}
            </span>
          </Button>

          {/* Drafts dropdown */}
          <div className='relative' data-drafts-dropdown-root>
            <button
              data-tutorial-id='edit-mode-toolbar-drafts'
              type='button'
              onClick={() => setIsDraftsOpen((prev) => !prev)}
              disabled={draftsSummary.length === 0}
              className={cn(
                'flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                draftsSummary.length > 0
                  ? 'bg-amber-50 text-amber-700 hover:bg-amber-100 dark:bg-amber-900/30 dark:text-amber-300 dark:hover:bg-amber-900/40'
                  : 'bg-control cursor-not-allowed text-gray-400 dark:text-gray-500'
              )}
              aria-expanded={isDraftsOpen}
              aria-haspopup='menu'
              aria-label='查看草稿'
              title={draftsSummary.length > 0 ? '查看全部草稿' : '暂无草稿'}
            >
              <FolderIcon size={16} strokeWidth={2} />
              <span className='hidden sm:inline'>{draftsButtonLabel}</span>
            </button>
            <AnimatePresence initial={false}>
              {isDraftsOpen && draftsSummary.length > 0 && (
                <m.div
                  key='drafts-dropdown'
                  className='bg-surface-raised text-foreground absolute bottom-full left-0 z-50 mb-2 w-56 overflow-hidden rounded-lg border border-amber-100 shadow-lg dark:border-amber-900/50'
                  initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.98 }}
                  transition={{ duration: 0.14, ease: 'easeOut' }}
                  style={{ transformOrigin: 'bottom left' }}
                  role='menu'
                >
                  <div className='border-b border-amber-100 px-3 py-2 text-xs font-semibold text-amber-700 dark:border-amber-900/50 dark:text-amber-300'>
                    当前草稿
                  </div>
                  <ul className='py-1'>
                    {draftsSummary.map((item) => (
                      <li
                        key={`${item.entityType}:${item.factionId ?? 'default'}:${item.entityId}`}
                        className='px-3 py-2 text-sm text-gray-700 dark:text-gray-200'
                      >
                        <div className='flex items-center justify-between'>
                          <span>
                            {item.entityLabel} · {item.itemLabel}
                            {item.factionId && ` (${FACTION_NAMES[item.factionId]})`}
                          </span>
                          <span className='text-amber-600 dark:text-amber-300'>
                            {item.count} 条
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </m.div>
              )}
            </AnimatePresence>
          </div>

          {/* Spacer */}
          <div className='flex-1' />

          {/* Preview */}
          <Button
            data-tutorial-id='edit-mode-toolbar-preview'
            variant={isPreviewMode ? 'primary' : 'secondary'}
            size='sm'
            onClick={() => setIsPreviewMode(!isPreviewMode)}
            className='rounded-lg px-2 font-medium sm:px-4'
            leadingIcon={<EyeIcon className='hidden sm:inline' size={16} strokeWidth={2} />}
          >
            <span>{isPreviewMode ? '退出预览' : '预览'}</span>
          </Button>

          {/* Publish */}
          <Button
            data-tutorial-id='edit-mode-toolbar-publish'
            size='sm'
            onClick={handlePublish}
            disabled={
              !isDirty ||
              isPublishing ||
              (showMessageInput && !agreedToLicense) ||
              (showMessageInput && !!pendingOverlap && !acknowledgedPendingOverlap)
            }
            loading={isPublishing}
            className='rounded-lg px-2 font-medium sm:px-4'
            leadingIcon={<CheckBadgeIcon className='hidden sm:inline' size={16} strokeWidth={2} />}
          >
            <span>{isPublishing ? '发布中...' : showMessageInput ? confirmLabel : '发布'}</span>
          </Button>
        </div>
      </div>
    </m.div>
  );

  if (typeof document !== 'undefined') {
    return (
      <>
        {createPortal(toolbarContent, document.body)}
        <OnboardingTutorial tutorial='edit-mode-toolbar' isEnabled={isTutorialEnabled} />
      </>
    );
  }

  return null;
}

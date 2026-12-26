'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import useSWR from 'swr';

import type { ArticleMutationResult } from '@/lib/articles/mutationResult';
import { usePermissions } from '@/lib/auth/PermissionProvider';
import { formatArticleDate } from '@/lib/dateUtils';
import { cn } from '@/lib/design';
import { fetchJson } from '@/lib/fetchJson';
import { getSubmissionStatusPresentation } from '@/lib/submissionStatus';
import { useClearArticleClientCache } from '@/hooks/useClearArticleClientCache';
import { ARTICLE_CACHE_REFRESH_WARNING } from '@/constants/articles';
import PendingArticleDiff from '@/features/articles/components/PendingArticleDiff';
import Button from '@/components/ui/Button';
import ButtonLink from '@/components/ui/ButtonLink';
import Card from '@/components/ui/Card';
import { alertDialog, promptDialog } from '@/components/ui/dialogs';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import PageHeader from '@/components/ui/PageHeader';
import PageShell from '@/components/ui/PageShell';
import RichTextDisplay from '@/components/ui/RichTextDisplay';
import ThankContributionDialog from '@/components/contributions/ThankContributionDialog';
import { CheckBadgeIcon, ClockIcon, CloseIcon, EyeIcon } from '@/components/icons/CommonIcons';
import Link from '@/components/Link';

/**
 * Represents a unified article submission.
 */
interface Submission {
  id: string;
  version_id: string;
  article_id: string;
  title: string;
  editor_id?: string;
  editor_nickname?: string;
  author_nickname?: string;
  content: string;
  status: 'pending' | 'rejected' | (string & Record<never, never>);
  created_at: string;
  category_name?: string;
  preview_token?: string;
  commit_message?: string | null;
  proposed_character_id?: string | null;
}

type PublishedVersions = Record<string, { id: string; content: string } | null>;

interface SubmissionsData {
  submissions: Submission[];
  count: number;
  published?: PublishedVersions;
}

// API response for moderators
interface ModerationApiResponse {
  submissions: Array<Omit<Submission, 'title'> & { article_title: string }>;
  count: number;
  published: PublishedVersions;
}

// API response for regular users
interface UserApiResponse {
  pending_versions: Array<
    Omit<Submission, 'id' | 'version_id'> & { title: string; preview_token: string }
  >;
  total_count: number;
}

function SubmissionPreview({
  submission,
  published,
}: {
  submission: Submission;
  published: PublishedVersions | undefined;
}) {
  const baseline = published?.[submission.article_id];
  if (baseline) {
    return (
      <PendingArticleDiff
        key={baseline.id}
        published={baseline.content}
        pending={submission.content}
      />
    );
  }
  return (
    <Card className='bg-background/60 p-4'>
      {published && (
        <p className='text-muted-foreground mb-2 text-xs'>
          {baseline === null ? '暂无已发布版本' : '暂时无法对比，请刷新列表重试'}
        </p>
      )}
      <RichTextDisplay content={submission.content} preview />
    </Card>
  );
}

export default function PendingClient() {
  const router = useRouter();
  const clearArticleClientCache = useClearArticleClientCache();
  const permissions = usePermissions();
  const [processingVersions, setProcessingVersions] = useState<Set<string>>(new Set());
  const [filter, setFilter] = useState<'all' | 'pending' | 'rejected'>('all');
  const [thankTarget, setThankTarget] = useState<Submission | null>(null);

  const canModerate = permissions.has('article_version.approve');

  const apiEndpoint = useMemo(() => {
    if (canModerate) return '/api/moderation/pending';
    if (permissions.has('article.update_own') || permissions.has('article.update_any')) {
      return '/api/articles/pending';
    }
    return null;
  }, [canModerate, permissions]);

  const {
    data: rawData,
    error,
    mutate,
  } = useSWR<ModerationApiResponse | UserApiResponse>(apiEndpoint, fetchJson);

  const data: SubmissionsData | undefined = useMemo(() => {
    if (!rawData) return undefined;

    if ('submissions' in rawData) {
      return {
        submissions: rawData.submissions.map((s) => ({
          ...s,
          title: s.article_title,
        })),
        count: rawData.count,
        published: rawData.published,
      };
    }

    if ('pending_versions' in rawData) {
      return {
        submissions: rawData.pending_versions.map((v) => ({
          ...v,
          id: v.preview_token,
          version_id: v.preview_token,
        })),
        count: rawData.total_count,
      };
    }

    return undefined;
  }, [rawData]);

  const loading = !data && !error;

  const handleModerationAction = async (
    versionId: string,
    action: 'approve' | 'reject',
    thankMessage?: string
  ) => {
    if (processingVersions.has(versionId)) return;

    const feedback =
      action === 'reject'
        ? await promptDialog('审核反馈（可选，取消则不执行拒绝）', '', { dangerLabel: '拒绝提交' })
        : null;
    if (action === 'reject' && feedback === null) return;

    setProcessingVersions((prev) => new Set([...Array.from(prev), versionId]));

    try {
      const response = await fetch(`/api/moderation/${versionId}?action=${action}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(feedback?.trim() ? { feedback: feedback.trim() } : {}),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `${action} 操作失败`);
      }

      const result = (await response.json().catch(() => null)) as ArticleMutationResult | null;
      const status = result?.status ?? (action === 'approve' ? 'approved' : 'rejected');
      const warnings: string[] = [];
      if (result?.warning === 'cache_refresh_failed') warnings.push(ARTICLE_CACHE_REFRESH_WARNING);
      let thanksSent = false;
      if (status === 'approved' && thankMessage) {
        try {
          const thanksResponse = await fetch(
            `/api/contributions/article/${encodeURIComponent(versionId)}/thank`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ message: thankMessage }),
            }
          );
          if (!thanksResponse.ok) {
            const payload = (await thanksResponse.json().catch(() => null)) as {
              error?: string;
            } | null;
            throw new Error(payload?.error ?? '未知错误');
          }
          thanksSent = true;
        } catch (error) {
          console.error('Thank-you failed after article approval:', error);
          warnings.push(`感谢发送失败: ${error instanceof Error ? error.message : '未知错误'}`);
        }
      }

      const refreshWarning = await clearArticleClientCache(result?.article_id);
      if (refreshWarning) warnings.push(refreshWarning);
      try {
        await mutate();
      } catch (error) {
        console.error('Queue refresh failed after article moderation:', error);
        warnings.push('审核列表刷新失败，请刷新页面查看最新状态，无需重复审核。');
      }
      try {
        router.refresh();
      } catch (error) {
        console.error('Article data refresh failed after moderation:', error);
        warnings.push('文章数据刷新失败，请刷新页面查看最新状态，无需重复审核。');
      }
      const message =
        status === 'approved'
          ? thanksSent
            ? '已批准此提交并向编辑者发送感谢'
            : '已成功批准此提交'
          : status === 'rejected'
            ? '已成功拒绝此提交'
            : '审核操作已完成，请刷新页面查看最新状态。';
      if (warnings.length) await alertDialog([message, ...warnings].join('\n'));
      else toast.success(message);
    } catch (err) {
      console.error(`Error ${action}ing submission:`, err);
      toast.error(
        `${action === 'approve' ? '批准' : '拒绝'}操作失败: ${err instanceof Error ? err.message : '未知错误'}`
      );
    } finally {
      setProcessingVersions((prev) => {
        const newSet = new Set(prev);
        newSet.delete(versionId);
        return newSet;
      });
    }
  };

  const getStatusBadge = (status: string) => {
    const presentation = getSubmissionStatusPresentation(status, 'article');
    return (
      <span
        className={cn(
          'inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
          presentation.badgeClassName
        )}
      >
        {presentation.label}
      </span>
    );
  };

  const filteredSubmissions =
    data?.submissions.filter((submission) => {
      if (filter === 'all') return true;
      return submission.status === filter;
    }) || [];

  if (loading) {
    return (
      <PageShell width='standard' className='py-8'>
        <div className='flex min-h-100 items-center justify-center'>
          <LoadingSpinner size='lg' />
        </div>
      </PageShell>
    );
  }

  if (error) {
    return (
      <PageShell width='standard' className='py-8'>
        <div className='py-12 text-center'>
          <div className='mb-4 text-6xl'>🚫</div>
          <h1 className='mb-2 text-2xl font-bold text-gray-800 dark:text-gray-200'>
            {error.status === 403 || error.status === 401
              ? '您没有权限访问此页面'
              : '加载待审核内容失败'}
          </h1>
          <p className='text-muted-foreground mb-6'>
            {(permissions.has('article.update_own') || permissions.has('article.update_any')) &&
            !permissions.has('article_version.approve')
              ? '您可以查看自己的待审核提交，但不能进行审核操作'
              : '请检查您的登录状态或联系管理员获取相应权限'}
          </p>
          <ButtonLink href='/articles'>返回文章列表</ButtonLink>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell width='standard' className='space-y-8 dark:text-slate-200'>
      <PageHeader
        title={canModerate ? '内容审核' : '待审核内容'}
        description={canModerate ? '管理待审核的文章提交' : '查看您的待审核提交'}
        className='mb-8'
      />

      <div className='mb-6'>
        <div className='p-6'>
          <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
            <div className='flex items-center gap-4'>
              <div className='text-muted-foreground text-sm'>
                共 {data?.count || 0} 个待处理项目
              </div>
              {filteredSubmissions.length !== data?.count && (
                <div className='text-muted-foreground text-sm'>
                  (显示 {filteredSubmissions.length} 个)
                </div>
              )}
            </div>

            <div className='flex items-center gap-2'>
              <Button
                onClick={() => setFilter('all')}
                variant={filter === 'all' ? 'primary' : 'secondary'}
                size='sm'
              >
                全部
              </Button>
              <Button
                onClick={() => setFilter('pending')}
                variant={filter === 'pending' ? 'primary' : 'secondary'}
                size='sm'
              >
                待审核
              </Button>
              <Button
                onClick={() => setFilter('rejected')}
                variant={filter === 'rejected' ? 'primary' : 'secondary'}
                size='sm'
              >
                已拒绝
              </Button>

              <Button onClick={() => mutate()} variant='secondary' size='sm' className='ml-2'>
                刷新
              </Button>
            </div>
          </div>
        </div>
      </div>

      {filteredSubmissions.length === 0 ? (
        <div className='py-12 text-center'>
          <div className='mb-4 text-6xl'>📝</div>
          <h3 className='mb-2 text-xl font-semibold text-gray-800 dark:text-gray-200'>
            {filter === 'all'
              ? '暂无待处理项目'
              : filter === 'pending'
                ? '暂无待审核项目'
                : '暂无已拒绝项目'}
          </h3>
          <p className='text-muted-foreground mb-4'>
            {filter === 'all' ? '所有提交都已处理完成' : '尝试切换其他筛选条件查看更多内容'}
          </p>
          <div className='flex flex-wrap justify-center gap-3'>
            <ButtonLink href='/articles'>返回文章列表</ButtonLink>
            <Button onClick={() => mutate()} variant='secondary'>
              刷新
            </Button>
          </div>
        </div>
      ) : (
        <div className='space-y-4'>
          {filteredSubmissions.map((submission) => (
            <Card key={submission.version_id} bordered className='p-6'>
              <div className='flex flex-col gap-6 lg:flex-row lg:items-start'>
                <div className='min-w-0 flex-1'>
                  <div className='mb-4 flex items-start justify-between'>
                    <div>
                      <h3 className='mb-2 text-lg font-semibold text-gray-900 dark:text-gray-100'>
                        {submission.title}
                      </h3>
                      <div className='text-muted-foreground flex flex-wrap items-center gap-4 text-sm'>
                        <span>作者: {submission.author_nickname || '未知'}</span>
                        <span>编辑者: {submission.editor_nickname || '未知'}</span>
                        <span>分类: {submission.category_name || '未分类'}</span>
                        {submission.proposed_character_id && (
                          <span>关联角色: {submission.proposed_character_id}</span>
                        )}
                      </div>
                    </div>
                    {getStatusBadge(submission.status)}
                  </div>

                  <div className='mb-4 space-y-2'>
                    <div className='text-muted-foreground text-sm'>
                      提交时间: {formatArticleDate(submission.created_at)}
                    </div>

                    {submission.commit_message && (
                      <div className='rounded-md bg-blue-50 px-3 py-2 text-sm text-blue-900 dark:bg-blue-900/20 dark:text-blue-300'>
                        <span className='font-medium'>提交说明: </span>
                        {submission.commit_message}
                      </div>
                    )}
                  </div>

                  <SubmissionPreview
                    submission={submission}
                    published={
                      canModerate && submission.status === 'pending' ? data?.published : undefined
                    }
                  />
                </div>

                <div className='flex flex-col gap-3 lg:w-48'>
                  <ButtonLink
                    href={`/articles/preview?token=${
                      submission.preview_token || submission.version_id
                    }`}
                    variant='secondary'
                    size='sm'
                    leadingIcon={<EyeIcon className='size-4' strokeWidth={1.5} />}
                  >
                    预览内容
                  </ButtonLink>

                  {canModerate && submission.status === 'pending' && (
                    <>
                      <Button
                        onClick={() => handleModerationAction(submission.version_id, 'approve')}
                        disabled={processingVersions.has(submission.version_id)}
                        variant='success'
                        size='sm'
                      >
                        {processingVersions.has(submission.version_id) ? (
                          <LoadingSpinner size='sm' />
                        ) : (
                          <CheckBadgeIcon className='size-4' strokeWidth={1.5} />
                        )}
                        批准
                      </Button>

                      {submission.editor_id && (
                        <Button
                          onClick={() => setThankTarget(submission)}
                          disabled={processingVersions.has(submission.version_id)}
                          variant='secondary'
                          size='sm'
                        >
                          批准并感谢
                        </Button>
                      )}

                      <Button
                        onClick={() => handleModerationAction(submission.version_id, 'reject')}
                        disabled={processingVersions.has(submission.version_id)}
                        variant='danger'
                        size='sm'
                      >
                        {processingVersions.has(submission.version_id) ? (
                          <LoadingSpinner size='sm' />
                        ) : (
                          <CloseIcon className='size-4' strokeWidth={1.5} />
                        )}
                        拒绝
                      </Button>
                    </>
                  )}

                  {!canModerate && (
                    <ButtonLink
                      href={`/articles/${submission.article_id}/edit`}
                      variant='secondary'
                      size='sm'
                    >
                      继续编辑
                    </ButtonLink>
                  )}

                  <ButtonLink
                    href={`/articles/${submission.article_id}/history`}
                    variant='secondary'
                    size='sm'
                    leadingIcon={<ClockIcon className='size-4' strokeWidth={1.5} />}
                  >
                    查看历史
                  </ButtonLink>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <div className='mt-8 text-center'>
        <div className='flex flex-wrap justify-center gap-3'>
          <Link
            href='/articles'
            className='text-muted-foreground px-4 py-2 transition-colors hover:text-gray-800 dark:hover:text-gray-200'
          >
            返回文章列表
          </Link>

          {canModerate && (
            <Link
              href='/admin/users'
              className='text-muted-foreground px-4 py-2 transition-colors hover:text-gray-800 dark:hover:text-gray-200'
            >
              用户管理
            </Link>
          )}
        </div>
      </div>

      <ThankContributionDialog
        open={thankTarget !== null}
        contributionTitle={thankTarget ? `文章《${thankTarget.title}》` : '这次文章贡献'}
        submitting={thankTarget ? processingVersions.has(thankTarget.version_id) : false}
        actionLabel='批准并发送感谢'
        onClose={() => setThankTarget(null)}
        onSubmit={(message) => {
          const target = thankTarget;
          if (!target) return;
          setThankTarget(null);
          void handleModerationAction(target.version_id, 'approve', message);
        }}
      />
    </PageShell>
  );
}

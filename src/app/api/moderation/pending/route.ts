import { NextRequest, NextResponse } from 'next/server';

import { requirePermission } from '@/lib/auth/requirePermission';

export async function GET(request: NextRequest) {
  void request;
  try {
    const guard = await requirePermission([
      'article_version.approve',
      'article_version.reject',
      'article_version.revoke',
    ]);
    if ('error' in guard) return guard.error;
    const { supabase } = guard;

    const { data: pendingVersions, error: fetchError } = await supabase.rpc(
      'get_pending_versions_for_moderation'
    );

    if (fetchError) {
      console.error('Error fetching pending versions:', fetchError);
      return NextResponse.json({ error: 'Failed to fetch pending submissions' }, { status: 500 });
    }

    const submissions = pendingVersions ?? [];
    const articleIds = [
      ...new Set(submissions.filter((s) => s.status === 'pending').map((s) => s.article_id)),
    ];
    // Share one baseline across drafts of the same article. A missing entry means the
    // lookup failed, while an explicit null means there is no published version.
    const published: Record<string, { id: string; content: string } | null> = {};
    for (let offset = 0; offset < articleIds.length; offset += 100) {
      const { data, error } = await supabase
        .from('articles')
        .select(
          'id, current_version_id, current_version:article_versions_public_view!articles_current_version_id_fkey(id, content)'
        )
        .in('id', articleIds.slice(offset, offset + 100));
      if (error) {
        console.error('Failed to load published articles for comparison:', error);
        continue;
      }
      for (const article of data) {
        const version = article.current_version;
        if (!article.current_version_id) published[article.id] = null;
        else if (version?.id && version.content != null) {
          published[article.id] = { id: version.id, content: version.content };
        }
      }
    }

    return NextResponse.json({ submissions, count: submissions.length, published });
  } catch (err) {
    console.error('API error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

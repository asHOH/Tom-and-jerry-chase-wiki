import { NextResponse } from 'next/server';

import {
  canAccessAll,
  canAccessAny,
  hasPermission,
  type PermissionGrant,
  type PermissionKey,
  type ResourceContext,
} from '@/lib/auth/permissions';
import { requireNotBlocked } from '@/lib/blocks/server';
import type { BlockAction } from '@/lib/blocks/types';
import { createClient } from '@/lib/supabase/server';

type RequirePermissionSuccess = {
  supabase: Awaited<ReturnType<typeof createClient>>;
  userId: string;
  grants: PermissionGrant[];
};

type RequirePermissionResult =
  | RequirePermissionSuccess
  | { error: NextResponse; supabase?: never; userId?: never; grants?: never };

type RequirePermissionOrAnonymousResult =
  | RequirePermissionResult
  | { supabase: RequirePermissionSuccess['supabase']; userId: null; grants: [] };

export type PermissionCheckOptions = {
  request?: Request | undefined;
  blockAction?: BlockAction;
};

export async function loadPermissionGrants(
  supabase: Awaited<ReturnType<typeof createClient>>
): Promise<PermissionGrant[]> {
  const { data, error } = await supabase.rpc('get_my_permission_grants');
  if (error || !data) return [];
  return data.map((row) => ({
    permission: row.permission_key as PermissionKey,
    scope: row.scope,
    resourceType: row.resource_type,
    resourceId: row.resource_id,
  }));
}

type PermissionContexts = ResourceContext | readonly ResourceContext[];

async function getCaller() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return { supabase, userId: data?.claims.sub };
}

function contextList(contexts?: PermissionContexts): readonly ResourceContext[] {
  if (!contexts) return [];
  return 'resourceType' in contexts ? [contexts] : contexts;
}

function checkBlock(
  userId: string | null,
  contexts: readonly ResourceContext[],
  options?: PermissionCheckOptions
) {
  if (!options?.blockAction) return null;
  return requireNotBlocked({
    request: options.request,
    userId,
    action: options.blockAction,
    contexts,
  });
}

async function checkAuthenticatedPermission(
  supabase: RequirePermissionSuccess['supabase'],
  userId: string,
  permission: PermissionKey | readonly PermissionKey[],
  contexts: readonly ResourceContext[],
  mode: 'any' | 'all',
  options?: PermissionCheckOptions
): Promise<RequirePermissionResult> {
  const grants = await loadPermissionGrants(supabase);
  if (
    contexts.some(
      (context) =>
        !context.resourceType.trim() ||
        (context.resourceId !== undefined && !context.resourceId.trim())
    )
  ) {
    return { error: NextResponse.json({ error: 'Forbidden' }, { status: 403 }) };
  }
  const permissionKeys = typeof permission === 'string' ? [permission] : permission;
  const canAccessResources = mode === 'all' ? canAccessAll : canAccessAny;
  const allowed = permissionKeys.some((key) =>
    contexts.length === 0 ? hasPermission(grants, key) : canAccessResources(grants, key, contexts)
  );
  if (!allowed) {
    return { error: NextResponse.json({ error: 'Forbidden' }, { status: 403 }) };
  }
  const error = await checkBlock(userId, contexts, options);
  if (error) return { error };
  return { supabase, userId, grants };
}

export async function requirePermission(
  permission: PermissionKey | readonly PermissionKey[],
  contexts?: PermissionContexts,
  mode: 'any' | 'all' = 'all',
  options?: PermissionCheckOptions
): Promise<RequirePermissionResult> {
  const { supabase, userId } = await getCaller();
  if (!userId) {
    return { error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) };
  }
  return checkAuthenticatedPermission(
    supabase,
    userId,
    permission,
    contextList(contexts),
    mode,
    options
  );
}

/** Game-data submissions allow anonymous contributors, subject to the same block checks. */
export async function requirePermissionOrAnonymous(
  permission: PermissionKey | readonly PermissionKey[],
  contexts?: PermissionContexts,
  mode: 'any' | 'all' = 'all',
  options?: PermissionCheckOptions
): Promise<RequirePermissionOrAnonymousResult> {
  const { supabase, userId } = await getCaller();
  const list = contextList(contexts);
  if (userId) {
    return checkAuthenticatedPermission(supabase, userId, permission, list, mode, options);
  }
  const error = await checkBlock(null, list, options);
  if (error) return { error };
  return { supabase, userId: null, grants: [] };
}

import 'server-only';

import { cache } from 'react';

import { loadPermissionGrants } from './auth/requirePermission';
import { hasSupabasePublicConfig } from './supabase/config';
import { createClient } from './supabase/server';

type CurrentUserContext = {
  userId: string | null;
  grants: Awaited<ReturnType<typeof loadPermissionGrants>>;
};

const EMPTY_CURRENT_USER_CONTEXT: CurrentUserContext = { userId: null, grants: [] };

const readCurrentUserContext = cache(async (): Promise<CurrentUserContext> => {
  if (!hasSupabasePublicConfig()) {
    return EMPTY_CURRENT_USER_CONTEXT;
  }

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims.sub;

  if (!userId) {
    return EMPTY_CURRENT_USER_CONTEXT;
  }

  return { userId, grants: await loadPermissionGrants(supabase) };
});

export async function getCurrentUserContext(): Promise<CurrentUserContext> {
  return readCurrentUserContext();
}

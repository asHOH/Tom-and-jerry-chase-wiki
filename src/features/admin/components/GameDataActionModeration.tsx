'use client';

import { useEffect } from 'react';

import type { usePermissions } from '@/lib/auth/PermissionProvider';
import Notice from '@/components/ui/Notice';

import { useGameDataModerationList } from '../hooks/useGameDataModerationList';
import GameDataActionModerationPanel from './GameDataActionModerationPanel';

type GameDataActionModerationProps = {
  permissions: Pick<ReturnType<typeof usePermissions>, 'grants' | 'has'>;
  enabled: boolean;
  active: boolean;
  onPendingCountChange: (count: number | null) => void;
};

export default function GameDataActionModeration({
  permissions,
  enabled,
  active,
  onPendingCountChange,
}: GameDataActionModerationProps) {
  const { panelProps, error, loadedPendingCount } = useGameDataModerationList(
    enabled && active,
    JSON.stringify([permissions.grants, enabled])
  );

  useEffect(() => {
    onPendingCountChange(loadedPendingCount);
  }, [loadedPendingCount, onPendingCountChange]);

  // Keep list state mounted across tab switches; only the visible panel is conditional.
  if (!enabled || !active) return null;

  return (
    <>
      {error && (
        <Notice variant='error' className='mb-4'>
          改动列表加载失败，请重试。
        </Notice>
      )}
      <GameDataActionModerationPanel
        hasPageError={Boolean(error)}
        canApproveActions={permissions.has('game_data_action.approve')}
        canRejectActions={permissions.has('game_data_action.reject')}
        canRevokeActions={permissions.has('game_data_action.revoke')}
        {...panelProps}
      />
    </>
  );
}

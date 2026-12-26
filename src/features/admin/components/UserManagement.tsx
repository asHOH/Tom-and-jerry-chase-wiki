'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useSWRConfig } from 'swr';

import { cn } from '@/lib/design';
import { USER_API_KEY } from '@/hooks/useUser';
import { BaseDialog } from '@/components/ui/BaseDialog';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { FormInput } from '@/components/ui/FormControls';
import Notice from '@/components/ui/Notice';
import { ChevronDownIcon } from '@/components/icons/CommonIcons';

import type { PermissionGroup } from './PermissionGroupManagement';

type User = {
  id: string;
  nickname: string;
  groupIds: string[];
};

type UserManagementProps = {
  users: User[];
  groups: PermissionGroup[] | undefined;
  canViewGroups: boolean;
  canAssignGroups: boolean;
  canUpdateUsers: boolean;
  mutateUsers: () => void;
};

const UserManagement: React.FC<UserManagementProps> = ({
  users,
  groups,
  canViewGroups,
  canAssignGroups,
  canUpdateUsers,
  mutateUsers,
}) => {
  const { mutate: mutateCache } = useSWRConfig();
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [openGroupUserId, setOpenGroupUserId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const groupLabel = (user: User) => {
    if (user.groupIds.length === 0) return '未分配用户组';
    const names = groups
      ?.filter((group) => user.groupIds.includes(group.id))
      .map((group) => group.name);
    return names?.length === user.groupIds.length
      ? names.join('、')
      : `${user.groupIds.length} 个用户组`;
  };

  const handleOpenModal = (user: User) => {
    setSelectedUser(user);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setSelectedUser(null);
    setModalOpen(false);
  };

  const handleUpdateUser = async (nickname: string, password: string) => {
    if (!selectedUser) return;

    try {
      const response = await fetch('/api/auth/update-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: selectedUser.id, nickname, password }),
      });

      if (!response.ok) {
        throw new Error('Failed to update user');
      }

      setMessage({ type: 'success', text: '用户已更新' });
      mutateUsers(); // Revalidate the users data
      handleCloseModal();
    } catch (err) {
      console.error('Error updating user:', err);
      setMessage({ type: 'error', text: '更新用户失败' });
    }
  };

  const handleGroupUpdate = async (userId: string, groupIds: string[]) => {
    try {
      const response = await fetch(`/api/admin/users/${userId}/groups`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ groupIds }),
      });

      if (!response.ok) {
        throw new Error('Failed to update groups');
      }

      setMessage({ type: 'success', text: '用户组已更新' });
      mutateUsers(); // Revalidate the users data
      await mutateCache(USER_API_KEY);
    } catch (err) {
      console.error('Error updating groups:', err);
      setMessage({ type: 'error', text: '更新用户组失败' });
      // Revert the local change by re-fetching data
      mutateUsers();
    }
  };

  return (
    <>
      {message && (
        <Notice variant={message.type} className='mb-4'>
          {message.text}
          <Button
            variant='unstyled'
            onClick={() => setMessage(null)}
            className='ml-3 text-sm underline'
          >
            关闭
          </Button>
        </Notice>
      )}

      <BaseDialog
        open={modalOpen && selectedUser !== null}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) handleCloseModal();
        }}
        ariaLabelledBy='edit-user-dialog-title'
        closeOnEsc={false}
        closeOnOutsideClick={false}
        panelClassName='p-6 dark:text-slate-100'
      >
        {selectedUser ? (
          <>
            <h2
              id='edit-user-dialog-title'
              className='mb-4 text-xl font-bold text-gray-900 dark:text-gray-100'
            >
              编辑用户
            </h2>
            <label className='mb-2 block'>
              昵称:
              <FormInput
                type='text'
                className='mt-1'
                size='sm'
                defaultValue={selectedUser.nickname}
                id='nickname'
              />
            </label>
            <label className='mb-4 block'>
              密码:
              <FormInput
                type='password'
                className='mt-1'
                size='sm'
                placeholder='留空则不修改密码'
                id='password'
              />
            </label>
            <div className='flex justify-end gap-2'>
              <Button variant='secondary' onClick={handleCloseModal}>
                取消
              </Button>
              <Button
                onClick={() => {
                  const nicknameInput = document.getElementById('nickname') as HTMLInputElement;
                  const passwordInput = document.getElementById('password') as HTMLInputElement;
                  handleUpdateUser(nicknameInput.value, passwordInput.value);
                }}
              >
                保存
              </Button>
            </div>
          </>
        ) : null}
      </BaseDialog>

      <Card className='dark:text-slate-200'>
        <div className='mb-4 flex items-center justify-between'>
          <h2 className='text-xl font-semibold text-gray-900 dark:text-gray-100'>用户管理</h2>
          <div className='text-muted-foreground text-sm'>{users.length} 个用户</div>
        </div>

        <div className='overflow-x-auto'>
          <table className='divide-border min-w-full divide-y'>
            <thead className='bg-surface-sunken'>
              <tr>
                <th className='px-4 py-2 text-left text-sm font-medium text-gray-700 dark:text-slate-200'>
                  昵称
                </th>
                {canViewGroups && (
                  <th className='px-4 py-2 text-left text-sm font-medium text-gray-700 dark:text-slate-200'>
                    用户组
                  </th>
                )}
                <th className='px-4 py-2 text-left text-sm font-medium text-gray-700 dark:text-slate-200'>
                  操作
                </th>
              </tr>
            </thead>
            <tbody className='divide-border bg-surface divide-y'>
              {users.map((user) => (
                <tr key={user.id}>
                  <td className='px-4 py-3 text-sm text-gray-800 dark:text-slate-100'>
                    <Link
                      href={`/users/${encodeURIComponent(user.nickname)}`}
                      target='_blank'
                      rel='noopener noreferrer'
                      className='font-medium text-blue-600 hover:underline dark:text-blue-400'
                    >
                      {user.nickname}
                    </Link>
                  </td>
                  {canViewGroups && (
                    <td className='px-4 py-3 text-sm text-gray-600 dark:text-gray-300'>
                      <div className='w-52'>
                        <Button
                          variant='unstyled'
                          type='button'
                          disabled={!groups}
                          aria-expanded={!!groups && openGroupUserId === user.id}
                          onClick={() =>
                            setOpenGroupUserId((current) => (current === user.id ? null : user.id))
                          }
                          className='bg-surface flex min-h-9 w-full items-center justify-between gap-2 rounded-md border border-gray-300 px-3 py-1.5 text-sm text-gray-700 transition-colors enabled:cursor-pointer enabled:hover:border-blue-400 disabled:border-transparent dark:border-slate-600 dark:text-slate-200 dark:enabled:hover:border-blue-500'
                        >
                          <span className='truncate' title={groupLabel(user)}>
                            {groupLabel(user)}
                          </span>
                          {groups && (
                            <ChevronDownIcon
                              size={16}
                              className={cn(
                                'shrink-0 transition-transform',
                                openGroupUserId === user.id && 'rotate-180'
                              )}
                            />
                          )}
                        </Button>
                        {groups && openGroupUserId === user.id && (
                          <div className='border-border bg-surface-raised text-foreground mt-1 max-h-64 w-full overflow-y-auto rounded-md border p-1 shadow-lg'>
                            {groups.map((group) => {
                              const checked = user.groupIds.includes(group.id);
                              return (
                                <label
                                  key={group.id}
                                  className='hover:bg-control flex cursor-pointer items-center gap-2 rounded px-2 py-2 text-sm'
                                >
                                  <input
                                    type='checkbox'
                                    checked={checked}
                                    disabled={!canAssignGroups}
                                    onChange={() => {
                                      const next = checked
                                        ? user.groupIds.filter((id) => id !== group.id)
                                        : [...user.groupIds, group.id];
                                      void handleGroupUpdate(user.id, next);
                                    }}
                                  />
                                  <span className='truncate'>{group.name}</span>
                                </label>
                              );
                            })}
                            {groups.length === 0 && (
                              <p className='px-2 py-3 text-center text-sm text-gray-500 dark:text-gray-400'>
                                暂无用户组
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    </td>
                  )}
                  <td className='px-4 py-3 text-sm'>
                    {canUpdateUsers && (
                      <Button size='sm' onClick={() => handleOpenModal(user)}>
                        编辑
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td
                    colSpan={canViewGroups ? 3 : 2}
                    className='px-4 py-6 text-center text-gray-500 dark:text-gray-400'
                  >
                    暂无用户
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
};

export default UserManagement;

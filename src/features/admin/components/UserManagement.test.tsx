import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import UserManagement from './UserManagement';

describe('UserManagement', () => {
  it('keeps actual membership counts while group names are unavailable', () => {
    render(
      <UserManagement
        users={[{ id: 'user-1', nickname: 'Alice', groupIds: ['group-1'] }]}
        groups={undefined}
        canViewGroups
        canAssignGroups={false}
        canUpdateUsers
        mutateUsers={jest.fn()}
      />
    );
    expect(screen.getByRole('button', { name: '1 个用户组' })).toBeDisabled();
    expect(screen.queryByText('未分配用户组')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: '编辑' })).toBeEnabled();
  });

  it('does not infer group assignments from permission-filtered or cached rows', () => {
    render(
      <UserManagement
        users={[
          { id: 'user-1', nickname: 'Alice', groupIds: [] },
          { id: 'user-2', nickname: 'Bob', groupIds: ['old-group'] },
        ]}
        groups={undefined}
        canViewGroups={false}
        canAssignGroups={false}
        canUpdateUsers={false}
        mutateUsers={jest.fn()}
      />
    );
    expect(screen.getByText('Alice')).toBeInTheDocument();
    expect(screen.queryByText(/用户组/)).not.toBeInTheDocument();
  });

  it('links user nicknames to their public profiles', () => {
    render(
      <UserManagement
        users={[{ id: 'user-1', nickname: 'Alice', groupIds: [] }]}
        groups={[]}
        canViewGroups
        canAssignGroups={false}
        canUpdateUsers={false}
        mutateUsers={jest.fn()}
      />
    );

    expect(screen.getByRole('link', { name: 'Alice' })).toHaveAttribute('href', '/users/Alice');
  });

  it('keeps the edit dialog open on Escape and backdrop interaction', async () => {
    render(
      <UserManagement
        users={[{ id: 'user-1', nickname: 'Alice', groupIds: [] }]}
        groups={[]}
        canViewGroups
        canAssignGroups={false}
        canUpdateUsers
        mutateUsers={jest.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: '编辑' }));
    expect(screen.getByRole('dialog', { name: '编辑用户' })).toBeInTheDocument();

    fireEvent.keyDown(document, { key: 'Escape' });
    const backdrop = document.body.querySelector<HTMLElement>('.fixed.inset-0[aria-hidden="true"]');
    expect(backdrop).not.toBeNull();
    fireEvent.mouseDown(backdrop!);
    expect(screen.getByRole('dialog', { name: '编辑用户' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '取消' }));
    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: '编辑用户' })).not.toBeInTheDocument();
    });
  });
});

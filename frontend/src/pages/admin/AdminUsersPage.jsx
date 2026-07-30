import { useEffect, useState } from 'react';
import { adminService } from '@/services';
import { PageLoader } from '@/components/ui/States';
import { confirmDialog, toast } from '@/utils/toast';
import { formatDate } from '@/utils/format';

const AdminUsersPage = () => {
  const [users, setUsers] = useState(null);

  const load = () => adminService.getUsers({ limit: 50 }).then(({ data }) => setUsers(data.data.users));

  useEffect(() => {
    load();
  }, []);

  const toggleStatus = async (user) => {
    await adminService.setUserStatus(user._id, !user.isActive);
    toast.success(user.isActive ? 'User deactivated' : 'User activated');
    load();
  };

  const toggleRole = async (user) => {
    const newRole = user.role === 'admin' ? 'user' : 'admin';
    const confirmed = await confirmDialog({
      title: `Make ${user.name} ${newRole === 'admin' ? 'an admin' : 'a regular user'}?`,
    });
    if (!confirmed) return;
    await adminService.setUserRole(user._id, newRole);
    toast.success('Role updated');
    load();
  };

  const removeUser = async (user) => {
    const confirmed = await confirmDialog({
      title: `Delete ${user.name}'s account?`,
      confirmText: 'Delete',
      danger: true,
    });
    if (!confirmed) return;
    await adminService.deleteUser(user._id);
    toast.success('User deleted');
    load();
  };

  if (!users) return <PageLoader />;

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold">Users</h1>

      <div className="glass-card mt-6 overflow-x-auto p-0">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-ink/5 text-left text-xs text-ink-soft dark:border-white/10">
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Role</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Joined</th>
              <th className="px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id} className="border-b border-ink/5 last:border-0 dark:border-white/10">
                <td className="px-4 py-3">
                  <p className="font-medium">{u.name}</p>
                  <p className="text-xs text-ink-soft">{u.email}</p>
                </td>
                <td className="px-4 py-3 capitalize">{u.role}</td>
                <td className="px-4 py-3">
                  <span className={`badge ${u.isActive ? 'bg-found-light text-found' : 'bg-lost-light text-lost'}`}>
                    {u.isActive ? 'Active' : 'Deactivated'}
                  </span>
                </td>
                <td className="px-4 py-3 text-ink-soft">{formatDate(u.createdAt)}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button onClick={() => toggleRole(u)} className="text-xs font-medium text-primary hover:underline">
                      {u.role === 'admin' ? 'Revoke admin' : 'Make admin'}
                    </button>
                    <button onClick={() => toggleStatus(u)} className="text-xs font-medium text-warn hover:underline">
                      {u.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                    <button onClick={() => removeUser(u)} className="text-xs font-medium text-lost hover:underline">
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminUsersPage;

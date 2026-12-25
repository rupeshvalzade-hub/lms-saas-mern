import { useEffect, useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';

const ROLES = ['student', 'instructor', 'admin'];

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState('');

  const loadUsers = async () => {
    setError('');
    try {
      const res = await api.get('/users');
      setUsers(res.data?.data || []);
    } catch (err) {
      const status = err.response?.status;
      setError(
        err.response?.data?.error?.message ||
          err.response?.data?.message ||
          `Failed to load users${status ? ` (${status})` : ''}`
      );
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const updateRole = async (userId, role) => {
    setStatusMsg('');
    setError('');
    try {
      await api.patch(`/users/${userId}/role`, { role });
      setStatusMsg('Role updated');
      loadUsers();
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Role update failed');
    }
  };

  return (
    <DashboardLayout title="Users Management">
      {statusMsg && (
        <p className="mb-4 rounded-lg bg-emerald-500/10 p-3 text-sm text-emerald-300">
          {statusMsg}
        </p>
      )}
      {error && (
        <p className="mb-4 rounded-lg bg-rose-500/10 p-3 text-sm text-rose-300">
          {error}
        </p>
      )}

      <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-800 bg-slate-950 text-slate-400">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {users.map((u) => (
              <tr key={u._id}>
                <td className="px-4 py-3 font-medium text-white">
                  {u.firstName} {u.lastName}
                </td>
                <td className="px-4 py-3 text-slate-300">{u.email}</td>
                <td className="px-4 py-3">
                  <select
                    value={u.role}
                    onChange={(e) => updateRole(u._id, e.target.value)}
                    className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-white"
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}
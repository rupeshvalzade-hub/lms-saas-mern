import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';

const ROLES = ['student', 'instructor', 'admin'];

export default function AdminUsers() {
  const queryClient = useQueryClient();
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const { data, isLoading, isError } = useQuery({
    queryKey: ['admin-users'],
    queryFn: async () => (await api.get('/users')).data.data,
  });

  const roleMutation = useMutation({
    mutationFn: async ({ userId, role }) =>
      (await api.patch(`/users/${userId}/role`, { role })).data,
    onSuccess: () => {
      setFeedback({ type: 'success', message: 'Role updated' });
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      setTimeout(() => setFeedback({ type: '', message: '' }), 2500);
    },
    onError: (err) => {
      setFeedback({
        type: 'error',
        message: err?.response?.data?.message || 'Failed to update role',
      });
    },
  });

  const users = Array.isArray(data) ? data : data?.users || [];

  return (
    <DashboardLayout title="Users Management">
      <div className="min-w-0 space-y-4">
        {feedback.message && (
          <div
            className={`rounded-xl border px-4 py-3 text-sm ${
              feedback.type === 'error'
                ? 'border-rose-500/30 bg-rose-500/10 text-rose-300'
                : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
            }`}
          >
            {feedback.message}
          </div>
        )}

        {isLoading ? (
          <div className="h-48 animate-pulse rounded-xl border border-slate-800 bg-slate-900" />
        ) : isError ? (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-300">
            Unable to load users.
          </div>
        ) : users.length === 0 ? (
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 text-center text-sm text-slate-500">
            No users found.
          </div>
        ) : (
          <>
            {/* Mobile View (< 640px): Name + Email + Role cleanly stacked inside one card per user */}
            <div className="space-y-3 sm:hidden">
              {users.map((u) => {
                const fullName =
                  u.name ||
                  `${u.firstName ?? ''} ${u.lastName ?? ''}`.trim() ||
                  'User';
                const currentRole = ROLES.includes(u.role) ? u.role : 'student';

                return (
                  <div
                    key={u._id || u.id}
                    className="rounded-xl border border-slate-800 bg-slate-900 p-3.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-white">
                          {fullName}
                        </p>
                        <p className="truncate text-xs text-slate-400">
                          {u.email}
                        </p>
                      </div>
                      <select
                        aria-label={`Role for ${fullName}`}
                        value={currentRole}
                        disabled={roleMutation.isPending}
                        onChange={(e) =>
                          roleMutation.mutate({
                            userId: u._id || u.id,
                            role: e.target.value,
                          })
                        }
                        className="w-28 shrink-0 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 text-xs font-medium text-white focus:border-indigo-500 focus:outline-none"
                      >
                        {ROLES.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop / Tablet View (>= 640px): Single 3-column table */}
            <div className="hidden min-w-0 rounded-xl border border-slate-800 bg-slate-900 p-4 sm:block sm:p-5">
              <div className="w-full overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm text-slate-300">
                  <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
                    <tr>
                      <th className="py-2.5 pr-4 whitespace-nowrap">Name</th>
                      <th className="px-3 py-2.5 whitespace-nowrap">Email</th>
                      <th className="py-2.5 pl-3 whitespace-nowrap">Role</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {users.map((u) => {
                      const fullName =
                        u.name ||
                        `${u.firstName ?? ''} ${u.lastName ?? ''}`.trim() ||
                        'User';
                      const currentRole = ROLES.includes(u.role) ? u.role : 'student';

                      return (
                        <tr key={u._id || u.id} className="hover:bg-slate-800/40">
                          <td className="py-3 pr-4 font-medium text-white whitespace-nowrap">
                            {fullName}
                          </td>
                          <td className="px-3 py-3 text-slate-300 whitespace-nowrap">
                            {u.email}
                          </td>
                          <td className="py-3 pl-3">
                            <select
                              value={currentRole}
                              disabled={roleMutation.isPending}
                              onChange={(e) =>
                                roleMutation.mutate({
                                  userId: u._id || u.id,
                                  role: e.target.value,
                                })
                              }
                              className="w-36 min-w-[132px] shrink-0 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
                            >
                              {ROLES.map((r) => (
                                <option key={r} value={r}>
                                  {r}
                                </option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
import { useQuery } from '@tanstack/react-query';
import { Users, BookOpen, GraduationCap, Award } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import StatCard from '../components/StatCard';
import api from '../services/api';

export default function AdminDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-analytics'],
    queryFn: async () => (await api.get('/analytics/admin')).data.data,
  });

  const stats = data || {
    totalUsers: 0,
    totalStudents: 0,
    totalInstructors: 0,
    totalCourses: 0,
    totalEnrollments: 0,
    completionRate: 0,
    certificatesIssued: 0,
    topCourses: [],
  };

  return (
    <DashboardLayout title="Admin Dashboard">
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-xl border border-slate-800 bg-slate-900"
            />
          ))}
        </div>
      ) : (
        <div className="min-w-0 space-y-6 sm:space-y-8">
          <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
            <StatCard
              title="Total Users"
              value={stats.totalUsers}
              subtitle={`${stats.totalStudents} Students • ${stats.totalInstructors} Instructors`}
              icon={Users}
            />
            <StatCard title="Courses" value={stats.totalCourses} icon={BookOpen} />
            <StatCard
              title="Enrollments"
              value={stats.totalEnrollments}
              subtitle={`${stats.completionRate}% completed`}
              icon={GraduationCap}
            />
            <StatCard title="Certificates" value={stats.certificatesIssued} icon={Award} />
          </div>

          <section className="min-w-0 rounded-xl border border-slate-800 bg-slate-900 p-4 sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h3 className="text-base font-semibold text-white sm:text-lg">
                Top Courses
              </h3>
              <span className="text-xs text-slate-400">
                {stats.topCourses.length} total
              </span>
            </div>

            <div className="w-full overflow-x-auto">
              <table className="w-full min-w-[460px] text-left text-sm text-slate-300">
                <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
                  <tr>
                    <th className="py-2.5 pr-4">Title</th>
                    <th className="px-3 py-2.5 whitespace-nowrap">Enrollments</th>
                    <th className="py-2.5 pl-3 whitespace-nowrap">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {stats.topCourses.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="py-6 text-center text-slate-500">
                        No courses yet.
                      </td>
                    </tr>
                  ) : (
                    stats.topCourses.map((c) => (
                      <tr key={c._id} className="hover:bg-slate-800/40">
                        <td className="py-3 pr-4 font-medium text-white break-words">
                          {c.title}
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap">
                          {c.totalEnrollments}
                        </td>
                        <td className="py-3 pl-3 whitespace-nowrap">
                          <span className="inline-flex rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-400">
                            {c.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}
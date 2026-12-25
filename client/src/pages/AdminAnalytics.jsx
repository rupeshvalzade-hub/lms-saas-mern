import { useQuery } from '@tanstack/react-query';
import { Users, BookOpen, GraduationCap, Award } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import StatCard from '../components/StatCard';
import api from '../services/api';

export default function AdminAnalytics() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-analytics'],
    queryFn: async () => (await api.get('/analytics/admin')).data.data,
  });

  const stats = data || {
    totalUsers: 0,
    totalCourses: 0,
    totalEnrollments: 0,
    certificatesIssued: 0,
    completionRate: 0,
    topCourses: [],
  };

  return (
    <DashboardLayout title="Tenant Analytics">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Users" value={stats.totalUsers} icon={Users} />
        <StatCard title="Courses" value={stats.totalCourses} icon={BookOpen} />
        <StatCard title="Enrollments" value={stats.totalEnrollments} icon={GraduationCap} />
        <StatCard title="Certificates" value={stats.certificatesIssued} icon={Award} />
      </div>

      <div className="mt-8 rounded-xl border border-slate-800 bg-slate-900 p-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">Course Breakdown</h3>
          <span className="text-sm text-indigo-400">
            Completion Rate: {stats.completionRate}%
          </span>
        </div>

        {isLoading ? (
          <p className="text-slate-400">Loading analytics...</p>
        ) : stats.topCourses.length === 0 ? (
          <p className="text-slate-500">No course metrics yet.</p>
        ) : (
          <div className="space-y-3">
            {stats.topCourses.map((c) => (
              <div
                key={c._id || c.title}
                className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950 p-4"
              >
                <span className="font-medium text-white">{c.title}</span>
                <span className="text-sm text-slate-300">
                  {c.totalEnrollments || 0} enrollments • {c.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
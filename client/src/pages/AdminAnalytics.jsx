import { useQuery } from '@tanstack/react-query';
import { Users, BookOpen, GraduationCap, Award } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import StatCard from '../components/StatCard';
import api from '../services/api';

export default function AdminAnalytics() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-analytics-detail'],
    queryFn: async () => (await api.get('/analytics/admin')).data.data,
  });

  const analytics = data || {
    totalUsers: 0,
    totalStudents: 0,
    totalInstructors: 0,
    totalCourses: 0,
    totalEnrollments: 0,
    completionRate: 0,
    certificatesIssued: 0,
    courseBreakdown: [],
  };

  const breakdown = analytics.courseBreakdown || analytics.topCourses || [];

  return (
    <DashboardLayout title="Analytics">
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
        <div className="min-w-0 space-y-6">
          <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Total Users"
              value={analytics.totalUsers}
              subtitle={`${analytics.totalStudents} Students • ${analytics.totalInstructors} Instructors`}
              icon={Users}
            />
            <StatCard
              title="Courses"
              value={analytics.totalCourses}
              icon={BookOpen}
            />
            <StatCard
              title="Enrollments"
              value={analytics.totalEnrollments}
              subtitle={`${analytics.completionRate}% completed`}
              icon={GraduationCap}
            />
            <StatCard
              title="Certificates"
              value={analytics.certificatesIssued}
              icon={Award}
            />
          </div>

          <section className="min-w-0 rounded-xl border border-slate-800 bg-slate-900 p-4 sm:p-6">
            <div className="mb-4 flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="text-base font-semibold text-white sm:text-lg">
                Course Breakdown
              </h3>
              <span className="text-xs text-slate-400 sm:text-sm">
                Completion Rate: {analytics.completionRate}%
              </span>
            </div>

            {breakdown.length === 0 ? (
              <p className="py-4 text-sm text-slate-500">No course data available.</p>
            ) : (
              <div className="space-y-3">
                {breakdown.map((course) => (
                  <div
                    key={course._id || course.id || course.title}
                    className="flex flex-col gap-2 rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                  >
                    <p className="min-w-0 font-semibold text-white break-words">
                      {course.title}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 sm:shrink-0 sm:justify-end">
                      <span className="text-xs text-slate-300 whitespace-nowrap">
                        {course.totalEnrollments ?? course.enrollments ?? 0} enrollments
                      </span>
                      <span className="text-slate-600">•</span>
                      <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium uppercase text-emerald-400 whitespace-nowrap">
                        {course.status || 'PUBLISHED'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}
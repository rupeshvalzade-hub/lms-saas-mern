import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, CheckCircle2, Award } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import StatCard from '../components/StatCard';
import api from '../services/api';

const DEFAULT_LESSONS = [
  { id: 'l1', title: 'Introduction & Setup' },
  { id: 'l2', title: 'Core Architecture' },
];

function getEnrollmentMetrics(item) {
  const course = item.courseId || {};
  const lessons =
    Array.isArray(course.lessons) && course.lessons.length > 0
      ? course.lessons
      : DEFAULT_LESSONS;

  const validIds = new Set(lessons.map((l) => l.id));
  const completedCount = (item.completedLessons || []).filter((id) =>
    validIds.has(id)
  ).length;

  const progress =
    completedCount === 0
      ? 0
      : Math.min(100, Math.round((completedCount / lessons.length) * 100));

  const isCompleted = completedCount === lessons.length;
  return { course, progress, isCompleted };
}

export default function StudentDashboard() {
  const {
    data: enrollments = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['student-enrollments'],
    queryFn: async () => {
      const res = await api.get('/enrollments/my');
      return res.data?.data || [];
    },
    staleTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
  });

  useEffect(() => {
    refetch();
  }, [refetch]);

  const totalEnrolled = enrollments.length;
  const metricsList = enrollments.map(getEnrollmentMetrics);
  const completedCount = metricsList.filter((m) => m.isCompleted).length;

  return (
    <DashboardLayout title="Student Dashboard">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <StatCard title="Enrolled Courses" value={totalEnrolled} icon={BookOpen} />
        <StatCard title="Completed" value={completedCount} icon={CheckCircle2} />
        <StatCard title="Certificates" value={completedCount} icon={Award} />
      </div>

      <div className="mt-8 rounded-xl border border-slate-800 bg-slate-900 p-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">Continue Learning</h3>
          <Link
            to="/courses"
            className="text-sm font-medium text-indigo-400 hover:text-indigo-300"
          >
            Browse Courses →
          </Link>
        </div>

        {isLoading ? (
          <p className="text-slate-400">Loading...</p>
        ) : enrollments.length === 0 ? (
          <p className="text-slate-500">You are not enrolled in any courses yet.</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {enrollments.map((item, idx) => {
              const { course, progress } = metricsList[idx];

              return (
                <Link
                  key={item._id}
                  to={`/courses/${course._id || item.courseId}`}
                  className="rounded-xl border border-slate-800 bg-slate-950 p-4 transition hover:border-indigo-500/60"
                >
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-white">
                      {course.title || 'Course'}
                    </p>
                    <span className="text-xs font-medium text-indigo-400">
                      {progress}%
                    </span>
                  </div>

                  <p className="mt-1 text-xs text-slate-400">
                    Progress: {progress}%
                  </p>

                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full bg-indigo-500 transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
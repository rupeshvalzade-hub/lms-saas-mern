import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, Users, Star } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import StatCard from '../components/StatCard';
import api from '../services/api';

export default function InstructorDashboard() {
  const { data: courses = [], isLoading } = useQuery({
    queryKey: ['instructor-courses'],
    queryFn: async () => (await api.get('/courses')).data.data,
  });

  const published = courses.filter((c) => c.status === 'PUBLISHED').length;
  const enrollments = courses.reduce((acc, c) => acc + (c.totalEnrollments || 0), 0);

  return (
    <DashboardLayout title="Instructor Dashboard">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <StatCard title="Total Courses" value={courses.length} icon={BookOpen} />
        <StatCard title="Published" value={published} icon={Star} />
        <StatCard title="Total Students" value={enrollments} icon={Users} />
      </div>

      <div className="mt-8 rounded-xl border border-slate-800 bg-slate-900 p-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">Courses</h3>
          <Link
            to="/courses"
            className="rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-indigo-500"
          >
            + Manage Courses
          </Link>
        </div>

        {isLoading ? (
          <p className="text-slate-400">Loading...</p>
        ) : courses.length === 0 ? (
          <p className="text-slate-500">No courses created yet.</p>
        ) : (
          <div className="space-y-3">
            {courses.map((course) => (
              <Link
                key={course._id}
                to={`/courses/${course._id}`}
                className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950 p-4 transition hover:border-indigo-500/60"
              >
                <div>
                  <p className="font-medium text-white">{course.title}</p>
                  <p className="text-xs text-slate-400">{course.status}</p>
                </div>
                <span className="text-sm text-indigo-400">
                  {course.totalEnrollments || 0} students
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
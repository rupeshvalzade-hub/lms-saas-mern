import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const DEFAULT_LESSONS = [
  { id: 'l1', title: 'Introduction & Setup' },
  { id: 'l2', title: 'Core Architecture' },
];

export default function CourseDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [course, setCourse] = useState(null);
  const [enrollment, setEnrollment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingLessonId, setUpdatingLessonId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const courseRes = await api.get('/courses');
        const found = (courseRes.data?.data || []).find((c) => c._id === id);
        setCourse(found || null);

        if (user?.role === 'student') {
          const myRes = await api.get('/enrollments/my');
          const match = (myRes.data?.data || []).find(
            (e) => (e.courseId?._id || e.courseId) === id
          );
          setEnrollment(match || null);
        } else {
          setEnrollment(null);
        }
      } catch (err) {
        setCourse(null);
        setError(err.response?.data?.error?.message || 'Failed to load course');
      } finally {
        setLoading(false);
      }
    };

    if (user) load();
  }, [id, user]);

  const toggleLesson = async (lessonId) => {
    if (!enrollment?._id || updatingLessonId) return;
    setUpdatingLessonId(lessonId);
    setError('');
    try {
      const res = await api.patch(`/enrollments/${enrollment._id}/progress`, {
        lessonId,
      });
      setEnrollment(res.data?.data || null);
      await queryClient.invalidateQueries({ queryKey: ['student-enrollments'] });
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Could not update progress');
    } finally {
      setUpdatingLessonId(null);
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Course Detail">
        <p className="text-slate-400">Loading course...</p>
      </DashboardLayout>
    );
  }

  if (!course) {
    return (
      <DashboardLayout title="Course Detail">
        <div className="space-y-4">
          <Link
            to="/courses"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm text-slate-200 hover:bg-slate-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Courses
          </Link>
          <p className="text-slate-400">{error || 'Course not found.'}</p>
        </div>
      </DashboardLayout>
    );
  }

  const lessons =
    Array.isArray(course.lessons) && course.lessons.length > 0
      ? course.lessons
      : DEFAULT_LESSONS;

  const validIds = new Set(lessons.map((l) => l.id));
  const completedCount = (enrollment?.completedLessons || []).filter((lid) =>
    validIds.has(lid)
  ).length;

  const progress = enrollment
    ? completedCount === 0
      ? 0
      : Math.min(100, Math.round((completedCount / lessons.length) * 100))
    : 0;

  const isCompleted = Boolean(enrollment && completedCount === lessons.length);

  return (
    <DashboardLayout title={course.title}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Link
            to="/courses"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm text-slate-200 transition hover:bg-slate-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Courses
          </Link>
        </div>

        {error && (
          <p className="rounded-lg bg-rose-500/10 p-3 text-sm text-rose-300">
            {error}
          </p>
        )}

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <p className="text-slate-400">{course.description}</p>

          {enrollment ? (
            <div className="mt-4">
              <div className="mb-1 flex justify-between text-sm text-slate-300">
                <span>Progress</span>
                <span>{progress}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full bg-indigo-500 transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
              {isCompleted && (
                <Link
                  to="/certificates"
                  className="mt-4 inline-block rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500"
                >
                  View Certificate
                </Link>
              )}
            </div>
          ) : (
            user?.role === 'student' && (
              <p className="mt-4 text-sm text-amber-300">
                Enroll in this course to track your progress and unlock certificates.
              </p>
            )
          )}
        </div>

        <div className="space-y-3">
          {lessons.map((lesson) => {
            const done = (enrollment?.completedLessons || []).includes(lesson.id);
            const isBusy = updatingLessonId === lesson.id;

            return (
              <div
                key={lesson.id}
                className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 p-4"
              >
                <span className="text-white">{lesson.title}</span>
                {enrollment && (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => toggleLesson(lesson.id)}
                    className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                      done
                        ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                        : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                    } disabled:opacity-60`}
                  >
                    {isBusy ? 'Saving...' : done ? 'Completed' : 'Mark Complete'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </DashboardLayout>
  );
}
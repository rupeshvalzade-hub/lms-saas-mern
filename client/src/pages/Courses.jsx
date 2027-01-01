import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Courses() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [enrolledIds, setEnrolledIds] = useState(new Set());
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('PUBLISHED');
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const canCreate = ['admin', 'super_admin', 'instructor'].includes(user?.role);

  const loadCourses = async () => {
    try {
      const res = await api.get('/courses');
      setCourses(res.data?.data || []);

      if (user?.role === 'student') {
        const myRes = await api.get('/enrollments/my');
        const ids = new Set(
          (myRes.data?.data || []).map((e) => e.courseId?._id || e.courseId)
        );
        setEnrolledIds(ids);
      }
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to load courses');
    }
  };

  useEffect(() => {
    if (user) loadCourses();
  }, [user]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    const cleanTitle = title.trim();
    const cleanDescription = description.trim();

    if (cleanTitle.length < 3 || cleanTitle.length > 100) {
      setError('Course title must be between 3 and 100 characters.');
      return;
    }

    if (!/[a-zA-Z]/.test(cleanTitle)) {
      setError('Course title must contain letters, not numbers alone.');
      return;
    }

    if (cleanDescription.length < 10 || cleanDescription.length > 500) {
      setError('Description must be between 10 and 500 characters.');
      return;
    }

    if (!/[a-zA-Z]/.test(cleanDescription)) {
      setError('Description must contain letters, not numbers alone.');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/courses', {
        title: cleanTitle,
        description: cleanDescription,
        status,
        lessons: [
          { id: 'l1', title: 'Introduction & Setup' },
          { id: 'l2', title: 'Core Architecture' },
        ],
      });
      setTitle('');
      setDescription('');
      setMessage('Course created');
      loadCourses();
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Could not create course');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEnroll = async (courseId) => {
    setError('');
    setMessage('');
    try {
      await api.post(`/enrollments/enroll/${courseId}`);
      setEnrolledIds((prev) => new Set(prev).add(courseId));
      setMessage('Enrolled successfully');
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Enrollment failed');
    }
  };

  const handleDelete = async (courseId) => {
    if (!window.confirm('Are you sure you want to delete this course?')) return;
    setError('');
    setMessage('');
    setDeletingId(courseId);
    try {
      await api.delete(`/courses/${courseId}`);
      setCourses((prev) => prev.filter((c) => c._id !== courseId));
      setMessage('Course deleted successfully');
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Could not delete course');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <DashboardLayout title={user?.role === 'student' ? 'My Courses' : 'Courses'}>
      <div className="space-y-6">
        {message && (
          <p className="rounded-lg bg-emerald-500/10 p-3 text-sm text-emerald-300">
            {message}
          </p>
        )}
        {error && (
          <p className="rounded-lg bg-rose-500/10 p-3 text-sm text-rose-300">
            {error}
          </p>
        )}

        {canCreate && (
          <form
            onSubmit={handleCreate}
            className="grid gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-5 md:grid-cols-4"
          >
            <input
              required
              minLength={3}
              maxLength={100}
              placeholder="Course title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white"
            />
            <input
              required
              minLength={10}
              maxLength={500}
              placeholder="Short description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white"
            />
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white"
            >
              <option value="PUBLISHED">PUBLISHED</option>
              <option value="DRAFT">DRAFT</option>
            </select>
            <button
              disabled={submitting}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-60"
            >
              {submitting ? 'Creating...' : '+ Create Course'}
            </button>
          </form>
        )}

        <div className="grid gap-4 md:grid-cols-3">
          {courses.map((course) => {
            const isEnrolled = enrolledIds.has(course._id);
            const canDeleteCourse =
              ['admin', 'super_admin'].includes(user?.role) ||
              (user?.role === 'instructor' &&
                String(course.instructorId) === String(user?._id || user?.id || user?.sub));

            return (
              <div
                key={course._id}
                className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900 p-5"
              >
                <div>
                  <span className="rounded bg-slate-800 px-2 py-0.5 text-xs text-slate-300">
                    {course.status}
                  </span>
                  <h3 className="mt-2 text-lg font-semibold text-white">
                    {course.title}
                  </h3>
                  <p className="mt-1 text-sm text-slate-400">{course.description}</p>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2">
                  <Link
                    to={`/courses/${course._id}`}
                    className="rounded-lg border border-slate-700 px-3 py-1.5 text-sm text-slate-200 hover:bg-slate-800"
                  >
                    Open
                  </Link>

                  {user?.role === 'student' && (
                    <button
                      onClick={() => handleEnroll(course._id)}
                      disabled={isEnrolled}
                      className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                        isEnrolled
                          ? 'bg-emerald-600/20 text-emerald-300'
                          : 'bg-indigo-600 text-white hover:bg-indigo-500'
                      }`}
                    >
                      {isEnrolled ? 'Enrolled' : 'Enroll'}
                    </button>
                  )}

                  {canDeleteCourse && (
                    <button
                      onClick={() => handleDelete(course._id)}
                      disabled={deletingId === course._id}
                      className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-sm text-rose-300 hover:bg-rose-500/20 disabled:opacity-60"
                    >
                      {deletingId === course._id ? 'Deleting...' : 'Delete'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </DashboardLayout>
  );
}
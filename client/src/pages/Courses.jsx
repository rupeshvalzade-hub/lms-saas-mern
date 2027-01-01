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
  const [togglingId, setTogglingId] = useState(null);
  const [editingCourse, setEditingCourse] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editStatus, setEditStatus] = useState('DRAFT');
  const [savingEdit, setSavingEdit] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const canManageCourses = ['admin', 'super_admin', 'instructor'].includes(user?.role);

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

  const validateCourseFields = (rawTitle, rawDescription) => {
    const cleanTitle = rawTitle.trim();
    const cleanDescription = rawDescription.trim();

    if (cleanTitle.length < 3 || cleanTitle.length > 100) {
      return 'Course title must be between 3 and 100 characters.';
    }
    if (!/[a-zA-Z]/.test(cleanTitle)) {
      return 'Course title must contain letters, not numbers alone.';
    }
    if (cleanDescription.length < 10 || cleanDescription.length > 500) {
      return 'Description must be between 10 and 500 characters.';
    }
    if (!/[a-zA-Z]/.test(cleanDescription)) {
      return 'Description must contain letters, not numbers alone.';
    }
    return null;
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    const validationError = validateCourseFields(title, description);
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/courses', {
        title: title.trim(),
        description: description.trim(),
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

  const handleTogglePublish = async (course) => {
    setError('');
    setMessage('');
    const nextStatus = course.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
    setTogglingId(course._id);
    try {
      const res = await api.patch(`/courses/${course._id}`, { status: nextStatus });
      const updated = res.data?.data;
      setCourses((prev) =>
        prev.map((c) => (c._id === course._id ? updated || { ...c, status: nextStatus } : c))
      );
      setMessage(`Course marked as ${nextStatus}`);
    } catch (err) {
      const statusCode = err.response?.status;
      const msg = err.response?.data?.error?.message || 'Could not update status';
      setError(statusCode ? `Update failed (${statusCode}): ${msg}` : msg);
    } finally {
      setTogglingId(null);
    }
  };

  const openEditModal = (course) => {
    setEditingCourse(course);
    setEditTitle(course.title);
    setEditDescription(course.description);
    setEditStatus(course.status);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingCourse) return;
    setError('');
    setMessage('');

    const validationError = validateCourseFields(editTitle, editDescription);
    if (validationError) {
      setError(validationError);
      return;
    }

    setSavingEdit(true);
    try {
      const res = await api.patch(`/courses/${editingCourse._id}`, {
        title: editTitle.trim(),
        description: editDescription.trim(),
        status: editStatus,
      });
      const updated = res.data?.data;
      setCourses((prev) =>
        prev.map((c) =>
          c._id === editingCourse._id
            ? updated || {
                ...c,
                title: editTitle.trim(),
                description: editDescription.trim(),
                status: editStatus,
              }
            : c
        )
      );
      setEditingCourse(null);
      setMessage('Course updated');
    } catch (err) {
      const statusCode = err.response?.status;
      const msg = err.response?.data?.error?.message || 'Could not update course';
      setError(statusCode ? `Update failed (${statusCode}): ${msg}` : msg);
    } finally {
      setSavingEdit(false);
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
      const statusCode = err.response?.status;
      const msg = err.response?.data?.error?.message || 'Could not delete course';
      setError(statusCode ? `Delete failed (${statusCode}): ${msg}` : msg);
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

        {canManageCourses && (
          <form
            onSubmit={handleCreate}
            className="grid gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-5 md:grid-cols-4"
          >
            <input
              id="course-title"
              name="title"
              required
              minLength={3}
              maxLength={100}
              placeholder="Course title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white"
            />
            <input
              id="course-description"
              name="description"
              required
              minLength={10}
              maxLength={500}
              placeholder="Short description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white"
            />
            <select
              id="course-status"
              name="status"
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

                  {canManageCourses && (
                    <>
                      <button
                        onClick={() => openEditModal(course)}
                        className="rounded-lg border border-slate-700 px-3 py-1.5 text-sm text-slate-200 hover:bg-slate-800"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleTogglePublish(course)}
                        disabled={togglingId === course._id}
                        className="rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-3 py-1.5 text-sm text-indigo-300 hover:bg-indigo-500/20 disabled:opacity-60"
                      >
                        {togglingId === course._id
                          ? 'Updating...'
                          : course.status === 'PUBLISHED'
                          ? 'Unpublish'
                          : 'Publish'}
                      </button>
                      <button
                        onClick={() => handleDelete(course._id)}
                        disabled={deletingId === course._id}
                        className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-sm text-rose-300 hover:bg-rose-500/20 disabled:opacity-60"
                      >
                        {deletingId === course._id ? 'Deleting...' : 'Delete'}
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {editingCourse && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
            <form
              onSubmit={handleSaveEdit}
              className="w-full max-w-md space-y-3 rounded-2xl border border-slate-800 bg-slate-900 p-5"
            >
              <h3 className="text-lg font-semibold text-white">Edit Course</h3>
              <input
                id="edit-course-title"
                name="editTitle"
                required
                minLength={3}
                maxLength={100}
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                placeholder="Course title"
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white"
              />
              <textarea
                id="edit-course-description"
                name="editDescription"
                required
                minLength={10}
                maxLength={500}
                rows={3}
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                placeholder="Short description"
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white"
              />
              <select
                id="edit-course-status"
                name="editStatus"
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white"
              >
                <option value="PUBLISHED">PUBLISHED</option>
                <option value="DRAFT">DRAFT</option>
              </select>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingCourse(null)}
                  className="rounded-lg border border-slate-700 px-3 py-1.5 text-sm text-slate-300"
                >
                  Cancel
                </button>
                <button
                  disabled={savingEdit}
                  className="rounded-lg bg-indigo-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-60"
                >
                  {savingEdit ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
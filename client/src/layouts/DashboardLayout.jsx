import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navByRole = {
  super_admin: [
    { label: 'Dashboard', to: '/admin/dashboard' },
    { label: 'Courses', to: '/courses' },
    { label: 'Users', to: '/admin/users' },
    { label: 'Analytics', to: '/admin/analytics' },
    { label: 'Audit Logs', to: '/admin/audit-logs' },
  ],
  admin: [
    { label: 'Dashboard', to: '/admin/dashboard' },
    { label: 'Courses', to: '/courses' },
    { label: 'Users', to: '/admin/users' },
    { label: 'Analytics', to: '/admin/analytics' },
    { label: 'Audit Logs', to: '/admin/audit-logs' },
  ],
  instructor: [
    { label: 'Dashboard', to: '/instructor/dashboard' },
    { label: 'Courses', to: '/courses' },
  ],
  student: [
    { label: 'Dashboard', to: '/student/dashboard' },
    { label: 'Courses', to: '/courses' },
    { label: 'Certificates', to: '/certificates' },
  ],
};

const workspaceLabelByRole = {
  super_admin: 'Admin Workspace',
  admin: 'Admin Workspace',
  instructor: 'Instructor Workspace',
  student: 'Student Workspace',
};

export default function DashboardLayout({ children, title }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const role = user?.role || 'student';
  const navItems = navByRole[role] || navByRole.student;
  const workspaceLabel = workspaceLabelByRole[role] || 'Workspace';

  const handleLogout = async () => {
    await logout?.();
    navigate('/login');
  };

  return (
    <div className="min-h-dvh w-full overflow-x-hidden bg-slate-950 text-slate-100 md:flex">
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs md:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col justify-between border-r border-slate-800 bg-slate-950 p-4 transition-transform duration-200 md:static md:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="mb-6 flex items-center justify-between px-2">
            <div>
              <p className="text-lg font-bold text-indigo-400">LMS SaaS</p>
              <p className="text-xs text-slate-400">{workspaceLabel}</p>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white md:hidden"
              aria-label="Close menu"
            >
              ✕
            </button>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `block rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="border-t border-slate-800 pt-4">
          <p className="truncate text-sm font-semibold text-white">
            {user?.name || `${user?.firstName ?? ''} ${user?.lastName ?? ''}`.trim() || 'User'}
          </p>
          <p className="truncate text-xs text-slate-400">{user?.email || ''}</p>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-3 w-full rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Top Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-800 bg-slate-950/95 px-4 py-3 backdrop-blur md:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-sm font-medium text-white"
          >
            <span>☰</span>
            <span>Menu</span>
          </button>
          <span className="text-sm font-semibold text-indigo-400">LMS SaaS</span>
        </header>

        <main className="min-w-0 flex-1 px-4 py-5 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-7xl">
            {title && (
              <h1 className="mb-6 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {title}
              </h1>
            )}
            {children ?? <Outlet />}
          </div>
        </main>
      </div>
    </div>
  );
}
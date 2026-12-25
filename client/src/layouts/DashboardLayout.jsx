import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  Users,
  Award,
  BarChart3,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navMap = {
  super_admin: [
    { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Courses', path: '/courses', icon: BookOpen },
    { name: 'Users', path: '/admin/users', icon: Users },
    { name: 'Analytics', path: '/admin/analytics', icon: BarChart3 },
  ],
  admin: [
    { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Courses', path: '/courses', icon: BookOpen },
    { name: 'Users', path: '/admin/users', icon: Users },
    { name: 'Analytics', path: '/admin/analytics', icon: BarChart3 },
  ],
  instructor: [
    { name: 'Dashboard', path: '/instructor/dashboard', icon: LayoutDashboard },
    { name: 'Courses', path: '/courses', icon: BookOpen },
  ],
  student: [
    { name: 'Dashboard', path: '/student/dashboard', icon: LayoutDashboard },
    { name: 'My Courses', path: '/courses', icon: BookOpen },
    { name: 'Certificates', path: '/certificates', icon: Award },
  ],
};

function isNavActive(pathname, targetPath) {
  if (targetPath === '/courses') {
    return pathname === '/courses' || pathname.startsWith('/courses/');
  }
  return pathname === targetPath;
}

export default function DashboardLayout({ title, children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const links = navMap[user?.role] || navMap.student;

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col border-r border-slate-800 bg-slate-900">
        <div className="border-b border-slate-800 px-6 py-5">
          <h1 className="text-xl font-bold text-indigo-400">LMS SaaS</h1>
          <p className="text-xs capitalize text-slate-400">{user?.role} workspace</p>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-4">
          {links.map(({ name, path, icon: Icon }) => {
            const active = isNavActive(location.pathname, path);
            return (
              <Link
                key={`${name}-${path}`}
                to={path}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                  active
                    ? 'bg-indigo-600 font-medium text-white'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <Icon className="h-4 w-4" />
                {name}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-800 p-4">
          <p className="text-sm font-medium text-white">
            {user?.firstName} {user?.lastName}
          </p>
          <p className="mb-3 truncate text-xs text-slate-400">{user?.email}</p>
          <button
            onClick={logout}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-slate-800 py-2 text-sm text-rose-400 hover:bg-slate-700"
          >
            <LogOut className="h-4 w-4" /> Logout
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-8">
        <header className="mb-8 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-white">{title}</h2>
          <span className="rounded-full bg-indigo-500/10 px-3 py-1 text-xs text-indigo-400">
            Tenant: {user?.tenantId}
          </span>
        </header>
        {children}
      </main>
    </div>
  );
}
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const navItems = {
  admin: [
    { to: '/admin', label: '📊 Dashboard' },
    { to: '/reports', label: '📈 Reports' },
    { to: '/activities', label: '📋 Activities' },
  ],
  teacher: [
    { to: '/teacher', label: '📊 Dashboard' },
    { to: '/activities', label: '📋 Activities' },
    { to: '/reports', label: '📈 Reports' },
  ],
  student: [
    { to: '/student', label: '📊 Dashboard' },
    { to: '/activities', label: '📋 Activities' },
  ],
};

export default function Sidebar() {
  const { user, logout } = useAuth();
  const items = navItems[user?.role] || [];

  return (
    <aside className="w-64 bg-primary min-h-screen flex flex-col text-white">
      <div className="p-6 border-b border-primary-light">
        <h1 className="text-xl font-bold">SmartAttend</h1>
        <p className="text-sm text-indigo-200 mt-1 capitalize">{user?.role} Portal</p>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {items.map(({ to, label }) => (
          <NavLink
            key={to} to={to}
            className={({ isActive }) =>
              `block px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive ? 'bg-white text-primary' : 'text-indigo-100 hover:bg-primary-light hover:text-white'
              }`
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="p-4 border-t border-primary-light">
        <p className="text-sm font-medium truncate">{user?.name}</p>
        <p className="text-xs text-indigo-200 truncate">{user?.email}</p>
        <button onClick={logout} className="mt-3 w-full text-sm text-indigo-200 hover:text-white text-left">
          🚪 Logout
        </button>
      </div>
    </aside>
  );
}

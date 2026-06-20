import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NavItem = ({ to, label, icon }) => (
  <NavLink
    to={to}
    className={({ isActive }) =>
      `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
        isActive
          ? 'bg-blue-600 text-white'
          : 'text-gray-300 hover:bg-gray-700 hover:text-white'
      }`
    }
  >
    <span>{icon}</span>
    <span>{label}</span>
  </NavLink>
);

export default function Layout() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-800 flex flex-col">
        {/* Logo */}
        <div className="p-5 border-b border-gray-700">
          <h1 className="text-white text-lg font-bold">🚗 VIS</h1>
          <p className="text-gray-400 text-xs mt-1">Vehicle Inspection System</p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1">
          <NavItem to="/dashboard" label="Dashboard" icon="📊" />
          <NavItem to="/vehicles" label="Vehicles" icon="🚘" />
          <NavItem to="/inspections" label="Inspections" icon="🔍" />
          {isAdmin() && <NavItem to="/users" label="Users" icon="👥" />}
        </nav>

        {/* User info + logout */}
        <div className="p-4 border-t border-gray-700">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
              {user?.fullName?.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-white text-sm font-medium truncate max-w-[130px]">{user?.fullName}</p>
              <p className="text-gray-400 text-xs">{user?.role?.replace('ROLE_', '')}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full text-left px-3 py-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg text-sm transition-colors"
          >
            🚪 Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}

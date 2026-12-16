import { Layers, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import ThemeToggle from './ThemeToggle.jsx';

const initials = (name = '') =>
  name.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('');

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <div className="brand">
        <span className="brand-mark"><Layers size={18} /></span> SprintDesk
      </div>
      <div className="nav-right">
        <ThemeToggle />
        <div className="avatar">{initials(user.name)}</div>
        <div className="nav-user">
          <strong>{user.name}</strong>
          <span>{user.role === 'TEAM_LEAD' ? 'Team Lead' : 'Employee'}</span>
        </div>
        <button className="btn ghost" onClick={logout}>
          <LogOut size={16} /> Logout
        </button>
      </div>
    </header>
  );
}

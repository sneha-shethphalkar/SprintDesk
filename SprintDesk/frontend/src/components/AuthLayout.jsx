import { Layers } from 'lucide-react';
import ThemeToggle from './ThemeToggle.jsx';

export default function AuthLayout({ children }) {
  return (
    <div className="auth-page">
      <div className="blobs" aria-hidden="true"><span /><span /><span /></div>
      <div className="auth-top"><ThemeToggle /></div>
      <div className="auth-wrap">
        <div className="brand big">
          <span className="brand-mark"><Layers size={20} /></span> SprintDesk
        </div>
        {children}
      </div>
    </div>
  );
}

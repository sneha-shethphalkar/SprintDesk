import { useCountUp } from '../hooks/useCountUp.js';

export default function StatCard({ icon: Icon, label, value, suffix = '', accent = '#6366f1' }) {
  const animated = useCountUp(Number(value) || 0);

  return (
    <div className="card hoverable stat-card fade-in" style={{ '--accent': accent }}>
      <div className="stat-icon"><Icon size={20} /></div>
      <div>
        <span className="stat-label">{label}</span>
        <strong className="stat-value">{animated}{suffix}</strong>
      </div>
    </div>
  );
}

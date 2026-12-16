export default function EmptyState({ icon: Icon, title, text }) {
  return (
    <div className="empty-state fade-in">
      <div className="empty-icon"><Icon size={28} /></div>
      <h4>{title}</h4>
      <p className="muted">{text}</p>
    </div>
  );
}

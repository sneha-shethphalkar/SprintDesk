export default function ProgressBar({ value = 0 }) {
  const safe = Math.max(0, Math.min(100, Number(value) || 0));
  const tone = safe >= 100 ? 'done' : safe >= 50 ? 'mid' : 'low';

  return (
    <div className="progress" role="progressbar" aria-valuenow={safe} aria-valuemin={0} aria-valuemax={100}>
      <div className={`progress-fill ${tone}`} style={{ width: `${safe}%` }} />
      <span>{safe}%</span>
    </div>
  );
}

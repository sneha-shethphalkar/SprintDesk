import { useCallback, useEffect, useMemo, useState } from 'react';
import { CalendarDays, CheckCircle2, ClipboardList, Clock, Save, Sparkles } from 'lucide-react';
import api from '../api.js';
import Navbar from '../components/Navbar.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import StatCard from '../components/StatCard.jsx';
import Toast from '../components/Toast.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { useToast } from '../hooks/useToast.js';
import { useInterval } from '../hooks/useInterval.js';
import { STATUS_LABELS } from '../constants.js';

const COLUMNS = ['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE'];
const todayISO = () => new Date().toLocaleDateString('en-CA');
const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
};

export default function EmployeeDashboard() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useFetch('/tasks/mine');
  const { toast, showToast, dismiss } = useToast();

  const tasks = useMemo(() => data || [], [data]);

  // Refresh the board every 30 seconds so managers' new assignments appear automatically
  useInterval(reload, 30000);

  const grouped = useMemo(
    () => Object.fromEntries(COLUMNS.map((col) => [col, tasks.filter((t) => t.status === col)])),
    [tasks]
  );

  const pending = tasks.length - grouped.DONE.length;
  const avg = useMemo(
    () => (tasks.length ? Math.round(tasks.reduce((s, t) => s + t.progress, 0) / tasks.length) : 0),
    [tasks]
  );

  useEffect(() => {
    document.title = pending ? `(${pending}) My tasks · SprintDesk` : 'All done · SprintDesk';
  }, [pending]);

  const saveProgress = useCallback(
    async (taskId, status, progress) => {
      try {
        await api.patch(`/tasks/${taskId}/progress`, { status, progress });
        showToast('Progress saved');
        await reload();
      } catch (err) {
        showToast(err.response?.data?.message || 'Update failed', 'error');
      }
    },
    [reload, showToast]
  );

  return (
    <>
      <Navbar />
      <main className="container">
        <header className="page-head fade-in">
          <div>
            <h1>{greeting()}, {user.name.split(' ')[0]} 👋</h1>
            <p className="muted">
              {pending
                ? `You have ${pending} task${pending > 1 ? 's' : ''} to move forward.`
                : 'Everything is up to date. Nice work!'}
            </p>
          </div>
        </header>

        {error && <div className="alert error">{error}</div>}

        <section className="stats-grid">
          <StatCard icon={ClipboardList} label="Assigned" value={tasks.length} accent="#6366f1" />
          <StatCard icon={CheckCircle2} label="Completed" value={grouped.DONE.length} accent="#22c55e" />
          <StatCard icon={Clock} label="Pending" value={pending} accent="#f59e0b" />
          <StatCard icon={Sparkles} label="Avg progress" value={avg} suffix="%" accent="#0ea5e9" />
        </section>

        {loading && !data ? (
          <div className="kanban">
            {COLUMNS.map((c) => <div key={c} className="card skeleton kanban-skeleton" />)}
          </div>
        ) : !tasks.length ? (
          <EmptyState
            icon={ClipboardList}
            title="No tasks yet"
            text="When your team lead assigns you work, it will appear here."
          />
        ) : (
          <div className="kanban">
            {COLUMNS.map((col) => (
              <section className="kanban-col" key={col}>
                <header className="col-head">
                  <span className={`badge ${col.toLowerCase()}`}>{STATUS_LABELS[col]}</span>
                  <span className="count">{grouped[col].length}</span>
                </header>
                {grouped[col].map((t) => (
                  <TaskCard key={t.id} task={t} onSave={saveProgress} />
                ))}
                {!grouped[col].length && <p className="muted small col-empty">Nothing here</p>}
              </section>
            ))}
          </div>
        )}
      </main>

      <Toast toast={toast} onClose={dismiss} />
    </>
  );
}

function TaskCard({ task, onSave }) {
  const [status, setStatus] = useState(task.status);
  const [progress, setProgress] = useState(task.progress);
  const [saving, setSaving] = useState(false);

  // Keep the local draft in sync when fresh data arrives (polling or after a save)
  useEffect(() => {
    setStatus(task.status);
    setProgress(task.progress);
  }, [task.status, task.progress]);

  const dirty = status !== task.status || Number(progress) !== task.progress;
  const overdue = Boolean(task.dueDate) && task.status !== 'DONE' && task.dueDate < todayISO();

  const handleStatus = (value) => {
    setStatus(value);
    if (value === 'DONE') setProgress(100);
  };

  const save = async () => {
    setSaving(true);
    await onSave(task.id, status, Number(progress));
    setSaving(false);
  };

  return (
    <article className={`card hoverable task-card fade-in ${overdue ? 'is-overdue' : ''}`}>
      <div className="task-head">
        <h4>{task.title}</h4>
        {overdue && <span className="overdue-tag">Overdue</span>}
      </div>
      {task.description && <p className="muted small">{task.description}</p>}
      <p className="meta small">
        <CalendarDays size={14} /> {task.dueDate || 'No due date'} · by {task.createdByName}
      </p>

      <ProgressBar value={Number(progress)} />
      <input
        type="range"
        min="0"
        max="100"
        value={progress}
        disabled={status === 'DONE'}
        onChange={(e) => setProgress(e.target.value)}
        aria-label="Progress"
      />

      <div className="row">
        <select value={status} onChange={(e) => handleStatus(e.target.value)} aria-label="Status">
          {Object.entries(STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        <button className="btn primary" disabled={!dirty || saving} onClick={save}>
          <Save size={16} /> {saving ? 'Saving…' : 'Save'}
        </button>
      </div>
    </article>
  );
}

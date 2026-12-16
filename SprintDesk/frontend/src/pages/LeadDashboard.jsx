import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2, Clock, ClipboardList, Gauge, Plus, Search, Trash2, Trophy, UserPlus, Users,
} from 'lucide-react';
import api from '../api.js';
import Navbar from '../components/Navbar.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import StatCard from '../components/StatCard.jsx';
import Toast from '../components/Toast.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { useToast } from '../hooks/useToast.js';
import { useForm } from '../hooks/useForm.js';
import { useDebounce } from '../hooks/useDebounce.js';
import { STATUS_LABELS } from '../constants.js';

const EMPTY_TASK = { title: '', description: '', assigneeId: '', dueDate: '' };
const EMPTY_MEMBER = { email: '' };
const FILTERS = ['ALL', 'TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE'];

const initials = (name = '') =>
  name.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('');
const todayISO = () => new Date().toLocaleDateString('en-CA');

export default function LeadDashboard() {
  const team = useFetch('/teams/mine');
  const members = useFetch('/teams/members');
  const tasks = useFetch('/tasks/team');

  const { toast, showToast, dismiss } = useToast();
  const taskForm = useForm(EMPTY_TASK);
  const memberForm = useForm(EMPTY_MEMBER);

  const [statusFilter, setStatusFilter] = useState('ALL');
  const [memberFilter, setMemberFilter] = useState('');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [submitting, setSubmitting] = useState(false);

  const memberList = useMemo(() => members.data || [], [members.data]);
  const taskList = useMemo(() => tasks.data || [], [tasks.data]);

  // Keep the browser tab title informative
  useEffect(() => {
    document.title = team.data ? `${team.data.name} · SprintDesk` : 'SprintDesk';
  }, [team.data]);

  const reloadAll = useCallback(
    () => Promise.all([team.reload(), members.reload(), tasks.reload()]),
    [team.reload, members.reload, tasks.reload]
  );

  const stats = useMemo(() => {
    const today = todayISO();
    const done = taskList.filter((t) => t.status === 'DONE').length;
    const avg = memberList.length
      ? Math.round(memberList.reduce((sum, m) => sum + m.averageProgress, 0) / memberList.length)
      : 0;
    const overdue = taskList.filter((t) => t.dueDate && t.status !== 'DONE' && t.dueDate < today).length;
    return { total: taskList.length, done, avg, overdue };
  }, [taskList, memberList]);

  const topPerformer = useMemo(
    () =>
      memberList.reduce(
        (best, m) => (m.averageProgress > (best?.averageProgress ?? 0) ? m : best),
        null
      ),
    [memberList]
  );

  const visibleTasks = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return taskList.filter(
      (t) =>
        (statusFilter === 'ALL' || t.status === statusFilter) &&
        (!memberFilter || t.assigneeId === Number(memberFilter)) &&
        (!q || t.title.toLowerCase().includes(q) || t.assigneeName.toLowerCase().includes(q))
    );
  }, [taskList, statusFilter, memberFilter, debouncedSearch]);

  const addMember = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/teams/members', { email: memberForm.values.email });
      memberForm.reset();
      showToast('Teammate added');
      await reloadAll();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not add teammate', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const createTask = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/tasks', {
        title: taskForm.values.title,
        description: taskForm.values.description,
        assigneeId: Number(taskForm.values.assigneeId),
        dueDate: taskForm.values.dueDate || null,
      });
      taskForm.reset();
      showToast('Task assigned');
      await reloadAll();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not create task', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const deleteTask = useCallback(
    async (id) => {
      if (!window.confirm('Delete this task?')) return;
      try {
        await api.delete(`/tasks/${id}`);
        showToast('Task deleted');
        await reloadAll();
      } catch (err) {
        showToast(err.response?.data?.message || 'Delete failed', 'error');
      }
    },
    [reloadAll, showToast]
  );

  const isLoadingMembers = members.loading && !members.data;

  return (
    <>
      <Navbar />
      <main className="container">
        <header className="page-head fade-in">
          <div>
            <h1>{team.data?.name || 'Your team'}</h1>
            <p className="muted">Plan the sprint, track every teammate, ship on time.</p>
          </div>
          {topPerformer && topPerformer.averageProgress > 0 && (
            <div className="top-badge">
              <Trophy size={16} /> Top: {topPerformer.name} · {topPerformer.averageProgress}%
            </div>
          )}
        </header>

        <section className="stats-grid">
          <StatCard icon={Users} label="Members" value={memberList.length} accent="#6366f1" />
          <StatCard icon={ClipboardList} label="Total tasks" value={stats.total} accent="#0ea5e9" />
          <StatCard icon={CheckCircle2} label="Completed" value={stats.done} accent="#22c55e" />
          <StatCard icon={Gauge} label="Avg progress" value={stats.avg} suffix="%" accent="#f59e0b" />
          <StatCard icon={Clock} label="Overdue" value={stats.overdue} accent="#ef4444" />
        </section>

        <section className="split">
          <form className="card fade-in" onSubmit={createTask}>
            <h3 className="card-title"><Plus size={18} /> Assign a task</h3>
            <input
              name="title"
              placeholder="What needs to be done?"
              required
              value={taskForm.values.title}
              onChange={taskForm.handleChange}
            />
            <textarea
              name="description"
              rows={2}
              placeholder="Details (optional)"
              value={taskForm.values.description}
              onChange={taskForm.handleChange}
            />
            <div className="row">
              <select name="assigneeId" required value={taskForm.values.assigneeId} onChange={taskForm.handleChange}>
                <option value="">Select teammate</option>
                {memberList.map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
              <input type="date" name="dueDate" value={taskForm.values.dueDate} onChange={taskForm.handleChange} />
            </div>
            <button className="btn primary" disabled={!memberList.length || submitting}>
              Assign task
            </button>
          </form>

          <form className="card fade-in" onSubmit={addMember}>
            <h3 className="card-title"><UserPlus size={18} /> Add a teammate</h3>
            <p className="muted small">The employee must already have an account.</p>
            <div className="row">
              <input
                type="email"
                name="email"
                placeholder="employee@email.com"
                required
                value={memberForm.values.email}
                onChange={memberForm.handleChange}
              />
              <button className="btn primary" disabled={submitting}>Add</button>
            </div>
          </form>
        </section>

        <section>
          <h3 className="section-title">Team members</h3>
          <div className="members-grid">
            {isLoadingMembers &&
              [0, 1, 2].map((i) => <div key={i} className="card skeleton" />)}

            {memberList.map((m) => (
              <div key={m.id} className="card hoverable member-card fade-in">
                <div className="member-head">
                  <div className="avatar">{initials(m.name)}</div>
                  <div className="member-info">
                    <strong>{m.name}</strong>
                    <span className="muted small">{m.email}</span>
                  </div>
                </div>
                <ProgressBar value={m.averageProgress} />
                <div className="member-meta">
                  <span>{m.totalTasks} tasks</span>
                  <span>{m.completedTasks} completed</span>
                </div>
              </div>
            ))}

            {!isLoadingMembers && !memberList.length && (
              <EmptyState
                icon={Users}
                title="No teammates yet"
                text="Add an employee by email to start assigning work."
              />
            )}
          </div>
        </section>

        <section className="card fade-in">
          <div className="toolbar">
            <h3 className="card-title">Tasks</h3>
            <div className="toolbar-right">
              <div className="search">
                <Search size={16} />
                <input
                  placeholder="Search tasks or people…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <select value={memberFilter} onChange={(e) => setMemberFilter(e.target.value)}>
                <option value="">All members</option>
                {memberList.map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="pills">
            {FILTERS.map((f) => (
              <button
                key={f}
                className={`pill ${statusFilter === f ? 'active' : ''}`}
                onClick={() => setStatusFilter(f)}
              >
                {f === 'ALL' ? 'All' : STATUS_LABELS[f]}
              </button>
            ))}
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Task</th><th>Assignee</th><th>Status</th><th>Progress</th><th>Due</th><th />
                </tr>
              </thead>
              <tbody>
                {visibleTasks.map((t) => (
                  <tr key={t.id}>
                    <td>
                      <strong>{t.title}</strong>
                      {t.description && <div className="muted small">{t.description}</div>}
                    </td>
                    <td>{t.assigneeName}</td>
                    <td><span className={`badge ${t.status.toLowerCase()}`}>{STATUS_LABELS[t.status]}</span></td>
                    <td className="progress-cell"><ProgressBar value={t.progress} /></td>
                    <td>{t.dueDate || '—'}</td>
                    <td>
                      <button className="icon-btn danger" title="Delete task" onClick={() => deleteTask(t.id)}>
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
                {!visibleTasks.length && (
                  <tr><td colSpan={6} className="muted center">No tasks match these filters.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      <Toast toast={toast} onClose={dismiss} />
    </>
  );
}

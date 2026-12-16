import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Crown, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useForm } from '../hooks/useForm.js';
import AuthLayout from '../components/AuthLayout.jsx';

const INITIAL = { name: '', email: '', password: '', role: 'EMPLOYEE', teamName: '' };
const STRENGTH_LABELS = ['Too short', 'Weak', 'Fair', 'Good', 'Strong', 'Excellent'];

function getStrength(pw) {
  let score = 0;
  if (pw.length >= 6) score++;
  if (pw.length >= 10) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return score;
}

export default function Register() {
  const { register } = useAuth();
  const { values, setValues, handleChange } = useForm(INITIAL);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const nameRef = useRef(null);

  const strength = useMemo(() => getStrength(values.password), [values.password]);

  useEffect(() => {
    nameRef.current?.focus();
    document.title = 'Create account · SprintDesk';
  }, []);

  const pickRole = (role) => setValues((v) => ({ ...v, role }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register({
        ...values,
        teamName: values.role === 'TEAM_LEAD' ? values.teamName : null,
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <form className="glass auth-card" onSubmit={submit}>
        <h2>Create account</h2>
        <p className="muted">Pick the role that fits you best.</p>

        {error && <div className="alert error">{error}</div>}

        <div className="role-cards">
          <button
            type="button"
            className={`role-card ${values.role === 'EMPLOYEE' ? 'active' : ''}`}
            onClick={() => pickRole('EMPLOYEE')}
          >
            <UserRound size={22} />
            <strong>Employee</strong>
            <span className="small muted">Work on assigned tasks</span>
          </button>
          <button
            type="button"
            className={`role-card ${values.role === 'TEAM_LEAD' ? 'active' : ''}`}
            onClick={() => pickRole('TEAM_LEAD')}
          >
            <Crown size={22} />
            <strong>Team Lead</strong>
            <span className="small muted">Plan and monitor a team</span>
          </button>
        </div>

        <label>
          Full name
          <input ref={nameRef} name="name" required value={values.name} onChange={handleChange} />
        </label>

        <label>
          Email
          <input name="email" type="email" required value={values.email} onChange={handleChange} />
        </label>

        <label>
          Password
          <input name="password" type="password" minLength={6} required value={values.password} onChange={handleChange} />
        </label>

        <div className="strength" aria-live="polite">
          <div className="strength-bars">
            {[0, 1, 2, 3, 4].map((i) => (
              <span key={i} className={i < strength ? 'on' : ''} />
            ))}
          </div>
          <span className="small muted">{values.password ? STRENGTH_LABELS[strength] : 'Use 6+ characters'}</span>
        </div>

        {values.role === 'TEAM_LEAD' && (
          <label className="fade-in">
            Team name
            <input name="teamName" required value={values.teamName} onChange={handleChange} placeholder="e.g. Alpha Squad" />
          </label>
        )}

        <button className="btn primary block" disabled={loading}>
          {loading ? <span className="spinner" /> : 'Create account'}
        </button>

        <p className="muted center">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </form>
    </AuthLayout>
  );
}

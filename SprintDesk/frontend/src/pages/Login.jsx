import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useForm } from '../hooks/useForm.js';
import AuthLayout from '../components/AuthLayout.jsx';

const EMPTY = { email: '', password: '' };

export default function Login() {
  const { login } = useAuth();
  const { values, handleChange } = useForm(EMPTY);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const emailRef = useRef(null);

  // Focus the email field when the page opens
  useEffect(() => {
    emailRef.current?.focus();
  }, []);

  // Clear the error message after a few seconds
  useEffect(() => {
    if (!error) return undefined;
    const timer = setTimeout(() => setError(''), 4000);
    return () => clearTimeout(timer);
  }, [error]);

  useEffect(() => {
    document.title = 'Sign in · SprintDesk';
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(values.email, values.password);
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <form className="glass auth-card" onSubmit={submit}>
        <h2>Welcome back</h2>
        <p className="muted">Sign in to manage your sprints.</p>

        {error && <div className="alert error">{error}</div>}

        <label>
          Email
          <input
            ref={emailRef}
            name="email"
            type="email"
            required
            value={values.email}
            onChange={handleChange}
            placeholder="you@company.com"
          />
        </label>

        <label>
          Password
          <div className="input-wrap">
            <input
              name="password"
              type={showPassword ? 'text' : 'password'}
              required
              value={values.password}
              onChange={handleChange}
              placeholder="••••••••"
            />
            <button
              type="button"
              className="icon-btn eye"
              onClick={() => setShowPassword((s) => !s)}
              aria-label="Toggle password visibility"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </label>

        <button className="btn primary block" disabled={loading}>
          {loading ? <span className="spinner" /> : <><LogIn size={18} /> Sign in</>}
        </button>

        <p className="muted center">
          New here? <Link to="/register">Create an account</Link>
        </p>
      </form>
    </AuthLayout>
  );
}

import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { user, loading, signIn } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user) {
    return <Navigate to="/rfps" replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError('Enter your email and password.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      await signIn(trimmedEmail, password);
      navigate('/rfps', { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="login">
      <div className="lwrap">
        <form className="lcard glass" onSubmit={handleSubmit} noValidate>
          <div className="llogo" aria-label="signal78">
            s<span className="li">{'\u0131'}</span>gnal
            <span className="n">
              <span>78</span>
            </span>
          </div>
          <h1>Sign in to Signal78</h1>
          {error && (
            <div className="alert" role="alert">
              {error}
            </div>
          )}
          <label className="fl" htmlFor="email">
            Email
          </label>
          <div className="in">
            <input
              id="email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <label className="fl" htmlFor="pw">
            Password
          </label>
          <div className="in">
            <input
              id="pw"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              className="eye"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              onClick={() => setShowPassword((prev) => !prev)}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 5C6.5 5 2.7 9 1.5 12c1.2 3 5 7 10.5 7s9.3-4 10.5-7C21.3 9 17.5 5 12 5zm0 11.5A4.5 4.5 0 1 1 12 7.5a4.5 4.5 0 0 1 0 9zm0-7a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z" />
              </svg>
            </button>
          </div>
          <button className="btn dark" type="submit" disabled={submitting}>
            Sign In &nbsp;{'\u2192'}
          </button>
        </form>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Brain, Loader2, Lock } from 'lucide-react';
import { adminRequest, setToken } from '../lib/api';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = await adminRequest<{ token: string }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setToken(payload.token);
      navigate('/admin', { replace: true });
    } catch (loginError: any) {
      setError(loginError?.message || 'Sign in failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden bg-midnight px-4">
      <div aria-hidden className="absolute inset-0">
        <img src="/images/neural-texture.jpg" alt="" className="h-full w-full object-cover opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-b from-midnight/85 via-midnight/95 to-midnight" />
      </div>

      <div className="relative w-full max-w-[380px]">
        <div className="mb-6 flex items-center justify-center gap-2.5">
          <span className="grid h-10 w-10 place-items-center rounded-xl border border-accent/30 bg-accent/[0.08] text-accent">
            <Brain className="h-5 w-5" strokeWidth={1.6} />
          </span>
          <div>
            <p className="text-[14px] font-semibold leading-tight text-ink">Ramin Fathian</p>
            <p className="text-[11px] text-muted/60">Content administration</p>
          </div>
        </div>

        <form onSubmit={submit} className="card p-6">
          <div className="mb-5 flex items-center gap-2">
            <Lock className="h-3.5 w-3.5 text-accent/80" strokeWidth={1.8} />
            <h1 className="text-[12px] font-semibold uppercase tracking-[0.16em] text-muted/70">Administrator sign in</h1>
          </div>

          <div className="space-y-3">
            <div>
              <label htmlFor="email" className="field-label">Email</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="field"
                autoComplete="username"
                required
              />
            </div>
            <div>
              <label htmlFor="password" className="field-label">Password</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="field"
                autoComplete="current-password"
                required
              />
            </div>
          </div>

          {error && (
            <p className="mt-3 rounded-lg border border-red-400/25 bg-red-400/[0.07] px-3 py-2 text-[12px] text-red-200">{error}</p>
          )}

          <button type="submit" disabled={loading} className="btn-primary mt-5 w-full !py-2.5">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Sign in
          </button>

          <p className="mt-4 text-center text-[11px] leading-relaxed text-muted/50">
            Access is limited to administrators. Sessions expire after 12 hours.
          </p>
        </form>

        <div className="mt-4 text-center">
          <Link to="/" className="text-[11.5px] text-muted/60 transition hover:text-accent">
            ← Back to website
          </Link>
        </div>
      </div>
    </div>
  );
}

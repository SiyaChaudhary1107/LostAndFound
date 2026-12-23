import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { loginSuccess } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      loginSuccess(data.token, data.user);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-[calc(100vh-11rem)] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-4xl card overflow-hidden grid grid-cols-1 md:grid-cols-12">
        {/* Left campus panel */}
        <div className="hidden md:flex md:col-span-5 bg-navy text-white p-8 flex-col justify-between">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-white/10 text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              ABES Campus Portal
            </div>
            <h2 className="text-2xl font-bold leading-snug">
              Sign in to manage your lost &amp; found posts
            </h2>
            <p className="text-xs text-gray-200 leading-relaxed">
              Track your reported items, answer verification questions, and receive in-app match alerts.
            </p>
          </div>

          <ul className="space-y-2.5 text-xs text-gray-200 pt-6 border-t border-white/15">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-300 shrink-0" />
              <span>Private ownership verification</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-300 shrink-0" />
              <span>Instant category &amp; location match alerts</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-300 shrink-0" />
              <span>Safe handover at AB1 Help Desk</span>
            </li>
          </ul>
        </div>

        {/* Right form */}
        <div className="md:col-span-7 p-6 sm:p-8">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-navy tracking-tight">Welcome back</h1>
            <p className="text-sm text-gray-500 mt-1">
              Sign in with your ABES account to continue.
            </p>
          </div>

          {error && (
            <div className="alert-error mb-5">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label-text" htmlFor="login-email">
                Email address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field pl-10"
                  placeholder="name@abes.ac.in"
                />
              </div>
            </div>

            <div>
              <label className="label-text" htmlFor="login-password">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field pl-10 pr-10"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={submitting} className="btn-navy w-full mt-2">
              {submitting ? 'Signing in...' : 'Login'}
            </button>
          </form>

          <p className="text-sm text-gray-600 mt-6 pt-4 border-t border-gray-100 text-center">
            New to the portal?{' '}
            <Link to="/register" className="text-navy font-semibold hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

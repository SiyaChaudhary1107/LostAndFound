import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { loginSuccess, startDemo } = useAuth();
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
      <div className="w-full max-w-md card border-t-4 border-t-navy p-6 sm:p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-navy tracking-tight">Welcome back</h1>
          <p className="text-sm text-gray-500 mt-1">
            Sign in to post items or submit a claim.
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

        <div className="mt-6 pt-5 border-t border-gray-100 space-y-3">
          <div className="text-xs font-medium text-gray-500 text-center">
            For presentation without backend setup
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                startDemo('student');
                navigate('/', { replace: true });
              }}
              className="btn-outline py-2 text-xs"
            >
              Student Demo
            </button>
            <button
              type="button"
              onClick={() => {
                startDemo('admin');
                navigate('/admin', { replace: true });
              }}
              className="btn-outline py-2 text-xs"
            >
              Admin Demo
            </button>
          </div>
        </div>

        <p className="text-sm text-gray-600 mt-5 pt-4 border-t border-gray-100 text-center">
          New to the portal?{' '}
          <Link to="/register" className="text-navy font-semibold hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Hash,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { loginSuccess } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    rollNumber: '',
    phone: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function updateField(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data = await apiRequest('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      loginSuccess(data.token, data.user);
      navigate('/', { replace: true });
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
              Student Registration
            </div>
            <h2 className="text-2xl font-bold leading-snug">
              Join the ABES Lost &amp; Found community
            </h2>
            <p className="text-xs text-gray-200 leading-relaxed">
              Create your account once to post lost or found items, submit private claims, and track handovers.
            </p>
          </div>

          <ul className="space-y-2.5 text-xs text-gray-200 pt-6 border-t border-white/15">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-300 shrink-0" />
              <span>Phone number stays private until approval</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-300 shrink-0" />
              <span>Automatic photo compression under 500 KB</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-300 shrink-0" />
              <span>In-app notifications for matching items</span>
            </li>
          </ul>
        </div>

        {/* Right form */}
        <div className="md:col-span-7 p-6 sm:p-8">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-navy tracking-tight">Create an account</h1>
            <p className="text-sm text-gray-500 mt-1">
              Register as a student on ABES Lost &amp; Found.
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
              <label className="label-text" htmlFor="reg-name">
                Full Name *
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="reg-name"
                  name="name"
                  type="text"
                  required
                  minLength={2}
                  value={form.name}
                  onChange={updateField}
                  className="input-field pl-10"
                  placeholder="Your full name"
                />
              </div>
            </div>

            <div>
              <label className="label-text" htmlFor="reg-email">
                College Email *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="reg-email"
                  name="email"
                  type="email"
                  required
                  value={form.email}
                  onChange={updateField}
                  className="input-field pl-10"
                  placeholder="name@abes.ac.in"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="label-text" htmlFor="reg-roll">
                  Roll Number
                </label>
                <div className="relative">
                  <Hash className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="reg-roll"
                    name="rollNumber"
                    type="text"
                    value={form.rollNumber}
                    onChange={updateField}
                    className="input-field pl-10"
                    placeholder="Optional"
                  />
                </div>
              </div>

              <div>
                <label className="label-text" htmlFor="reg-phone">
                  Phone
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="reg-phone"
                    name="phone"
                    type="text"
                    value={form.phone}
                    onChange={updateField}
                    className="input-field pl-10"
                    placeholder="10-digit number"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="label-text" htmlFor="reg-password">
                Password * (min 6 characters)
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="reg-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={form.password}
                  onChange={updateField}
                  className="input-field pl-10 pr-10"
                  placeholder="Choose a password"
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
              {submitting ? 'Creating account...' : 'Register'}
            </button>
          </form>

          <p className="text-sm text-gray-600 mt-6 pt-4 border-t border-gray-100 text-center">
            Already have an account?{' '}
            <Link to="/login" className="text-navy font-semibold hover:underline">
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

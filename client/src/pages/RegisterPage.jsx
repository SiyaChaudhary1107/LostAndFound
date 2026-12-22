import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
    <div className="max-w-md mx-auto px-4 py-10">
      <div className="bg-white border border-gray-300 rounded p-6">
        <h1 className="text-xl font-bold text-navy mb-1">Register</h1>
        <p className="text-sm text-gray-600 mb-5">
          Create a student account for the ABES Lost &amp; Found Portal.
        </p>

        {error && (
          <div className="bg-red-50 border border-red-200 text-campusRed text-sm p-3 rounded mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-sm font-medium text-gray-800 mb-1">
              Full Name *
            </label>
            <input
              name="name"
              type="text"
              required
              minLength={2}
              value={form.name}
              onChange={updateField}
              className="input-field"
              placeholder="Your name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-800 mb-1">
              Email *
            </label>
            <input
              name="email"
              type="email"
              required
              value={form.email}
              onChange={updateField}
              className="input-field"
              placeholder="name@abes.ac.in"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-800 mb-1">
              Roll Number (optional)
            </label>
            <input
              name="rollNumber"
              type="text"
              value={form.rollNumber}
              onChange={updateField}
              className="input-field"
              placeholder="e.g. 2300321540001"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-800 mb-1">
              Phone (optional, shared only after claim approval)
            </label>
            <input
              name="phone"
              type="text"
              value={form.phone}
              onChange={updateField}
              className="input-field"
              placeholder="10-digit number"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-800 mb-1">
              Password * (min 6 characters)
            </label>
            <input
              name="password"
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={updateField}
              className="input-field"
              placeholder="Choose a password"
            />
          </div>

          <button type="submit" disabled={submitting} className="btn-navy w-full">
            {submitting ? 'Creating account...' : 'Register'}
          </button>
        </form>

        <p className="text-sm text-gray-600 mt-4 text-center">
          Already have an account?{' '}
          <Link to="/login" className="text-navy font-medium hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}

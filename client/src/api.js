import { handleDemoRequest, isDemoMode } from './utils/demoStore';

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5001').replace(
  /\/+$/,
  ''
);

export function getToken() {
  return localStorage.getItem('lf_token') || '';
}

export function setToken(token) {
  if (token) {
    localStorage.setItem('lf_token', token);
  } else {
    localStorage.removeItem('lf_token');
  }
}

// Small wrapper around fetch that attaches the JWT header and parses JSON errors.
// When Demo Mode is active, serves isolated in-memory sample data without touching the database.
export async function apiRequest(path, options = {}) {
  if (isDemoMode()) {
    return handleDemoRequest(path, options);
  }

  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || 'Request failed.');
    error.status = response.status;
    throw error;
  }

  return data;
}

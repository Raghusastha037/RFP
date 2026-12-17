const API_BASE = import.meta.env.VITE_API_BASE || '/api';

/**
 * Authenticate with email and password; relies on HttpOnly cookie set by backend.
 */
export async function login(email, password) {
  const response = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.detail || 'Invalid email or password.');
  }
  return data;
}

/**
 * Clear the current session cookie on the backend.
 */
export async function logout() {
  await fetch(`${API_BASE}/auth/logout`, {
    method: 'POST',
    credentials: 'include',
  });
}

/**
 * Fetch the currently authenticated user, or null when unauthenticated.
 */
export async function fetchCurrentUser() {
  const response = await fetch(`${API_BASE}/auth/me`, {
    credentials: 'include',
    cache: 'no-store',
  });
  if (!response.ok) {
    return null;
  }
  return response.json();
}

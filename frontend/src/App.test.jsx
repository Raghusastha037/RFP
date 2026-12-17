import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from './App.jsx';

function renderAt(initialPath) {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <AppRoutes />
    </MemoryRouter>
  );
}

describe('Task 2 authentication and navigation', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('redirects logged-out users to /login', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 401,
      json: async () => ({ detail: 'Not authenticated' }),
    });

    renderAt('/rfps');

    expect(await screen.findByText('Sign in to Signal78')).toBeInTheDocument();
  });

  it('toggles password visibility with the show/hide button', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 401,
      json: async () => ({}),
    });

    renderAt('/login');

    const pwInput = await screen.findByLabelText('Password');
    expect(pwInput).toHaveAttribute('type', 'password');

    fireEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(pwInput).toHaveAttribute('type', 'text');

    fireEvent.click(screen.getByRole('button', { name: 'Hide password' }));
    expect(pwInput).toHaveAttribute('type', 'password');
  });

  it('shows validation error when fields are empty and API error on wrong credentials', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch');
    fetchMock.mockResolvedValueOnce({ ok: false, status: 401, json: async () => ({}) });

    renderAt('/login');
    await screen.findByText('Sign in to Signal78');

    fireEvent.click(screen.getByRole('button', { name: /Sign In/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Enter your email and password.');

    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 401,
      json: async () => ({ detail: 'Invalid email or password.' }),
    });

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'admin@sedin.example' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'wrong' } });
    fireEvent.click(screen.getByRole('button', { name: /Sign In/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password.');
  });

  it('signs in, navigates top bar links, shows Backend is up/down, and logs out', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch');
    // 1. Initial /auth/me -> unauthenticated
    fetchMock.mockResolvedValueOnce({ ok: false, status: 401, json: async () => ({}) });
    // 2. POST /auth/login -> success
    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ id: 1, name: 'Admin User', email: 'admin@sedin.example', role: 'admin' }),
    });
    // 3. GET /health on RFPs page -> ok
    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ status: 'ok' }),
    });
    // 4. POST /auth/logout -> ok
    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ status: 'ok' }),
    });

    renderAt('/login');
    await screen.findByText('Sign in to Signal78');

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'admin@sedin.example' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'admin123' } });
    fireEvent.click(screen.getByRole('button', { name: /Sign In/i }));

    expect(await screen.findByRole('heading', { name: 'RFPs' })).toBeInTheDocument();
    expect(screen.getByText('Admin User')).toBeInTheDocument();
    expect(await screen.findByText('Backend is up')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: 'Brain' }));
    expect(await screen.findByRole('heading', { name: 'Brain' })).toBeInTheDocument();
    expect(screen.getByText('Coming soon')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: 'Files' }));
    expect(await screen.findByRole('heading', { name: 'Files' })).toBeInTheDocument();
    expect(screen.getByText('Coming soon')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Log out' }));
    await waitFor(() => {
      expect(screen.getByText('Sign in to Signal78')).toBeInTheDocument();
    });
  });

  it('shows Backend is down when /health fails on RFPs page', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch');
    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ id: 1, name: 'Admin User', email: 'admin@sedin.example', role: 'admin' }),
    });
    fetchMock.mockRejectedValueOnce(new Error('Network error'));

    renderAt('/rfps');
    expect(await screen.findByText('Backend is down')).toBeInTheDocument();
  });
});

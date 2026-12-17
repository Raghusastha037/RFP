import { render, screen } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import App from './App.jsx';

describe('App health status', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('shows "Backend is up" when /health returns ok', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({ status: 'ok' }),
    });

    render(<App />);

    expect(await screen.findByText('Backend is up')).toBeInTheDocument();
  });

  it('shows "Backend is down" when /health returns non-ok status', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: false,
      json: async () => ({}),
    });

    render(<App />);

    expect(await screen.findByText('Backend is down')).toBeInTheDocument();
  });

  it('shows "Backend is down" when /health request fails', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('Network error'));

    render(<App />);

    expect(await screen.findByText('Backend is down')).toBeInTheDocument();
  });
});

const API_BASE = import.meta.env.VITE_API_BASE || '/api';

/**
 * Call backend /health and return true when the service responds with status "ok".
 */
export async function checkBackendHealth() {
  try {
    const response = await fetch(`${API_BASE}/health`);
    if (!response.ok) {
      return false;
    }
    const data = await response.json();
    return data?.status === 'ok';
  } catch {
    return false;
  }
}

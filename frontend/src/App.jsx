import { useEffect, useState } from 'react';
import { checkBackendHealth } from './api/health';

export default function App() {
  const [status, setStatus] = useState('checking');

  useEffect(() => {
    let active = true;
    checkBackendHealth().then((isUp) => {
      if (active) {
        setStatus(isUp ? 'up' : 'down');
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <main>
      <section className="card glass">
        <h1>Signal78 RFP Module</h1>
        {status === 'checking' && <p className="sub">Checking backend...</p>}
        {status === 'up' && (
          <p className="badge b-teal" style={{ marginTop: 12 }}>
            <i />
            Backend is up
          </p>
        )}
        {status === 'down' && (
          <p className="badge b-red" style={{ marginTop: 12 }}>
            <i />
            Backend is down
          </p>
        )}
      </section>
    </main>
  );
}

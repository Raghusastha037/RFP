import { useEffect, useState } from 'react';
import { checkBackendHealth } from '../api/health';

export default function ComingSoonPage({ eyebrow, title, showHealth = false }) {
  const [status, setStatus] = useState(showHealth ? 'checking' : null);

  useEffect(() => {
    if (!showHealth) {
      return;
    }
    let active = true;
    checkBackendHealth().then((isUp) => {
      if (active) {
        setStatus(isUp ? 'up' : 'down');
      }
    });
    return () => {
      active = false;
    };
  }, [showHealth]);

  return (
    <section className="card glass">
      <p className="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      <p className="sub">Coming soon</p>
      {status === 'up' && (
        <p className="badge b-teal" style={{ marginTop: 14 }}>
          <i />
          Backend is up
        </p>
      )}
      {status === 'down' && (
        <p className="badge b-red" style={{ marginTop: 14 }}>
          <i />
          Backend is down
        </p>
      )}
    </section>
  );
}

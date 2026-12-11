import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';

export function LoadingState({ message = 'Loading data from server...' }) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const isWaking = elapsed >= 3;
  const pct = Math.min(95, Math.round((elapsed / 50) * 100));

  return (
    <div className="loading-box" role="status" aria-live="polite">
      <Loader2 size={28} className="spin" />
      <p>{isWaking ? 'Connecting to server... Please stay on!' : message}</p>
      {isWaking && (
        <div className="wakeup-inline">
          <div className="progress-track" style={{ maxWidth: 280, margin: '4px auto' }}>
            <div className="progress-fill" style={{ width: `${pct}%`, transition: 'width 0.5s ease' }} />
          </div>
          <span className="wakeup-sub">
            Server is waking up ({elapsed}s / ~50s est.)
          </span>
        </div>
      )}
    </div>
  );
}

export function SkeletonGrid({ count = 3 }) {
  return (
    <div className="card-grid">
      {Array.from({ length: count }).map((_, idx) => (
        <div className="card skeleton-card" key={idx}>
          <div className="skeleton-line w-60" />
          <div className="skeleton-line w-40" />
          <div className="skeleton-line w-100" />
          <div className="skeleton-line w-80" />
        </div>
      ))}
    </div>
  );
}

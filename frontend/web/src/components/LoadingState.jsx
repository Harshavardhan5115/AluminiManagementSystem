import React from 'react';
import { Loader2 } from 'lucide-react';

export function LoadingState({ message = 'Loading data from server...' }) {
  return (
    <div className="loading-box" role="status" aria-live="polite">
      <Loader2 size={28} className="spin" />
      <p>{message}</p>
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

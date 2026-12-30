'use client';

import React, { useEffect, useState, useMemo } from 'react';

// Adjust this single number to make the snowfall denser or lighter
const FLAKE_COUNT = 50;

const COLORS = ['#0F4C5C', '#10B981', '#E09F3E'];
const KINDS = ['snowflake', 'star', 'ornament'] as const;

function isChristmasSeason(date: Date): boolean {
  const month = date.getMonth(); // 0 = Jan, 11 = Dec
  const day = date.getDate();
  return (month === 11 && day >= 10) || (month === 0 && day <= 2);
}

export function FestiveOverlay() {
  const [active, setActive] = useState(false);

  useEffect(() => {
    setActive(isChristmasSeason(new Date()));
  }, []);

  const flakes = useMemo(() => {
    return Array.from({ length: FLAKE_COUNT }, (_, i) => ({
      id: i,
      left: `${((i * 37) % 98) + 1}%`,
      size: 10 + (i % 9), // 10px to 18px
      duration: `${9 + (i % 7)}s`, // 9s to 15s
      delay: `${(i * 0.45) % 8}s`,
      kind: KINDS[i % KINDS.length],
      color: COLORS[i % COLORS.length],
    }));
  }, []);

  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-40 pointer-events-none overflow-hidden"
    >
      {flakes.map((flake) => (
        <div
          key={flake.id}
          style={{
            left: flake.left,
            width: flake.size,
            height: flake.size,
            animationDuration: flake.duration,
            animationDelay: flake.delay,
            color: flake.color,
          }}
          className="absolute -top-6 opacity-0 animate-klinrug-fall"
        >
          {flake.kind === 'snowflake' && (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path
                d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07"
                strokeLinecap="round"
              />
            </svg>
          )}
          {flake.kind === 'star' && (
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2l2.4 7.2H22l-6 4.8 2.3 7.2L12 16.8l-6.3 4.4L8 14 2 9.2h7.6L12 2z" />
            </svg>
          )}
          {flake.kind === 'ornament' && (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <circle cx="12" cy="14" r="7" fill="currentColor" fillOpacity="0.25" />
              <path d="M10 4h4v3h-4z" />
            </svg>
          )}
        </div>
      ))}
    </div>
  );
}

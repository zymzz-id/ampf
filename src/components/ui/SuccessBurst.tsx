'use client';

import { useEffect, useState } from 'react';

const COLORS = ['#FFD60A', '#FFE45C', '#34C759', '#30D158', '#FFFFFF'];
const COUNT = 18;

interface Particle {
  id: number;
  x: number;
  delay: number;
  duration: number;
  color: string;
  size: number;
  drift: number;
}

/** One-shot confetti burst rendered when premium activation succeeds. */
export function SuccessBurst() {
  const [particles, setParticles] = useState<Particle[] | null>(null);

  useEffect(() => {
    const list: Particle[] = Array.from({ length: COUNT }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      delay: Math.random() * 0.35,
      duration: 1.6 + Math.random() * 0.9,
      color: COLORS[i % COLORS.length],
      size: 6 + Math.random() * 6,
      drift: (Math.random() - 0.5) * 140,
    }));
    setParticles(list);
    const t = setTimeout(() => setParticles(null), 2800);
    return () => clearTimeout(t);
  }, []);

  if (!particles) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-40 h-64 overflow-hidden"
    >
      {particles.map((p) => (
        <span
          key={p.id}
          className="confetti-particle absolute rounded-[2px]"
          style={{
            left: `${p.x}%`,
            width: p.size,
            height: p.size * 0.55,
            background: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            ['--drift' as string]: `${p.drift}px`,
          }}
        />
      ))}
    </div>
  );
}

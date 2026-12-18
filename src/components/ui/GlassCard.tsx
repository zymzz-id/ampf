import type { ReactNode } from 'react';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
}

export function GlassCard({ children, className = '' }: GlassCardProps) {
  return (
    <section
      className={`glass-surface rounded-[28px] p-5 sm:p-7 lg:p-9 ${className}`}
    >
      {children}
    </section>
  );
}

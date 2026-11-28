import React from 'react';
import { cn } from '@/lib/utils';
import type { RecommendationSource } from '@/types/breathewise';

export function Card({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-[#163C35]/10 bg-white p-5 shadow-[0_1px_2px_rgba(22,60,53,0.04)]',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function Badge({
  variant = 'neutral',
  className,
  children,
}: {
  variant?: 'forest' | 'air' | 'amber' | 'neutral' | 'outline';
  className?: string;
  children: React.ReactNode;
}) {
  const styles = {
    forest: 'bg-[#163C35] text-[#F2F4EC] border-transparent',
    air: 'bg-[#C9E7D7] text-[#163C35] border-[#163C35]/15',
    amber: 'bg-[#F5D8B7] text-[#1E2522] border-[#1E2522]/15',
    neutral: 'bg-[#F2F4EC] text-[#1E2522] border-[#163C35]/12',
    outline: 'bg-transparent text-[#7D8781] border-[#7D8781]/30',
  }[variant];

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        styles,
        className
      )}
    >
      {children}
    </span>
  );
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline';
  size?: 'sm' | 'md' | 'lg';
}) {
  const variants = {
    primary: 'bg-[#163C35] text-[#F2F4EC] hover:bg-[#1E4C43] disabled:opacity-50',
    secondary: 'bg-[#C9E7D7] text-[#163C35] hover:bg-[#b8dec9] disabled:opacity-50',
    outline: 'border border-[#163C35]/20 bg-white text-[#1E2522] hover:bg-[#F2F4EC] disabled:opacity-50',
    ghost: 'bg-transparent text-[#1E2522] hover:bg-[#163C35]/8 disabled:opacity-50',
  }[variant];

  const sizes = {
    sm: 'h-8 px-3 text-xs rounded-lg',
    md: 'h-10 px-4 text-sm rounded-xl',
    lg: 'h-11 px-5 text-sm rounded-xl',
  }[size];

  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163C35] focus-visible:ring-offset-2 disabled:cursor-not-allowed',
        variants,
        sizes,
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function SourceTag({ source }: { source: RecommendationSource }) {
  const label =
    source === 'ai_personalized'
      ? 'AI-personalized'
      : source === 'environmentally_informed'
        ? 'Environmentally informed'
        : 'Rules-based';

  return (
    <span className="inline-flex items-center rounded-md bg-[#F2F4EC] px-2 py-0.5 text-[11px] font-medium text-[#7D8781]">
      {label}
    </span>
  );
}

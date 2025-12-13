import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  variant?: 'default' | 'highlight' | 'dark';
  className?: string;
  noPadding?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({ 
  children, 
  className, 
  variant = 'default', 
  noPadding = false,
  ...props 
}) => {
  const baseStyles = "relative overflow-hidden rounded-3xl backdrop-blur-xl transition-all duration-300 border border-white/10 dark:border-white/5 shadow-lg";
  
  const variants = {
    default: "bg-white/40 dark:bg-black/40 hover:bg-white/50 dark:hover:bg-black/50",
    highlight: "bg-emerald-500/10 dark:bg-emerald-500/20 border-emerald-500/30",
    dark: "bg-black/60 dark:bg-black/80"
  };

  return (
    <div 
      className={twMerge(
        baseStyles, 
        variants[variant], 
        noPadding ? 'p-0' : 'p-6',
        className
      )} 
      {...props}
    >
      {/* Glossy reflection effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent pointer-events-none opacity-50" />
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
};
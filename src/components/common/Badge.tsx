import React from 'react';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'accent' | 'warning' | 'danger' | 'subtle';
  size?: 'sm' | 'md';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  size = 'md',
  className = '',
}) => {
  const variants = {
    default: 'bg-theme-subtle text-theme-text-secondary border-theme-border',
    accent: 'bg-theme-accent-surface text-theme-accent border-theme-accent-subtle',
    warning: 'bg-theme-warning-surface text-theme-warning border-transparent',
    danger: 'bg-theme-danger-surface text-theme-danger border-transparent',
    subtle: 'bg-transparent text-theme-text-muted border-theme-border-subtle',
  };

  const sizes = {
    sm: 'text-[11px] px-2 py-0.5 rounded-md font-medium',
    md: 'text-xs px-2.5 py-1 rounded-full font-medium',
  };

  return (
    <span
      className={`inline-flex items-center border ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {children}
    </span>
  );
};

import React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'subtle' | 'danger';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = '', variant = 'secondary', size = 'md', isLoading = false, children, disabled, ...props }, ref) => {
    const baseStyles =
      'inline-flex items-center justify-center font-medium transition-colors duration-150 rounded-lg select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent disabled:opacity-50 disabled:cursor-not-allowed';

    const variants = {
      primary:
        'bg-theme-accent text-white hover:bg-theme-accent-hover active:opacity-90 shadow-sm border border-transparent',
      secondary:
        'bg-theme-surface text-theme-text-primary border border-theme-border hover:bg-theme-subtle hover:border-theme-border-subtle active:bg-theme-subtle shadow-sm',
      ghost:
        'bg-transparent text-theme-text-secondary hover:text-theme-text-primary hover:bg-theme-subtle',
      subtle:
        'bg-theme-subtle text-theme-text-primary hover:bg-theme-surface border border-transparent',
      danger:
        'bg-theme-danger-surface text-theme-danger hover:bg-theme-danger hover:text-white border border-transparent',
    };

    const sizes = {
      sm: 'text-xs px-2.5 py-1.5 gap-1.5',
      md: 'text-sm px-3.5 py-2 gap-2',
      lg: 'text-base px-5 py-2.5 gap-2.5',
      icon: 'p-2 text-theme-text-secondary hover:text-theme-text-primary',
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
        {...props}
      >
        {isLoading ? (
          <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-1.5" />
        ) : null}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';

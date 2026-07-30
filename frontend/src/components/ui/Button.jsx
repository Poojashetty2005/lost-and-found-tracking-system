import { forwardRef } from 'react';
import clsx from 'clsx';

const variantClass = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  ghost: 'btn-ghost',
  danger: 'btn bg-lost text-white hover:bg-lost/90 shadow-lg shadow-lost/20 hover:-translate-y-0.5',
};

const Button = forwardRef(
  ({ variant = 'primary', className, isLoading, children, disabled, ...props }, ref) => (
    <button ref={ref} className={clsx(variantClass[variant], className)} disabled={disabled || isLoading} {...props}>
      {isLoading && (
        <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
        </svg>
      )}
      {children}
    </button>
  )
);

Button.displayName = 'Button';
export default Button;

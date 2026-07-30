import { forwardRef } from 'react';
import clsx from 'clsx';

export const Field = ({ label, error, children, hint }) => (
  <div className="space-y-1.5">
    {label && <label className="text-sm font-medium text-ink/80 dark:text-white/80">{label}</label>}
    {children}
    {hint && !error && <p className="text-xs text-ink-soft">{hint}</p>}
    {error && <p className="text-xs font-medium text-lost">{error}</p>}
  </div>
);

export const Input = forwardRef(({ className, error, ...props }, ref) => (
  <input
    ref={ref}
    className={clsx('input-field', error && 'border-lost focus:border-lost focus:ring-lost/10', className)}
    {...props}
  />
));
Input.displayName = 'Input';

export const Textarea = forwardRef(({ className, error, rows = 4, ...props }, ref) => (
  <textarea
    ref={ref}
    rows={rows}
    className={clsx('input-field resize-none', error && 'border-lost focus:border-lost focus:ring-lost/10', className)}
    {...props}
  />
));
Textarea.displayName = 'Textarea';

export const Select = forwardRef(({ className, error, children, ...props }, ref) => (
  <select
    ref={ref}
    className={clsx('input-field appearance-none cursor-pointer', error && 'border-lost', className)}
    {...props}
  >
    {children}
  </select>
));
Select.displayName = 'Select';

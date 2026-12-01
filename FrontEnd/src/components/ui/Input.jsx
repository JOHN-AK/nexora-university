import React, { forwardRef } from 'react';
import clsx from 'clsx';

/**
 * Premium Input Component
 * Clean, accessible form input with focus states and error handling
 */
export const Input = forwardRef(({
  label,
  error,
  icon: Icon,
  className = '',
  id,
  ...props
}, ref) => {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-semibold tracking-wider text-slate-700 uppercase mb-1.5">
          {label}
        </label>
      )}
      <div className="relative rounded-xl shadow-sm">
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Icon className="w-4 h-4" />
          </div>
        )}
        <input
          ref={ref}
          id={inputId}
          className={clsx(
            'block w-full rounded-xl text-sm bg-white border transition-all duration-200',
            'placeholder:text-slate-400 focus:outline-none focus:ring-2',
            Icon ? 'pl-10 pr-4 py-2.5' : 'px-4 py-2.5',
            error
              ? 'border-rose-300 text-rose-900 focus:border-rose-500 focus:ring-rose-500/20'
              : 'border-slate-200 text-slate-900 hover:border-slate-300 focus:border-blue-600 focus:ring-blue-600/20 shadow-sm',
            className
          )}
          {...props}
        />
      </div>
      {error && (
        <p className="mt-1.5 text-xs font-medium text-rose-600 flex items-center gap-1">
          <span>{error}</span>
        </p>
      )}
    </div>
  );
});

Input.displayName = 'Input';

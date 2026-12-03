import * as React from 'react';
import { useId } from 'react';
import { WarningCircleIcon } from '@phosphor-icons/react/dist/ssr';

import { cn } from '@/lib/utils';

export const fieldControlClasses =
  'flex w-full min-w-0 rounded-[var(--radius-control)] border border-input bg-surface/70 px-3.5 text-base text-foreground shadow-[inset_0_1px_2px_rgb(15_23_42/0.04)] transition-[border-color,box-shadow,background-color] duration-200 outline-none placeholder:text-subtle-foreground hover:border-foreground/25 focus-visible:border-ring focus-visible:ring-4 focus-visible:ring-ring/15 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-danger aria-invalid:focus-visible:ring-danger/15 sm:text-sm';

export interface FieldMessageProps {
  id?: string;
  error?: string;
  helperText?: string;
}

export function FieldMessage({ id, error, helperText }: FieldMessageProps) {
  if (error) {
    return (
      <p
        id={id ? `${id}-error` : undefined}
        role='alert'
        className='flex items-center gap-1.5 text-sm text-danger'
      >
        <WarningCircleIcon className='size-4 shrink-0' weight='bold' />
        {error}
      </p>
    );
  }

  if (helperText) {
    return (
      <p
        id={id ? `${id}-helper` : undefined}
        className='text-sm text-muted-foreground'
      >
        {helperText}
      </p>
    );
  }

  return null;
}

export function FieldLabel({
  htmlFor,
  required,
  children,
  className,
}: {
  htmlFor?: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className={cn('block text-sm font-medium text-foreground', className)}
    >
      {children}
      {required && (
        <span className='ml-0.5 text-danger' aria-hidden='true'>
          *
        </span>
      )}
    </label>
  );
}

export interface InputProps extends React.ComponentProps<'input'> {
  label?: string;
  error?: string;
  helperText?: string;
  leadingIcon?: React.ReactNode;
}

function Input({
  className,
  type,
  label,
  error,
  helperText,
  leadingIcon,
  id,
  required,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const describedBy = error
    ? `${inputId}-error`
    : helperText
      ? `${inputId}-helper`
      : undefined;

  const input = (
    <div className='relative'>
      {leadingIcon && (
        <span className='pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-subtle-foreground [&_svg]:size-4'>
          {leadingIcon}
        </span>
      )}
      <input
        id={inputId}
        type={type}
        data-slot='input'
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          fieldControlClasses,
          'h-11 appearance-none',
          leadingIcon && 'pl-10',
          className
        )}
        {...props}
      />
    </div>
  );

  if (!label && !error && !helperText) {
    return input;
  }

  return (
    <div className='space-y-1.5'>
      {label && (
        <FieldLabel htmlFor={inputId} required={required}>
          {label}
        </FieldLabel>
      )}
      {input}
      <FieldMessage id={inputId} error={error} helperText={helperText} />
    </div>
  );
}

export { Input };

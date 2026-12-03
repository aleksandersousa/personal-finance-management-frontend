'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

export interface SwitchFieldProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  className?: string;
}

export function SwitchField({
  checked,
  onCheckedChange,
  label,
  description,
  icon,
  disabled,
  className,
}: SwitchFieldProps) {
  const id = React.useId();

  return (
    <button
      type='button'
      role='switch'
      id={id}
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        'flex w-full items-center gap-3 rounded-[var(--radius-control)] border border-border bg-surface/50 px-3.5 py-3 text-left transition-colors hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-50',
        className
      )}
    >
      {icon && (
        <span className='flex size-8 shrink-0 items-center justify-center rounded-lg bg-surface-muted text-muted-foreground [&_svg]:size-4'>
          {icon}
        </span>
      )}
      <span className='min-w-0 flex-1'>
        <span className='block text-sm font-medium text-foreground'>
          {label}
        </span>
        {description && (
          <span className='block text-xs text-muted-foreground'>
            {description}
          </span>
        )}
      </span>
      <span
        aria-hidden='true'
        className={cn(
          'relative inline-flex h-6 w-10 shrink-0 items-center rounded-full transition-colors duration-200',
          checked ? 'bg-primary' : 'bg-foreground/15'
        )}
      >
        <span
          className={cn(
            'inline-block size-5 rounded-full bg-white shadow-sm transition-transform duration-200 ease-out',
            checked ? 'translate-x-[1.125rem]' : 'translate-x-0.5'
          )}
        />
      </span>
    </button>
  );
}

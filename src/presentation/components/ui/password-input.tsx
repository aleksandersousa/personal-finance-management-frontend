'use client';

import React, { useId, useState } from 'react';
import { EyeIcon, EyeSlashIcon } from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import { FieldLabel, FieldMessage, fieldControlClasses } from './input';

export interface PasswordInputProps
  extends Omit<React.ComponentProps<'input'>, 'type'> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const PasswordInput: React.FC<PasswordInputProps> = ({
  label,
  error,
  helperText,
  id,
  required,
  className,
  ...props
}) => {
  const generatedId = useId();
  const inputId = id || generatedId;
  const [visible, setVisible] = useState(false);
  const describedBy = error
    ? `${inputId}-error`
    : helperText
      ? `${inputId}-helper`
      : undefined;

  return (
    <div className='space-y-1.5'>
      {label && (
        <FieldLabel htmlFor={inputId} required={required}>
          {label}
        </FieldLabel>
      )}
      <div className='relative'>
        <input
          id={inputId}
          type={visible ? 'text' : 'password'}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(fieldControlClasses, 'h-11 pr-11', className)}
          {...props}
        />
        <button
          type='button'
          onClick={() => setVisible(v => !v)}
          aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}
          aria-pressed={visible}
          className='absolute inset-y-0 right-1 my-auto flex size-9 items-center justify-center rounded-lg text-subtle-foreground transition-colors hover:text-foreground'
        >
          {visible ? (
            <EyeSlashIcon className='size-4' weight='bold' />
          ) : (
            <EyeIcon className='size-4' weight='bold' />
          )}
        </button>
      </div>
      <FieldMessage id={inputId} error={error} helperText={helperText} />
    </div>
  );
};

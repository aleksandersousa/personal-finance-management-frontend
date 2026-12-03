import React from 'react';
import { cn } from '@/lib/utils';

export interface AuthCardProps {
  icon?: React.ReactNode;
  iconTone?: 'primary' | 'success' | 'danger' | 'warning';
  title: string;
  description?: React.ReactNode;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}

const iconToneClasses = {
  primary: 'bg-primary-soft text-primary',
  success: 'bg-success-soft text-success',
  danger: 'bg-danger-soft text-danger',
  warning: 'bg-warning-soft text-warning',
};

export const AuthCard: React.FC<AuthCardProps> = ({
  icon,
  iconTone = 'primary',
  title,
  description,
  children,
  footer,
  className,
}) => (
  <div className={cn('w-full animate-fade-up', className)}>
    <div className='glass rounded-[var(--radius-sheet)] p-6 sm:p-8'>
      <div className='mb-6 space-y-1.5'>
        {icon && (
          <span
            className={cn(
              'mb-4 flex size-12 items-center justify-center rounded-2xl [&_svg]:size-6',
              iconToneClasses[iconTone]
            )}
          >
            {icon}
          </span>
        )}
        <h1 className='text-2xl font-semibold tracking-tight text-foreground'>
          {title}
        </h1>
        {description && (
          <p className='text-sm text-muted-foreground'>{description}</p>
        )}
      </div>
      {children}
    </div>
    {footer && (
      <div className='mt-6 text-center text-sm text-muted-foreground'>
        {footer}
      </div>
    )}
  </div>
);

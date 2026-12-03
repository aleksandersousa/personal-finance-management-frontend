import React from 'react';
import { cn } from '@/lib/utils';

export interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  tone?: 'neutral' | 'success' | 'danger';
  className?: string;
}

const toneClasses = {
  neutral: 'bg-surface-muted text-muted-foreground',
  success: 'bg-success-soft text-success',
  danger: 'bg-danger-soft text-danger',
};

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
  tone = 'neutral',
  className,
}) => (
  <div
    className={cn(
      'flex flex-col items-center justify-center px-6 py-12 text-center',
      className
    )}
  >
    <div
      className={cn(
        'mb-4 flex size-12 items-center justify-center rounded-2xl [&_svg]:size-6',
        toneClasses[tone]
      )}
    >
      {icon}
    </div>
    <h3 className='text-base font-semibold text-foreground'>{title}</h3>
    {description && (
      <p className='mt-1 max-w-sm text-sm text-muted-foreground'>
        {description}
      </p>
    )}
    {action && <div className='mt-5'>{action}</div>}
  </div>
);

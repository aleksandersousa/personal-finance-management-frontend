import React from 'react';
import {
  CheckCircleIcon,
  InfoIcon,
  WarningCircleIcon,
  WarningIcon,
} from '@phosphor-icons/react/dist/ssr';
import { cn } from '@/lib/utils';

type AlertTone = 'danger' | 'warning' | 'success' | 'info';

const toneClasses: Record<AlertTone, string> = {
  danger: 'bg-danger-soft text-danger',
  warning: 'bg-warning-soft text-warning',
  success: 'bg-success-soft text-success',
  info: 'bg-primary-soft text-primary',
};

const toneIcons: Record<AlertTone, React.ReactNode> = {
  danger: <WarningCircleIcon weight='bold' />,
  warning: <WarningIcon weight='bold' />,
  success: <CheckCircleIcon weight='bold' />,
  info: <InfoIcon weight='bold' />,
};

export interface AlertProps {
  tone?: AlertTone;
  title?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}

export const Alert: React.FC<AlertProps> = ({
  tone = 'info',
  title,
  icon,
  action,
  children,
  className,
}) => (
  <div
    role={tone === 'danger' || tone === 'warning' ? 'alert' : 'status'}
    className={cn(
      'flex items-start gap-3 rounded-2xl px-4 py-3 text-sm',
      toneClasses[tone],
      className
    )}
  >
    <span className='mt-0.5 shrink-0 [&_svg]:size-4'>
      {icon ?? toneIcons[tone]}
    </span>
    <div className='min-w-0 flex-1 space-y-0.5'>
      {title && <p className='font-semibold'>{title}</p>}
      {children && <div className={cn(title && 'opacity-90')}>{children}</div>}
      {action && <div className='pt-2'>{action}</div>}
    </div>
  </div>
);

import React from 'react';
import { CircleNotchIcon } from '@phosphor-icons/react/dist/ssr';
import { cn } from '@/lib/utils';
import { Card } from './card';

interface LoadingProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  text?: string;
  fullScreen?: boolean;
}

const sizeClasses = {
  sm: 'size-4',
  md: 'size-6',
  lg: 'size-8',
  xl: 'size-10',
};

export const Loading: React.FC<LoadingProps> = ({
  size = 'md',
  className,
  text,
  fullScreen = false,
}) => {
  const content = (
    <div
      role='status'
      className={cn(
        'flex flex-col items-center justify-center gap-3',
        className
      )}
    >
      <CircleNotchIcon
        className={cn('animate-spin text-primary', sizeClasses[size])}
        weight='bold'
      />
      {text ? (
        <p className='text-sm text-muted-foreground'>{text}</p>
      ) : (
        <span className='sr-only'>Carregando</span>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className='fixed inset-0 z-[300] flex items-center justify-center bg-overlay backdrop-blur-sm'>
        {content}
      </div>
    );
  }

  return content;
};

export const PageLoading: React.FC<{ text?: string }> = ({
  text = 'Carregando...',
}) => (
  <div className='flex min-h-[60dvh] items-center justify-center'>
    <Loading size='lg' text={text} />
  </div>
);

export const Skeleton: React.FC<{ className?: string }> = ({ className }) => (
  <div
    aria-hidden='true'
    className={cn('animate-pulse rounded-xl bg-foreground/[0.06]', className)}
  />
);

export const ListPageSkeleton: React.FC<{
  rows?: number;
  withFilters?: boolean;
  className?: string;
}> = ({ rows = 8, withFilters = true, className }) => (
  <div
    className={cn('space-y-5', className)}
    aria-busy='true'
    aria-label='Carregando'
  >
    <div className='flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between'>
      <div className='space-y-2'>
        <Skeleton className='h-8 w-40' />
        <Skeleton className='h-4 w-32' />
      </div>
      <Skeleton className='h-11 w-48' />
    </div>
    {withFilters && (
      <div className='flex flex-col gap-3 sm:flex-row'>
        <Skeleton className='h-11 flex-1' />
        <Skeleton className='h-11 w-72' />
      </div>
    )}
    <Card className='space-y-1 p-3'>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className='flex items-center gap-3 px-3 py-3'>
          <Skeleton className='size-7 rounded-full' />
          <div className='flex-1 space-y-1.5'>
            <Skeleton className='h-4 w-1/2' />
            <Skeleton className='h-3 w-1/3' />
          </div>
          <Skeleton className='h-4 w-20' />
        </div>
      ))}
    </Card>
  </div>
);

export const FormPageSkeleton: React.FC = () => (
  <div
    className='mx-auto max-w-xl space-y-5'
    aria-busy='true'
    aria-label='Carregando'
  >
    <Skeleton className='h-4 w-24' />
    <Skeleton className='h-8 w-48' />
    <Card className='space-y-6 p-6'>
      <Skeleton className='h-11 w-full' />
      <Skeleton className='h-16 w-full rounded-2xl' />
      <Skeleton className='h-11 w-full' />
      <div className='flex flex-wrap gap-2'>
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className='h-9 w-24 rounded-full' />
        ))}
      </div>
      <Skeleton className='h-14 w-full' />
    </Card>
  </div>
);

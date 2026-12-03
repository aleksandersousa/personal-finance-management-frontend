import { Skeleton } from '@/presentation/components';

export default function Loading() {
  return (
    <div
      className='glass w-full space-y-5 rounded-[var(--radius-sheet)] p-6 sm:p-8'
      aria-busy='true'
      aria-label='Carregando'
    >
      <Skeleton className='h-7 w-2/3' />
      <Skeleton className='h-4 w-full' />
      <Skeleton className='h-11 w-full' />
      <Skeleton className='h-11 w-full' />
      <Skeleton className='h-12 w-full' />
    </div>
  );
}

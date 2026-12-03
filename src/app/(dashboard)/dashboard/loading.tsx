import { Card, Skeleton } from '@/presentation/components';

export default function Loading() {
  return (
    <div className='space-y-5' aria-busy='true' aria-label='Carregando'>
      <div className='flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between'>
        <div className='space-y-2'>
          <Skeleton className='h-4 w-24' />
          <Skeleton className='h-8 w-56' />
        </div>
        <Skeleton className='h-11 w-64' />
      </div>

      <Card className='p-6 sm:p-8'>
        <div className='grid gap-8 lg:grid-cols-[1.35fr_1fr]'>
          <div className='space-y-4'>
            <Skeleton className='h-4 w-40' />
            <Skeleton className='h-12 w-64' />
            <Skeleton className='h-4 w-48' />
            <Skeleton className='mt-6 h-2.5 w-full rounded-full' />
            <div className='flex gap-6'>
              <Skeleton className='h-4 w-28' />
              <Skeleton className='h-4 w-28' />
            </div>
          </div>
          <div className='grid grid-cols-2 gap-3'>
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className='h-[4.5rem] rounded-2xl' />
            ))}
          </div>
        </div>
      </Card>

      <div className='grid gap-5 lg:grid-cols-5'>
        <Card className='space-y-3 p-6 lg:col-span-3'>
          <div className='flex justify-between'>
            <Skeleton className='h-5 w-32' />
            <Skeleton className='h-9 w-44' />
          </div>
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className='flex items-center gap-3 py-2'>
              <Skeleton className='size-6 rounded-full' />
              <div className='flex-1 space-y-1.5'>
                <Skeleton className='h-4 w-1/2' />
                <Skeleton className='h-3 w-1/3' />
              </div>
              <Skeleton className='h-4 w-20' />
            </div>
          ))}
        </Card>
        <Card className='space-y-4 p-6 lg:col-span-2'>
          <Skeleton className='h-5 w-40' />
          <Skeleton className='h-3 w-full rounded-full' />
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className='flex items-center gap-3'>
              <Skeleton className='size-2.5 rounded-full' />
              <Skeleton className='h-4 flex-1' />
              <Skeleton className='h-4 w-10' />
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

import { ListPageSkeleton } from '@/presentation/components';

export default function Loading() {
  return (
    <ListPageSkeleton
      withFilters={false}
      rows={5}
      className='mx-auto max-w-3xl'
    />
  );
}

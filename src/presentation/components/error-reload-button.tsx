'use client';

import React from 'react';
import {
  ArrowClockwiseIcon,
  WarningCircleIcon,
} from '@phosphor-icons/react/dist/ssr';
import { Button } from './ui/button';
import { Card } from './ui/card';

export const ErrorReloadButton: React.FC = () => (
  <Button variant='outline' onClick={() => window.location.reload()}>
    <ArrowClockwiseIcon weight='bold' />
    Tentar novamente
  </Button>
);

export const ErrorState: React.FC<{ title: string; description?: string }> = ({
  title,
  description = 'Verifique sua conexão e tente novamente.',
}) => (
  <Card className='mx-auto max-w-lg'>
    <div className='flex flex-col items-center px-6 py-14 text-center'>
      <div className='mb-4 flex size-12 items-center justify-center rounded-2xl bg-danger-soft text-danger'>
        <WarningCircleIcon className='size-6' weight='bold' />
      </div>
      <h2 className='text-lg font-semibold text-foreground'>{title}</h2>
      <p className='mt-1 max-w-sm text-sm text-muted-foreground'>
        {description}
      </p>
      <div className='mt-6'>
        <ErrorReloadButton />
      </div>
    </div>
  </Card>
);

import React from 'react';
import { AiChatContainer } from '@/presentation/components/client';
import { Card } from '@/presentation/components/ui/card';
import { PageHeader } from '@/presentation/components/ui/page-header';

export const AiChatPage: React.FC = () => {
  return (
    <div className='mx-auto flex h-[calc(100dvh-14.5rem)] max-w-3xl flex-col lg:h-[calc(100dvh-6.5rem)]'>
      <PageHeader
        className='mb-4 shrink-0'
        title='Assistente'
        description='Tire dúvidas sobre suas finanças em linguagem natural.'
      />
      <Card className='flex min-h-0 flex-1 flex-col overflow-hidden'>
        <AiChatContainer />
      </Card>
    </div>
  );
};

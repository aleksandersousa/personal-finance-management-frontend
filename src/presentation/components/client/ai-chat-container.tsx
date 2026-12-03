'use client';

import { useState, useTransition, useRef, useEffect } from 'react';
import { ArrowUpIcon, SparkleIcon } from '@phosphor-icons/react';
import { aiChatAction } from '@/presentation/actions';
import { AiChatMessage } from '@/domain/models';
import { cn } from '@/lib/utils';

const SUGGESTIONS = [
  'Quanto gastei este mês?',
  'Quais contas vencem esta semana?',
  'Qual categoria mais pesa no meu orçamento?',
  'Como posso economizar no próximo mês?',
];

export function AiChatContainer() {
  const [messages, setMessages] = useState<AiChatMessage[]>([]);
  const [isPending, startTransition] = useTransition();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'end',
    });
  }, [messages, isPending]);

  const handleSubmit = (question: string) => {
    setMessages(prev => [
      ...prev,
      { role: 'user', content: question, timestamp: new Date() },
    ]);

    startTransition(async () => {
      try {
        const response = await aiChatAction({ question });
        setMessages(prev => [
          ...prev,
          {
            role: 'assistant',
            content: response?.answer ?? '',
            timestamp: new Date(),
          },
        ]);
      } catch (error) {
        console.error(error);
        setMessages(prev => [
          ...prev,
          {
            role: 'assistant',
            content:
              'Não consegui responder agora. Tente novamente em instantes.',
            timestamp: new Date(),
          },
        ]);
      }
    });
  };

  return (
    <div className='flex min-h-0 flex-1 flex-col'>
      <div
        className='min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6'
        aria-live='polite'
      >
        {messages.length === 0 ? (
          <div className='flex h-full flex-col items-center justify-center text-center'>
            <span className='mb-4 flex size-12 items-center justify-center rounded-2xl bg-primary-soft text-primary'>
              <SparkleIcon className='size-6' weight='fill' />
            </span>
            <h2 className='text-base font-semibold text-foreground'>
              Pergunte sobre suas finanças
            </h2>
            <p className='mt-1 max-w-sm text-sm text-muted-foreground'>
              Respostas baseadas nas suas transações e categorias.
            </p>
            <div className='mt-6 flex max-w-lg flex-wrap justify-center gap-2'>
              {SUGGESTIONS.map(suggestion => (
                <button
                  key={suggestion}
                  type='button'
                  onClick={() => handleSubmit(suggestion)}
                  className='rounded-full border border-border bg-surface/60 px-3.5 py-2 text-sm text-foreground transition-colors hover:bg-surface-muted'
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className='space-y-4'>
            {messages.map((message, index) => {
              const isUser = message.role === 'user';
              return (
                <div
                  key={index}
                  className={cn(
                    'flex animate-fade-up',
                    isUser ? 'justify-end' : 'justify-start'
                  )}
                >
                  <div
                    className={cn(
                      'max-w-[85%] rounded-2xl px-4 py-2.5 sm:max-w-[70%]',
                      isUser
                        ? 'rounded-br-md bg-primary text-primary-foreground'
                        : 'rounded-bl-md bg-surface-muted text-foreground'
                    )}
                  >
                    <p className='whitespace-pre-wrap text-sm leading-relaxed'>
                      {message.content}
                    </p>
                    <p
                      className={cn(
                        'mt-1 text-right text-[0.6875rem]',
                        isUser
                          ? 'text-primary-foreground/70'
                          : 'text-subtle-foreground'
                      )}
                    >
                      {message.timestamp.toLocaleTimeString('pt-BR', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                </div>
              );
            })}
            {isPending && (
              <div className='flex justify-start' role='status'>
                <div className='flex items-center gap-1 rounded-2xl rounded-bl-md bg-surface-muted px-4 py-3.5'>
                  {[0, 150, 300].map(delay => (
                    <span
                      key={delay}
                      className='size-1.5 animate-bounce rounded-full bg-subtle-foreground'
                      style={{ animationDelay: `${delay}ms` }}
                    />
                  ))}
                  <span className='sr-only'>Pensando...</span>
                </div>
              </div>
            )}
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className='shrink-0 border-t border-border p-3 sm:p-4'>
        <AiChatForm onSubmit={handleSubmit} isLoading={isPending} />
      </div>
    </div>
  );
}

interface AiChatFormProps {
  onSubmit: (question: string) => void;
  isLoading: boolean;
}

function AiChatForm({ onSubmit, isLoading }: AiChatFormProps) {
  const [question, setQuestion] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (question.trim() && !isLoading) {
      onSubmit(question.trim());
      setQuestion('');
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className='flex items-center gap-2 rounded-[var(--radius-control)] border border-input bg-surface/70 py-1.5 pl-4 pr-1.5 transition-[border-color,box-shadow] focus-within:border-ring focus-within:ring-4 focus-within:ring-ring/15'
    >
      <input
        type='text'
        value={question}
        onChange={e => setQuestion(e.target.value)}
        placeholder='Pergunte algo sobre seu dinheiro...'
        aria-label='Mensagem'
        className='min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-subtle-foreground sm:text-sm'
      />
      <button
        type='submit'
        disabled={isLoading || !question.trim()}
        className='flex size-9 shrink-0 items-center justify-center rounded-[calc(var(--radius-control)-0.25rem)] bg-primary text-primary-foreground transition-[background-color,opacity] hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-40'
        aria-label='Enviar mensagem'
      >
        <ArrowUpIcon className='size-4' weight='bold' />
      </button>
    </form>
  );
}

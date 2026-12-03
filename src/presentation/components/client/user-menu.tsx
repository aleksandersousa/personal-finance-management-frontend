'use client';

import React from 'react';
import Link from 'next/link';
import { CaretUpDownIcon, GearIcon, SignOutIcon } from '@phosphor-icons/react';
import type { UserModel } from '@/domain/models';
import { logoutAction } from '@/presentation/actions';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';

const initialsOf = (name?: string) =>
  (name ?? '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase())
    .join('') || '?';

export const Avatar: React.FC<{ name?: string; className?: string }> = ({
  name,
  className,
}) => (
  <span
    aria-hidden='true'
    className={cn(
      'flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-semibold text-primary',
      className
    )}
  >
    {initialsOf(name)}
  </span>
);

export const UserMenu: React.FC<{
  user: UserModel | null;
  variant?: 'full' | 'compact';
}> = ({ user, variant = 'full' }) => {
  const handleSignOut = async () => {
    try {
      await logoutAction();
    } catch {
      window.location.href = '/login';
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {variant === 'full' ? (
          <button
            type='button'
            className='flex w-full items-center gap-3 rounded-[var(--radius-control)] p-2 text-left transition-colors hover:bg-surface-muted'
          >
            <Avatar name={user?.name} />
            <span className='min-w-0 flex-1'>
              <span className='block truncate text-sm font-medium text-foreground'>
                {user?.name ?? 'Minha conta'}
              </span>
              <span className='block truncate text-xs text-muted-foreground'>
                {user?.email}
              </span>
            </span>
            <CaretUpDownIcon className='size-4 text-subtle-foreground' />
          </button>
        ) : (
          <button
            type='button'
            aria-label='Abrir menu da conta'
            className='rounded-full transition-opacity hover:opacity-80'
          >
            <Avatar name={user?.name} />
          </button>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align={variant === 'full' ? 'start' : 'end'}
        side={variant === 'full' ? 'top' : 'bottom'}
        className='w-56'
      >
        {variant === 'compact' && user && (
          <>
            <DropdownMenuLabel className='normal-case'>
              <span className='block truncate text-sm font-medium text-foreground'>
                {user.name}
              </span>
              <span className='block truncate'>{user.email}</span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
          </>
        )}
        <DropdownMenuItem asChild>
          <Link href='/settings'>
            <GearIcon />
            Configurações
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem destructive onSelect={handleSignOut}>
          <SignOutIcon />
          Sair
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

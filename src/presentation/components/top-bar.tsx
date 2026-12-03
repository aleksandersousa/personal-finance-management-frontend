'use client';

import React from 'react';
import Link from 'next/link';
import { BellIcon } from '@phosphor-icons/react';
import type { UserModel } from '@/domain/models';
import { Brand } from './navigation-drawer';
import { ThemeToggle } from './client/theme-toggle';
import { UserMenu } from './client/user-menu';

export interface TopBarProps {
  user: UserModel | null;
  attentionCount: number;
}

export const TopBar: React.FC<TopBarProps> = ({ user, attentionCount }) => (
  <header className='sticky top-0 z-30 border-b border-glass-border bg-glass backdrop-blur-xl backdrop-saturate-150 lg:hidden'>
    <div className='flex h-14 items-center justify-between px-4'>
      <Brand />
      <div className='flex items-center gap-1'>
        <Link
          href='/notifications'
          aria-label={
            attentionCount > 0
              ? `Avisos: ${attentionCount} pendentes`
              : 'Avisos'
          }
          className='relative inline-flex size-10 items-center justify-center rounded-[var(--radius-control)] text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground'
        >
          <BellIcon className='size-5' weight='bold' />
          {attentionCount > 0 && (
            <span className='absolute right-2 top-2 size-2.5 rounded-full bg-danger-solid ring-2 ring-background' />
          )}
        </Link>
        <ThemeToggle />
        <UserMenu user={user} variant='compact' />
      </div>
    </div>
  </header>
);

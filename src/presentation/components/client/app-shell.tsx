'use client';

import React from 'react';
import type { UserModel } from '@/domain/models';
import { MobileBottomNav, NavigationDrawer } from '../navigation-drawer';
import { TopBar } from '../top-bar';
import { QuickAddProvider } from './quick-add-provider';

export interface AppShellProps {
  user: UserModel | null;
  attentionCount: number;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  user,
  attentionCount,
  children,
}) => (
  <QuickAddProvider>
    <NavigationDrawer user={user} attentionCount={attentionCount} />
    <TopBar user={user} attentionCount={attentionCount} />
    <main className='lg:pl-[17.5rem]'>
      <div className='mx-auto w-full max-w-6xl px-4 pb-32 pt-5 sm:px-6 lg:px-10 lg:pb-12 lg:pt-9'>
        {children}
      </div>
    </main>
    <MobileBottomNav />
  </QuickAddProvider>
);

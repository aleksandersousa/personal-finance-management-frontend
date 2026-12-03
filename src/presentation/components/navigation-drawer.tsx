'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PlusIcon, WalletIcon } from '@phosphor-icons/react';
import type { UserModel } from '@/domain/models';
import { cn } from '@/lib/utils';
import { isNavigationActive, navigationItems } from './navigation-items';
import { useQuickAdd } from './client/quick-add-provider';
import { ThemeToggle } from './client/theme-toggle';
import { UserMenu } from './client/user-menu';

interface NavigationProps {
  user: UserModel | null;
  attentionCount: number;
}

export const Brand: React.FC<{ className?: string }> = ({ className }) => (
  <Link
    href='/dashboard'
    className={cn('flex items-center gap-2.5 rounded-lg', className)}
  >
    <span className='flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-primary'>
      <WalletIcon className='size-5' weight='fill' />
    </span>
    <span className='text-[0.9375rem] font-semibold tracking-tight text-foreground'>
      Finanças
    </span>
  </Link>
);

const AttentionBadge: React.FC<{ count: number; className?: string }> = ({
  count,
  className,
}) =>
  count > 0 ? (
    <span
      className={cn(
        'inline-flex min-w-5 items-center justify-center rounded-full bg-danger-solid px-1.5 text-[0.6875rem] font-semibold leading-5 text-danger-foreground tabular-nums',
        className
      )}
    >
      {count > 9 ? '9+' : count}
      <span className='sr-only'> avisos pendentes</span>
    </span>
  ) : null;

export const NavigationDrawer: React.FC<NavigationProps> = ({
  user,
  attentionCount,
}) => {
  const pathname = usePathname();
  const { openQuickAdd } = useQuickAdd();

  return (
    <aside
      aria-label='Navegação principal'
      className='glass fixed inset-y-3 left-3 z-40 hidden w-64 flex-col rounded-[var(--radius-sheet)] p-3 lg:flex'
    >
      <div className='px-2 pb-5 pt-2'>
        <Brand />
      </div>

      <button
        type='button'
        onClick={() => openQuickAdd()}
        className='mb-5 flex h-11 items-center justify-between rounded-[var(--radius-control)] bg-primary px-3.5 text-sm font-semibold text-primary-foreground shadow-primary transition-colors hover:bg-primary-hover'
      >
        <span className='flex items-center gap-2'>
          <PlusIcon className='size-4' weight='bold' />
          Nova transação
        </span>
        <kbd className='rounded-md bg-white/20 px-1.5 py-0.5 font-mono text-[0.6875rem] font-medium'>
          N
        </kbd>
      </button>

      <nav className='flex-1 space-y-1'>
        {navigationItems.map(item => {
          const active = isNavigationActive(pathname, item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex h-10 items-center gap-3 rounded-[var(--radius-control)] px-3 text-sm font-medium transition-[background-color,color,box-shadow] duration-200',
                active
                  ? 'bg-surface text-foreground shadow-elevated'
                  : 'text-muted-foreground hover:bg-surface-muted hover:text-foreground'
              )}
            >
              <Icon
                className={cn('size-5 shrink-0', active && 'text-primary')}
                weight={active ? 'fill' : 'regular'}
              />
              <span className='flex-1'>{item.label}</span>
              {item.showAttention && <AttentionBadge count={attentionCount} />}
            </Link>
          );
        })}
      </nav>

      <div className='space-y-1 border-t border-border pt-3'>
        <ThemeToggle withLabel />
        <UserMenu user={user} />
      </div>
    </aside>
  );
};

export const MobileBottomNav: React.FC = () => {
  const pathname = usePathname();
  const { openQuickAdd } = useQuickAdd();
  const items = navigationItems.filter(item => !item.showAttention);
  const left = items.slice(0, 2);
  const right = items.slice(2, 4);

  const renderItem = (item: (typeof items)[number]) => {
    const active = isNavigationActive(pathname, item.href);
    const Icon = item.icon;
    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={active ? 'page' : undefined}
        className={cn(
          'flex flex-1 flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[0.6875rem] font-medium transition-colors',
          active
            ? 'text-primary'
            : 'text-muted-foreground hover:text-foreground'
        )}
      >
        <Icon className='size-6' weight={active ? 'fill' : 'regular'} />
        {item.shortLabel ?? item.label}
      </Link>
    );
  };

  return (
    <nav
      aria-label='Navegação'
      className='glass fixed inset-x-3 z-40 flex h-16 items-center gap-1 rounded-2xl px-2 lg:hidden'
      style={{ bottom: 'calc(0.75rem + env(safe-area-inset-bottom))' }}
    >
      {left.map(renderItem)}
      <div className='flex flex-1 justify-center'>
        <button
          type='button'
          onClick={() => openQuickAdd()}
          aria-label='Nova transação'
          className='flex size-12 -translate-y-3 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-primary transition-transform active:scale-95'
        >
          <PlusIcon className='size-6' weight='bold' />
        </button>
      </div>
      {right.map(renderItem)}
    </nav>
  );
};

export { AttentionBadge };

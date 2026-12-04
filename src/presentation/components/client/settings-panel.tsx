'use client';

import React, { useTransition } from 'react';
import Link from 'next/link';
import {
  CaretRightIcon,
  MoonIcon,
  SignOutIcon,
  SunIcon,
  TagIcon,
} from '@phosphor-icons/react';
import type { AccountModel, UserModel } from '@/domain/models';
import { logoutAction } from '@/presentation/actions';
import { useTheme } from '@/presentation/hooks/use-theme';
import { CreditCardsCard } from './credit-cards-card';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../ui/card';
import { SegmentedControl } from '../ui/segmented-control';
import { Button } from '../ui/button';
import { Avatar } from './user-menu';

type ThemeOption = 'light' | 'dark';

export const SettingsPanel: React.FC<{
  user: UserModel | null;
  accounts: AccountModel[];
}> = ({ user, accounts }) => {
  const { isDarkMode, isMounted, setTheme } = useTheme();
  const [isSigningOut, startSignOut] = useTransition();

  const handleSignOut = () =>
    startSignOut(async () => {
      try {
        await logoutAction();
      } catch {
        window.location.href = '/login';
      }
    });

  return (
    <div className='space-y-4'>
      <Card>
        <CardHeader>
          <CardTitle>Conta</CardTitle>
        </CardHeader>
        <CardContent className='flex items-center gap-4'>
          <Avatar name={user?.name} className='size-12 text-base' />
          <div className='min-w-0'>
            <p className='truncate text-sm font-semibold text-foreground'>
              {user?.name ?? 'Minha conta'}
            </p>
            <p className='truncate text-sm text-muted-foreground'>
              {user?.email}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className='flex-wrap pb-5 sm:pb-6'>
          <div>
            <CardTitle>Aparência</CardTitle>
            <CardDescription>
              Escolha o tema que for mais confortável.
            </CardDescription>
          </div>
          <SegmentedControl<ThemeOption>
            ariaLabel='Tema'
            value={isDarkMode ? 'dark' : 'light'}
            onValueChange={value => setTheme(value === 'dark')}
            disabled={!isMounted}
            options={[
              {
                value: 'light',
                label: 'Claro',
                icon: <SunIcon weight='bold' />,
              },
              {
                value: 'dark',
                label: 'Escuro',
                icon: <MoonIcon weight='bold' />,
              },
            ]}
          />
        </CardHeader>
      </Card>

      <CreditCardsCard accounts={accounts} />

      <Card>
        <CardContent className='p-2 sm:p-2'>
          <Link
            href='/categories'
            className='flex items-center gap-3 rounded-2xl px-3 py-3 transition-colors hover:bg-surface-muted/70'
          >
            <span className='flex size-9 items-center justify-center rounded-xl bg-surface-muted text-muted-foreground'>
              <TagIcon className='size-4' weight='bold' />
            </span>
            <span className='flex-1'>
              <span className='block text-sm font-medium text-foreground'>
                Categorias
              </span>
              <span className='block text-xs text-muted-foreground'>
                Cores e organização dos seus gastos
              </span>
            </span>
            <CaretRightIcon
              className='size-4 text-subtle-foreground'
              weight='bold'
            />
          </Link>
        </CardContent>
      </Card>

      <Button
        variant='danger-ghost'
        className='w-full sm:w-auto'
        onClick={handleSignOut}
        isLoading={isSigningOut}
        loadingText='Saindo...'
      >
        <SignOutIcon weight='bold' />
        Sair da conta
      </Button>
    </div>
  );
};

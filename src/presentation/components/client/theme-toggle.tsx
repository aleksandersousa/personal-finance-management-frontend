'use client';

import React from 'react';
import { MoonIcon, SunIcon } from '@phosphor-icons/react';
import { useTheme } from '@/presentation/hooks';
import { cn } from '@/lib/utils';

export const ThemeToggle: React.FC<{
  className?: string;
  withLabel?: boolean;
}> = ({ className, withLabel = false }) => {
  const { isDarkMode, isMounted, toggleTheme } = useTheme();
  const label = isDarkMode ? 'Usar tema claro' : 'Usar tema escuro';
  const Icon = isDarkMode ? SunIcon : MoonIcon;

  return (
    <button
      type='button'
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex items-center gap-3 rounded-[var(--radius-control)] text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground',
        withLabel
          ? 'h-10 w-full px-3 text-sm font-medium'
          : 'size-10 justify-center',
        className
      )}
    >
      <Icon
        className={cn('size-5 shrink-0', !isMounted && 'opacity-0')}
        weight='bold'
      />
      {withLabel && <span>{isDarkMode ? 'Tema claro' : 'Tema escuro'}</span>}
    </button>
  );
};

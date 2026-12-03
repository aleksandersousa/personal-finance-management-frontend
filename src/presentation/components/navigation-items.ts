import {
  ArrowsDownUpIcon,
  BellIcon,
  SparkleIcon,
  SquaresFourIcon,
  TagIcon,
  type Icon,
} from '@phosphor-icons/react';

export interface NavigationItem {
  href: string;
  label: string;
  shortLabel?: string;
  icon: Icon;
  showAttention?: boolean;
}

export const navigationItems: NavigationItem[] = [
  {
    href: '/dashboard',
    label: 'Visão geral',
    shortLabel: 'Início',
    icon: SquaresFourIcon,
  },
  { href: '/entries', label: 'Transações', icon: ArrowsDownUpIcon },
  { href: '/categories', label: 'Categorias', icon: TagIcon },
  {
    href: '/notifications',
    label: 'Avisos',
    icon: BellIcon,
    showAttention: true,
  },
  {
    href: '/ai',
    label: 'Assistente',
    icon: SparkleIcon,
  },
];

export const isNavigationActive = (pathname: string, href: string) =>
  href === '/dashboard'
    ? pathname === '/' || pathname.startsWith('/dashboard')
    : pathname.startsWith(href);

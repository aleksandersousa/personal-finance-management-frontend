import React from 'react';
import { cn, formatCurrency } from '@/lib/utils';

export interface MoneyProps {
  cents: number;
  sign?: 'auto' | 'plus' | 'minus' | 'none';
  className?: string;
}

export const Money: React.FC<MoneyProps> = ({
  cents,
  sign = 'none',
  className,
}) => {
  const prefix =
    sign === 'plus'
      ? '+ '
      : sign === 'minus'
        ? '− '
        : sign === 'auto' && cents > 0
          ? '+ '
          : '';

  return (
    <span className={cn('money whitespace-nowrap', className)}>
      {prefix}
      {formatCurrency(sign === 'minus' ? Math.abs(cents) : cents)}
    </span>
  );
};

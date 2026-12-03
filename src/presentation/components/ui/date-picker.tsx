'use client';

import * as React from 'react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { CalendarBlankIcon } from '@phosphor-icons/react/dist/ssr';

import { cn } from '@/lib/utils';
import { Calendar } from './calendar';
import { Popover, PopoverContent, PopoverTrigger } from './popover';
import { FieldLabel, FieldMessage, fieldControlClasses } from './input';

export interface DatePickerProps {
  value?: Date;
  onChange?: (date: Date | undefined) => void;
  label?: string;
  error?: string;
  helperText?: string;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  id?: string;
  minDate?: Date;
  trigger?: React.ReactNode;
}

export function DatePicker({
  value,
  onChange,
  label,
  error,
  helperText,
  placeholder = 'Selecione uma data',
  disabled,
  required,
  className,
  id,
  minDate,
  trigger,
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false);
  const generatedId = React.useId();
  const datePickerId = id || generatedId;

  const normalizedMinDate = React.useMemo(() => {
    if (!minDate) return undefined;
    const date = new Date(minDate);
    date.setHours(0, 0, 0, 0);
    return date;
  }, [minDate]);

  return (
    <div className={cn(label || error || helperText ? 'space-y-1.5' : '')}>
      {label && (
        <FieldLabel htmlFor={datePickerId} required={required}>
          {label}
        </FieldLabel>
      )}

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          {trigger ?? (
            <button
              id={datePickerId}
              type='button'
              disabled={disabled}
              aria-invalid={error ? true : undefined}
              className={cn(
                fieldControlClasses,
                'h-11 items-center gap-2 text-left',
                !value && 'text-subtle-foreground',
                className
              )}
            >
              <CalendarBlankIcon className='size-4 shrink-0 text-subtle-foreground' />
              {value
                ? format(value, "d 'de' MMMM 'de' yyyy", { locale: ptBR })
                : placeholder}
            </button>
          )}
        </PopoverTrigger>
        <PopoverContent className='w-auto p-2' align='start'>
          <Calendar
            mode='single'
            selected={value}
            defaultMonth={value}
            disabled={
              normalizedMinDate
                ? date => {
                    const compare = new Date(date);
                    compare.setHours(0, 0, 0, 0);
                    return compare.getTime() < normalizedMinDate.getTime();
                  }
                : undefined
            }
            onSelect={date => {
              onChange?.(date);
              setOpen(false);
            }}
          />
        </PopoverContent>
      </Popover>

      <FieldMessage id={datePickerId} error={error} helperText={helperText} />
    </div>
  );
}

'use client';

import { DayPicker, DayPickerProps } from 'react-day-picker';
import { ptBR } from 'date-fns/locale';
import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react/dist/ssr';

import { cn } from '@/lib/utils';

export type CalendarProps = DayPickerProps;

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}: CalendarProps) {
  return (
    <DayPicker
      locale={ptBR}
      showOutsideDays={showOutsideDays}
      className={cn('relative p-1 text-foreground', className)}
      classNames={{
        months: 'flex flex-col sm:flex-row gap-4',
        month: 'space-y-3',
        month_caption: 'flex h-9 items-center justify-center',
        caption_label: 'text-sm font-semibold capitalize',
        nav: 'absolute inset-x-1 top-1 flex items-center justify-between',
        button_previous:
          'inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground',
        button_next:
          'inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground',
        month_grid: 'w-full border-collapse',
        weekdays: 'flex',
        weekday:
          'w-9 text-[0.75rem] font-medium uppercase text-subtle-foreground',
        week: 'mt-1 flex w-full',
        day: 'relative size-9 p-0 text-center text-sm',
        day_button:
          'inline-flex size-9 items-center justify-center rounded-lg font-normal transition-colors hover:bg-surface-muted',
        selected:
          '[&>button]:bg-primary [&>button]:text-primary-foreground [&>button]:font-semibold [&>button:hover]:bg-primary-hover',
        today: '[&>button]:ring-1 [&>button]:ring-primary/50',
        outside: 'text-subtle-foreground opacity-50',
        disabled: 'pointer-events-none opacity-35',
        hidden: 'invisible',
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation }) => {
          if (orientation === 'left') {
            return <CaretLeftIcon className='size-4' weight='bold' />;
          }
          return <CaretRightIcon className='size-4' weight='bold' />;
        },
      }}
      {...props}
    />
  );
}

Calendar.displayName = 'Calendar';

export { Calendar };

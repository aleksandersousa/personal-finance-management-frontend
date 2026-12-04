'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  toggleMonthlyPaymentStatusAction,
  toggleStatementPaymentStatusAction,
} from '@/presentation/actions';
import type { Bill } from '@/presentation/helpers/bills';
import { formatCurrency } from '@/lib/utils';

export const useBillPayment = (resetKey: unknown) => {
  const router = useRouter();
  const [overrides, setOverrides] = useState<Record<string, boolean>>({});
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    setOverrides({});
  }, [resetKey]);

  const setPaid = useCallback(
    async (bill: Bill, isPaid: boolean, options: { silent?: boolean } = {}) => {
      setOverrides(prev => ({ ...prev, [bill.id]: isPaid }));
      setPendingIds(prev => new Set(prev).add(bill.id));

      const result =
        bill.kind === 'statement'
          ? await toggleStatementPaymentStatusAction({
              statementId: bill.id,
              isPaid,
            })
          : await toggleMonthlyPaymentStatusAction({
              entryId: bill.id,
              isPaid,
            });

      setPendingIds(prev => {
        const next = new Set(prev);
        next.delete(bill.id);
        return next;
      });

      if (!result.success) {
        setOverrides(prev => ({ ...prev, [bill.id]: !isPaid }));
        toast.error('Não foi possível atualizar a conta', {
          description: bill.description,
        });
        return;
      }

      if (!options.silent) {
        toast.success(isPaid ? 'Conta paga' : 'Conta voltou para “a pagar”', {
          description: `${bill.description} · ${formatCurrency(bill.amount)}`,
          action: {
            label: 'Desfazer',
            onClick: () => setPaid(bill, !isPaid, { silent: true }),
          },
        });
      }

      router.refresh();
    },
    [router]
  );

  const resolve = useCallback(
    (bill: Bill): Bill =>
      bill.id in overrides ? { ...bill, isPaid: overrides[bill.id] } : bill,
    [overrides]
  );

  return { setPaid, resolve, pendingIds };
};

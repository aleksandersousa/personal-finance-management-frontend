'use client';

import React, { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  CreditCardIcon,
  PencilSimpleIcon,
  PlusIcon,
  TrashIcon,
  WarningCircleIcon,
} from '@phosphor-icons/react';
import type { AccountModel } from '@/domain/models';
import {
  addAccountAction,
  deleteAccountAction,
  updateAccountAction,
} from '@/presentation/actions';
import { isRedirectError } from '@/presentation/helpers/is-redirect-error';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { SimpleSelect } from '../ui/select';
import { EmptyState } from '../ui/empty-state';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';

const DAY_OPTIONS = Array.from({ length: 28 }, (_, index) => ({
  value: String(index + 1),
  label: String(index + 1),
}));

type AccountFormValues = {
  name: string;
  closingDay: string;
  dueDay: string;
};

const emptyForm = (): AccountFormValues => ({
  name: '',
  closingDay: '3',
  dueDay: '10',
});

const parseDay = (value: string) => {
  const day = Number(value);
  return Number.isInteger(day) && day >= 1 && day <= 28 ? day : null;
};

export const CreditCardsCard: React.FC<{ accounts: AccountModel[] }> = ({
  accounts,
}) => {
  const router = useRouter();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AccountModel | null>(null);
  const [deleting, setDeleting] = useState<AccountModel | null>(null);
  const [values, setValues] = useState<AccountFormValues>(emptyForm);
  const [error, setError] = useState('');
  const [isSaving, startSave] = useTransition();
  const [isDeleting, startDelete] = useTransition();

  const openCreate = () => {
    setEditing(null);
    setValues(emptyForm());
    setError('');
    setFormOpen(true);
  };

  const openEdit = (account: AccountModel) => {
    setEditing(account);
    setValues({
      name: account.name,
      closingDay: String(account.closingDay),
      dueDay: String(account.dueDay),
    });
    setError('');
    setFormOpen(true);
  };

  const save = () => {
    const name = values.name.trim();
    const closingDay = parseDay(values.closingDay);
    const dueDay = parseDay(values.dueDay);
    if (!name) {
      setError('Informe o nome do cartão.');
      return;
    }
    if (!closingDay || !dueDay) {
      setError('Os dias de fechamento e vencimento devem ser entre 1 e 28.');
      return;
    }

    startSave(async () => {
      try {
        const result = editing
          ? await updateAccountAction({
              id: editing.id,
              name,
              closingDay,
              dueDay,
            })
          : await addAccountAction({ name, closingDay, dueDay });
        if (!result.ok) {
          setError('Não foi possível salvar o cartão.');
          return;
        }
        toast.success(editing ? 'Cartão atualizado' : 'Cartão cadastrado', {
          description: name,
        });
        setFormOpen(false);
        router.refresh();
      } catch (err) {
        if (isRedirectError(err)) throw err;
        setError('Não foi possível salvar o cartão.');
      }
    });
  };

  const confirmDelete = () => {
    if (!deleting) return;
    startDelete(async () => {
      try {
        const result = await deleteAccountAction(deleting.id);
        if (!result.ok) {
          toast.error(
            result.error === 'has_purchases'
              ? 'Este cartão tem compras e não pode ser excluído'
              : 'Não foi possível excluir o cartão'
          );
          setDeleting(null);
          return;
        }
        toast.success('Cartão excluído', { description: deleting.name });
        setDeleting(null);
        router.refresh();
      } catch (err) {
        if (isRedirectError(err)) throw err;
        toast.error('Não foi possível excluir o cartão');
      }
    });
  };

  return (
    <>
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Cartões de crédito</CardTitle>
            <CardDescription>
              Fechamento e vencimento definem em qual fatura cada compra entra.
            </CardDescription>
          </div>
          <Button size='sm' onClick={openCreate}>
            <PlusIcon weight='bold' />
            Novo cartão
          </Button>
        </CardHeader>
        <CardContent
          className={accounts.length === 0 ? undefined : 'p-2 sm:p-2'}
        >
          {accounts.length === 0 ? (
            <EmptyState
              className='py-8'
              icon={<CreditCardIcon weight='duotone' />}
              title='Nenhum cartão cadastrado'
              description='Cadastre um cartão para lançar compras com a categoria real e pagar a fatura de uma vez.'
              action={
                <Button onClick={openCreate}>
                  <PlusIcon weight='bold' />
                  Cadastrar cartão
                </Button>
              }
            />
          ) : (
            <ul>
              {accounts.map(account => (
                <li
                  key={account.id}
                  className='flex items-center gap-3 rounded-2xl px-3 py-3'
                >
                  <span className='flex size-9 items-center justify-center rounded-xl bg-surface-muted text-muted-foreground'>
                    <CreditCardIcon className='size-4' weight='bold' />
                  </span>
                  <div className='min-w-0 flex-1'>
                    <p className='truncate text-sm font-medium text-foreground'>
                      {account.name}
                    </p>
                    <p className='text-xs text-muted-foreground'>
                      Fecha dia {account.closingDay} · vence dia{' '}
                      {account.dueDay}
                    </p>
                  </div>
                  <Button
                    type='button'
                    variant='ghost'
                    size='icon-sm'
                    aria-label={`Editar ${account.name}`}
                    onClick={() => openEdit(account)}
                  >
                    <PencilSimpleIcon weight='bold' />
                  </Button>
                  <Button
                    type='button'
                    variant='danger-ghost'
                    size='icon-sm'
                    aria-label={`Excluir ${account.name}`}
                    onClick={() => setDeleting(account)}
                  >
                    <TrashIcon weight='bold' />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={formOpen}
        onOpenChange={open => !isSaving && setFormOpen(open)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editing ? 'Editar cartão' : 'Novo cartão'}
            </DialogTitle>
            <DialogDescription>
              Compras no dia do fechamento entram na próxima fatura.
            </DialogDescription>
          </DialogHeader>
          <div className='space-y-4'>
            {error && (
              <p className='flex items-start gap-2 text-sm text-danger'>
                <WarningCircleIcon
                  className='mt-0.5 size-4 shrink-0'
                  weight='bold'
                />
                {error}
              </p>
            )}
            <Input
              label='Nome'
              required
              value={values.name}
              onChange={event =>
                setValues(prev => ({ ...prev, name: event.target.value }))
              }
              placeholder='Ex.: Nubank'
              maxLength={100}
              disabled={isSaving}
            />
            <div className='grid grid-cols-2 gap-3'>
              <SimpleSelect
                label='Dia de fechamento'
                required
                value={values.closingDay}
                onValueChange={value =>
                  setValues(prev => ({ ...prev, closingDay: value }))
                }
                options={DAY_OPTIONS}
                disabled={isSaving}
              />
              <SimpleSelect
                label='Dia de vencimento'
                required
                value={values.dueDay}
                onValueChange={value =>
                  setValues(prev => ({ ...prev, dueDay: value }))
                }
                options={DAY_OPTIONS}
                disabled={isSaving}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type='button'
              variant='ghost'
              onClick={() => setFormOpen(false)}
              disabled={isSaving}
            >
              Cancelar
            </Button>
            <Button type='button' onClick={save} isLoading={isSaving}>
              Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(deleting)}
        onOpenChange={open => !isDeleting && !open && setDeleting(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Excluir cartão</DialogTitle>
            <DialogDescription>
              {deleting
                ? `Excluir ${deleting.name}? Só é possível se não houver compras.`
                : ''}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type='button'
              variant='ghost'
              onClick={() => setDeleting(null)}
              disabled={isDeleting}
            >
              Cancelar
            </Button>
            <Button
              type='button'
              variant='danger'
              onClick={confirmDelete}
              isLoading={isDeleting}
            >
              Excluir
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

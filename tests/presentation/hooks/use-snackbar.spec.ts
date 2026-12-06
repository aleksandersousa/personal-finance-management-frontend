jest.mock('react', () => {
  const React = jest.requireActual<typeof import('react')>('react');
  return { ...React, version: '19.2.3' };
});

jest.mock('sonner', () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn(),
  },
}));

import { renderHook } from '@testing-library/react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { useSnackbar } from '@/presentation/hooks/use-snackbar';

const useSearchParamsMock = useSearchParams as jest.Mock;
const useRouterMock = useRouter as jest.Mock;
const usePathnameMock = usePathname as jest.Mock;

const params = (query: string) => {
  const search = new URLSearchParams(query);
  return {
    get: (key: string) => search.get(key),
    toString: () => search.toString(),
  };
};

describe('useSnackbar', () => {
  const replace = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    usePathnameMock.mockReturnValue('/entradas');
    useRouterMock.mockReturnValue({ replace });
  });

  it('does not toast or replace for an unknown key', () => {
    useSearchParamsMock.mockReturnValue(params('success=unknown_key'));

    const { rerender } = renderHook(() => useSnackbar());
    useSearchParamsMock.mockReturnValue(params('success=unknown_key'));
    rerender();

    expect(toast.success).not.toHaveBeenCalled();
    expect(toast.error).not.toHaveBeenCalled();
    expect(replace).not.toHaveBeenCalled();
  });

  it.each([
    ['entry_created', 'Transação adicionada'],
    ['entry_updated', 'Transação atualizada'],
    ['entry_deleted', 'Transação excluída'],
    ['category_created', 'Categoria criada'],
    ['category_updated', 'Categoria atualizada'],
    ['category_deleted', 'Categoria excluída'],
  ])('shows success toast for %s', (key, message) => {
    useSearchParamsMock.mockReturnValue(params(`success=${key}`));

    renderHook(() => useSnackbar());

    expect(toast.success).toHaveBeenCalledWith(message);
  });

  it.each([
    ['entry_create_failed', 'Não foi possível adicionar a transação'],
    ['entry_update_failed', 'Não foi possível atualizar a transação'],
    ['entry_delete_failed', 'Não foi possível excluir a transação'],
    ['category_create_failed', 'Erro ao criar categoria. Tente novamente.'],
    ['category_update_failed', 'Erro ao atualizar categoria. Tente novamente.'],
    ['category_delete_failed', 'Erro ao excluir categoria. Tente novamente.'],
  ])('shows error toast for %s', (key, message) => {
    useSearchParamsMock.mockReturnValue(params(`error=${key}`));

    renderHook(() => useSnackbar());

    expect(toast.error).toHaveBeenCalledWith(message);
  });

  it('keeps remaining query params after removing the flash key', () => {
    useSearchParamsMock.mockReturnValue(
      params('success=entry_created&month=2026-06')
    );

    renderHook(() => useSnackbar());

    expect(replace).toHaveBeenCalledWith('/entradas?month=2026-06');
  });

  it('replaces with the pathname when only the success key is present', () => {
    useSearchParamsMock.mockReturnValue(params('success=entry_created'));

    renderHook(() => useSnackbar());

    expect(replace).toHaveBeenCalledWith('/entradas');
  });

  it('keeps remaining query params after an error flash', () => {
    useSearchParamsMock.mockReturnValue(
      params('error=entry_create_failed&page=2')
    );

    renderHook(() => useSnackbar());

    expect(replace).toHaveBeenCalledWith('/entradas?page=2');
  });

  it('toasts once for the same key even when params identity changes', () => {
    useSearchParamsMock.mockReturnValue(params('success=entry_created'));
    const { rerender } = renderHook(() => useSnackbar());

    useSearchParamsMock.mockReturnValue(params('success=entry_created'));
    rerender();

    expect(toast.success).toHaveBeenCalledTimes(1);
  });

  it('does not toast again after params are cleared while the hook stays mounted', () => {
    useSearchParamsMock.mockReturnValue(params('success=entry_created'));
    const { rerender } = renderHook(() => useSnackbar());

    useSearchParamsMock.mockReturnValue(params(''));
    rerender();
    useSearchParamsMock.mockReturnValue(params('success=entry_created'));
    rerender();

    expect(toast.success).toHaveBeenCalledTimes(1);
  });

  it('prefers a known error over an unknown success and keeps success in the url', () => {
    useSearchParamsMock.mockReturnValue(
      params('success=nope&error=entry_deleted')
    );

    renderHook(() => useSnackbar());

    expect(toast.error).toHaveBeenCalledWith('Transação excluída');
    expect(replace).toHaveBeenCalledWith('/entradas?success=nope');
  });

  it('does nothing when there is no success or error', () => {
    useSearchParamsMock.mockReturnValue(params('month=2026-06'));

    renderHook(() => useSnackbar());

    expect(toast.success).not.toHaveBeenCalled();
    expect(toast.error).not.toHaveBeenCalled();
    expect(replace).not.toHaveBeenCalled();
  });
});

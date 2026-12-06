jest.mock('react', () => {
  const React = jest.requireActual<typeof import('react')>('react');
  return { ...React, version: '19.2.3' };
});

jest.mock('@/main/factories/storage', () => ({
  makeCookieStorageAdapter: jest.fn(),
}));

import { act, renderHook } from '@testing-library/react';
import { makeCookieStorageAdapter } from '@/main/factories/storage';
import { useTheme } from '@/presentation/hooks/use-theme';

const makeStorage = makeCookieStorageAdapter as jest.Mock;

describe('useTheme', () => {
  const set = jest.fn();

  beforeEach(() => {
    set.mockReset();
    set.mockResolvedValue(undefined);
    makeStorage.mockReturnValue({ set });
    document.documentElement.classList.remove('dark');
  });

  afterEach(() => {
    document.documentElement.classList.remove('dark');
  });

  it('marks the hook as mounted in light mode when dark is absent', async () => {
    const { result } = renderHook(() => useTheme());

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current.isMounted).toBe(true);
    expect(result.current.isDarkMode).toBe(false);
  });

  it('reads dark mode from documentElement', async () => {
    document.documentElement.classList.add('dark');

    const { result } = renderHook(() => useTheme());

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current.isDarkMode).toBe(true);
  });

  it('applies dark theme, persists it, and notifies listeners', async () => {
    const details: boolean[] = [];
    const onChange = (event: Event) => {
      details.push(Boolean((event as CustomEvent<boolean>).detail));
    };
    window.addEventListener('themechange', onChange);

    const { result } = renderHook(() => useTheme());

    await act(async () => {
      await result.current.setTheme(true);
    });

    window.removeEventListener('themechange', onChange);

    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(set).toHaveBeenCalledWith('theme', 'dark');
    expect(details).toContain(true);
    expect(result.current.isDarkMode).toBe(true);
  });

  it('removes dark class and persists light', async () => {
    document.documentElement.classList.add('dark');
    const { result } = renderHook(() => useTheme());

    await act(async () => {
      await result.current.setTheme(false);
    });

    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(set).toHaveBeenCalledWith('theme', 'light');
  });

  it('toggles using the current document class', async () => {
    document.documentElement.classList.add('dark');
    const { result } = renderHook(() => useTheme());

    await act(async () => {
      await result.current.toggleTheme();
    });

    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(set).toHaveBeenCalledWith('theme', 'light');
  });

  it('keeps the applied theme when storage fails', async () => {
    const error = new Error('persist failed');
    set.mockRejectedValue(error);
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
    const { result } = renderHook(() => useTheme());

    await act(async () => {
      await result.current.setTheme(true);
    });

    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(result.current.isDarkMode).toBe(true);
    expect(consoleError).toHaveBeenCalledWith(
      'Error saving theme preference:',
      error
    );
    consoleError.mockRestore();
  });
});

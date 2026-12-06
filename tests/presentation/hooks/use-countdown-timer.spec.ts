jest.mock('react', () => {
  const React = jest.requireActual<typeof import('react')>('react');
  return { ...React, version: '19.2.3' };
});

import React from 'react';
import { act, renderHook } from '@testing-library/react';
import { useCountdownTimer } from '@/presentation/hooks/use-countdown-timer';

describe('useCountdownTimer', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('stays at 00:00 and inactive when started at 0', () => {
    const { result } = renderHook(() => useCountdownTimer(0));

    expect(result.current).toEqual({
      remainingSeconds: 0,
      formattedTime: '00:00',
      isActive: false,
    });

    act(() => {
      jest.advanceTimersByTime(5000);
    });

    expect(result.current.remainingSeconds).toBe(0);
    expect(result.current.formattedTime).toBe('00:00');
    expect(result.current.isActive).toBe(false);
  });

  it('counts down one second from 90', () => {
    const { result } = renderHook(() => useCountdownTimer(90));

    expect(result.current.remainingSeconds).toBe(90);
    expect(result.current.formattedTime).toBe('01:30');
    expect(result.current.isActive).toBe(true);

    act(() => {
      jest.advanceTimersByTime(1000);
    });

    expect(result.current.remainingSeconds).toBe(89);
    expect(result.current.formattedTime).toBe('01:29');
  });

  it('stops at 00:00 and does not go negative', () => {
    const { result } = renderHook(() => useCountdownTimer(1));

    act(() => {
      jest.advanceTimersByTime(1000);
    });

    expect(result.current.remainingSeconds).toBe(0);
    expect(result.current.formattedTime).toBe('00:00');
    expect(result.current.isActive).toBe(false);

    act(() => {
      jest.advanceTimersByTime(3000);
    });

    expect(result.current.remainingSeconds).toBe(0);
  });

  it('restarts when initialSeconds changes to a different remaining value', () => {
    const { result, rerender } = renderHook(
      ({ seconds }) => useCountdownTimer(seconds),
      { initialProps: { seconds: 90 } }
    );

    act(() => {
      jest.advanceTimersByTime(1000);
    });
    expect(result.current.remainingSeconds).toBe(89);

    rerender({ seconds: 30 });

    expect(result.current.remainingSeconds).toBe(30);
  });

  it('does not restart when initialSeconds still matches remaining', () => {
    const { result, rerender } = renderHook(
      ({ seconds }) => useCountdownTimer(seconds),
      { initialProps: { seconds: 90 } }
    );

    act(() => {
      jest.advanceTimersByTime(1000);
    });
    expect(result.current.remainingSeconds).toBe(89);

    rerender({ seconds: 89 });

    expect(result.current.remainingSeconds).toBe(89);
  });

  it('does not reset a running timer when rerendered with 0', () => {
    const { result, rerender } = renderHook(
      ({ seconds }) => useCountdownTimer(seconds),
      { initialProps: { seconds: 90 } }
    );

    act(() => {
      jest.advanceTimersByTime(1000);
    });
    expect(result.current.remainingSeconds).toBe(89);

    rerender({ seconds: 0 });

    expect(result.current.remainingSeconds).toBe(89);
  });

  it('clears the interval on unmount', () => {
    const clearSpy = jest.spyOn(global, 'clearInterval');
    const { unmount } = renderHook(() => useCountdownTimer(90));

    unmount();

    expect(clearSpy).toHaveBeenCalled();
    clearSpy.mockRestore();
  });

  it('clears a leftover interval when remaining seconds are already zero', () => {
    const clearSpy = jest.spyOn(global, 'clearInterval');
    const leftover = 456 as unknown as NodeJS.Timeout;
    const useRef = jest.spyOn(React, 'useRef');
    useRef.mockReturnValue({ current: leftover });

    renderHook(() => useCountdownTimer(0));

    expect(clearSpy).toHaveBeenCalledWith(leftover);
    useRef.mockRestore();
    clearSpy.mockRestore();
  });
});

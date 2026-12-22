import { describe, expect, it } from 'vitest';
import { renderHook } from '@testing-library/react';
import useDashboardSummary from './useDashboardSummary';

describe('useDashboardSummary', () => {
  it('groups rooms by floor, skips rooms without a floor, and sorts room numbers', () => {
    const rooms = [
      { room: '205', floor: 2 },
      { room: '101', floor: 1 },
      { room: '201', floor: 2 },
      { room: 'outside', floor: null },
    ];
    const { result } = renderHook(() => useDashboardSummary({
      rooms,
      notifications: [],
      plcStatuses: {},
    }));

    expect(result.current.floors).toEqual({
      1: [{ room: '101', floor: 1 }],
      2: [{ room: '201', floor: 2 }, { room: '205', floor: 2 }],
    });
  });

  it('counts unread notifications and requires at least one connected PLC', () => {
    const { result, rerender } = renderHook(
      ({ plcStatuses }) => useDashboardSummary({
        rooms: [],
        notifications: [{ read: false }, { read: true }, { read: false }],
        plcStatuses,
      }),
      { initialProps: { plcStatuses: {} } }
    );

    expect(result.current.unreadCount).toBe(2);
    expect(result.current.allPlcsConnected).toBe(false);

    rerender({ plcStatuses: { 2: true, 3: true } });
    expect(result.current.allPlcsConnected).toBe(true);

    rerender({ plcStatuses: { 2: true, 3: false } });
    expect(result.current.allPlcsConnected).toBe(false);
  });
});

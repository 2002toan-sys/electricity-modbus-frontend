import { describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import useRoomSelection from './useRoomSelection';

const rooms = [
  { room_number: '201', is_active: 1 },
  { room_number: '202', is_active: 1 },
  { room_number: '203', is_active: 0 },
];

describe('useRoomSelection', () => {
  it('selects and deselects individual rooms while deriving active counts', () => {
    const { result } = renderHook(() => useRoomSelection(rooms));

    act(() => {
      result.current.toggleRoomSelection('201');
    });

    expect(result.current.selectedRooms).toEqual(['201']);
    expect(result.current.selectedActiveRoomCount).toBe(1);
    expect(result.current.allActiveRoomsSelected).toBe(false);

    act(() => {
      result.current.toggleRoomSelection('202');
    });

    expect(result.current.selectedActiveRoomCount).toBe(2);
    expect(result.current.allActiveRoomsSelected).toBe(true);
  });

  it('selects all active rooms and preserves inactive selections when clearing them', () => {
    const { result } = renderHook(() => useRoomSelection(rooms));

    act(() => {
      result.current.toggleRoomSelection('203');
      result.current.toggleAllActiveRooms(true);
    });

    expect(result.current.selectedRooms).toEqual(['203', '201', '202']);
    expect(result.current.allActiveRoomsSelected).toBe(true);

    act(() => {
      result.current.toggleAllActiveRooms(false);
    });

    expect(result.current.selectedRooms).toEqual(['203']);
    expect(result.current.selectedActiveRoomCount).toBe(0);
  });

  it('does not report all selected when there are no active rooms', () => {
    const { result } = renderHook(() => useRoomSelection([{ room_number: '301', is_active: 0 }]));

    expect(result.current.activeRooms).toEqual([]);
    expect(result.current.allActiveRoomsSelected).toBe(false);
  });
});

import { describe, expect, it } from 'vitest';
import { mergeLatestSocketState, normalizeRoomList } from './roomState';

describe('mergeLatestSocketState', () => {
  it('keeps the REST room when its timestamp is newer', () => {
    const room = { room: 201, mainStatus: false, timestamp: '2026-12-18T10:00:00Z' };
    const socketStates = new Map([['201', {
      mainStatus: true,
      timestamp: '2026-12-18T09:59:00Z',
    }]]);
    expect(mergeLatestSocketState(room, socketStates)).toEqual(room);
  });

  it('merges a newer socket patch into the REST room', () => {
    const room = { room: 201, mainStatus: false, timestamp: '2026-12-18T09:59:00Z' };
    const patch = { mainStatus: true, timestamp: '2026-12-18T10:00:00Z' };
    expect(mergeLatestSocketState(room, new Map([['201', patch]]))).toEqual({
      ...room,
      ...patch,
    });
  });

  it('merges socket state when timestamps are unavailable', () => {
    const room = { room: 201, mainStatus: false };
    const patch = { subStatus: true };
    expect(mergeLatestSocketState(room, new Map([['201', patch]]))).toEqual({
      ...room,
      ...patch,
    });
  });
});

describe('normalizeRoomList', () => {
  it('filters hidden rooms, sorts by floor and room, and merges realtime state', () => {
    const rooms = [
      { room: 302, floor: 3, show_in_ui: 1, mainStatus: false },
      { room: 201, floor: 2, show_in_ui: 1, mainStatus: false },
      { room: 202, floor: 2, show_in_ui: 0, mainStatus: false },
    ];
    const states = new Map([['201', { mainStatus: true }]]);
    expect(normalizeRoomList(rooms, states)).toEqual([
      { room: 201, floor: 2, show_in_ui: 1, mainStatus: true },
      { room: 302, floor: 3, show_in_ui: 1, mainStatus: false },
    ]);
  });

  it('rejects a non-array API response', () => {
    expect(() => normalizeRoomList({})).toThrow(
      'Backend trả về danh sách phòng không hợp lệ.'
    );
  });
});

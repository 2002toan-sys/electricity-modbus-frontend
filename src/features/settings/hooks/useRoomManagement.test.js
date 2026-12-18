import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import toast from 'react-hot-toast';
import useRoomManagement from './useRoomManagement';

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

const roomForm = {
  room_number: '201',
  floor: '2',
  y_main_coil: '501',
  y_sub_coil: '509',
  x_input: '0',
  y_output_main: '0',
  y_output_sub: '1',
  description: 'Room 201',
  is_active: 1,
  show_in_ui: 1,
};

describe('useRoomManagement', () => {
  let api;
  let loadRooms;
  let onRoomsChanged;
  let setSelectedRooms;

  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    api = {
      createRoom: vi.fn().mockResolvedValue({ success: true }),
      updateRoom: vi.fn().mockResolvedValue({ success: true }),
      deleteRoom: vi.fn().mockResolvedValue({ success: true }),
    };
    loadRooms = vi.fn().mockResolvedValue(undefined);
    onRoomsChanged = vi.fn().mockResolvedValue(undefined);
    setSelectedRooms = vi.fn();
  });

  const setup = (overrides = {}) => renderHook(() => useRoomManagement({
    api,
    loadRooms,
    onRoomsChanged,
    selectedRooms: [],
    activeRooms: [],
    setSelectedRooms,
    ...overrides,
  }));

  it('creates a room with normalized payload and refreshes dashboard data', async () => {
    const { result } = setup();
    act(() => result.current.openCreateForm());
    act(() => result.current.setForm(roomForm));

    await act(async () => {
      await result.current.handleSaveRoom({ preventDefault: vi.fn() });
    });

    expect(api.createRoom).toHaveBeenCalledWith(expect.objectContaining({
      room_number: '201',
      floor: 2,
      y_main_coil: 501,
      is_active: 1,
    }));
    expect(loadRooms).toHaveBeenCalledOnce();
    expect(onRoomsChanged).toHaveBeenCalledOnce();
    expect(result.current.formOpen).toBe(false);
    expect(result.current.savingRoom).toBe(false);
  });

  it('updates an existing room using its room number as the key', async () => {
    const { result } = setup();
    act(() => result.current.openEditForm({ ...roomForm, room_number: '202' }));
    act(() => result.current.setForm({ ...roomForm, room_number: '202' }));

    await act(async () => {
      await result.current.handleSaveRoom({ preventDefault: vi.fn() });
    });

    expect(api.updateRoom).toHaveBeenCalledWith('202', expect.objectContaining({ room_number: '202' }));
    expect(loadRooms).toHaveBeenCalledOnce();
  });

  it('preserves source room configuration when opening a copy form', () => {
    const { result } = setup();
    act(() => result.current.openCreateForm({ ...roomForm, room_number: '201' }));

    expect(result.current.copyingRoom).toBe('201');
    expect(result.current.form).toMatchObject({
      room_number: '',
      floor: '2',
      is_active: 1,
      show_in_ui: 1,
    });
  });

  it('toggles active state and refreshes room data', async () => {
    const { result } = setup();
    await act(async () => {
      await result.current.handleToggleActive({ ...roomForm, is_active: 1 });
    });

    expect(api.updateRoom).toHaveBeenCalledWith('201', expect.objectContaining({ is_active: 0 }));
    expect(loadRooms).toHaveBeenCalledOnce();
    expect(onRoomsChanged).toHaveBeenCalledOnce();
  });

  it('requires confirmation before deactivating one room', async () => {
    window.confirm.mockReturnValue(false);
    const { result } = setup();
    await act(async () => {
      await result.current.handleDeleteRoom({ room_number: '201' });
    });

    expect(api.deleteRoom).not.toHaveBeenCalled();
    expect(loadRooms).not.toHaveBeenCalled();
  });

  it('deactivates selected active rooms and retains failed selections', async () => {
    api.deleteRoom.mockImplementation(async (roomNumber) => {
      if (roomNumber === '202') throw new Error('PLC offline');
      return { success: true };
    });
    const activeRooms = [{ room_number: '201' }, { room_number: '202' }];
    const { result } = setup({ selectedRooms: ['201', '202', '999'], activeRooms });

    await act(async () => {
      await result.current.handleDeleteSelectedRooms();
    });

    expect(api.deleteRoom).toHaveBeenCalledTimes(2);
    expect(setSelectedRooms).toHaveBeenCalledWith(['202']);
    expect(loadRooms).toHaveBeenCalledOnce();
    expect(onRoomsChanged).toHaveBeenCalledOnce();
    expect(toast.error).toHaveBeenCalledWith(expect.stringContaining('PLC offline'));
    expect(result.current.deletingRooms).toBe(false);
  });
});

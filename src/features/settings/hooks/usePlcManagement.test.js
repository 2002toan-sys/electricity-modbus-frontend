import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import toast from 'react-hot-toast';
import usePlcManagement from './usePlcManagement';

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

describe('usePlcManagement', () => {
  let api;
  let loadPlcs;

  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(window, 'confirm');
    api = {
      createPlc: vi.fn(),
      updatePlc: vi.fn(),
      deletePlc: vi.fn(),
    };
    loadPlcs = vi.fn().mockResolvedValue(undefined);
  });

  it('creates a PLC from the form and reloads the list', async () => {
    api.createPlc.mockResolvedValue({ success: true });
    const { result } = renderHook(() => usePlcManagement({ api, rooms: [], loadPlcs }));

    act(() => result.current.openCreatePlcForm());
    act(() => result.current.setPlcForm({
      floor: '8',
      ip: '192.168.1.8',
      port: '502',
      slave_id: '1',
      timeout: '3000',
      start_address: '100',
      register_count: '2',
    }));

    await act(async () => {
      await result.current.handleSavePlc({ preventDefault: vi.fn() });
    });

    expect(api.createPlc).toHaveBeenCalledWith({
      floor: 8,
      ip: '192.168.1.8',
      port: 502,
      slave_id: 1,
      timeout: 3000,
      start_address: 100,
      register_count: 2,
    });
    expect(loadPlcs).toHaveBeenCalledTimes(1);
    expect(result.current.plcForm).toBeNull();
    expect(result.current.savingPlc).toBe(false);
  });

  it('updates an existing PLC using its original floor as the key', async () => {
    api.updatePlc.mockResolvedValue({ success: true });
    const { result } = renderHook(() => usePlcManagement({ api, rooms: [], loadPlcs }));

    act(() => result.current.openPlcForm({
      floor: 2,
      ip: '192.168.1.2',
      port: 502,
      slave_id: 1,
      timeout: 3000,
      start_address: 100,
      register_count: 2,
    }));

    await act(async () => {
      await result.current.handleSavePlc({ preventDefault: vi.fn() });
    });

    expect(api.updatePlc).toHaveBeenCalledWith(2, expect.objectContaining({
      floor: 2,
      ip: '192.168.1.2',
    }));
    expect(loadPlcs).toHaveBeenCalledTimes(1);
  });

  it('prevents deleting a PLC while rooms still use its floor', async () => {
    const { result } = renderHook(() => usePlcManagement({
      api,
      rooms: [{ room_number: '201', floor: 2 }],
      loadPlcs,
    }));

    await act(async () => {
      await result.current.handleDeletePlc({ floor: 2 });
    });

    expect(api.deletePlc).not.toHaveBeenCalled();
    expect(window.confirm).not.toHaveBeenCalled();
    expect(toast.error).toHaveBeenCalledWith('Không thể xóa PLC tầng 2 vì tầng này vẫn còn phòng');
  });

  it('deletes a PLC without rooms after confirmation', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    api.deletePlc.mockResolvedValue({ success: true });
    const { result } = renderHook(() => usePlcManagement({ api, rooms: [], loadPlcs }));

    await act(async () => {
      await result.current.handleDeletePlc({ floor: 8 });
    });

    expect(api.deletePlc).toHaveBeenCalledWith(8);
    expect(loadPlcs).toHaveBeenCalledTimes(1);
    expect(result.current.savingPlc).toBe(false);
  });
});

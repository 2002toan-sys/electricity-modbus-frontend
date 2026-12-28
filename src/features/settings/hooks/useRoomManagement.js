import { useState } from 'react';
import toast from 'react-hot-toast';
import { EMPTY_ROOM } from '../constants';
import { buildRoomPayload } from '../utils/settingsPayload';
import { translateErrorMessage } from '../../../utils/translateErrorMessage';

const useRoomManagement = ({
  api,
  loadRooms,
  onRoomsChanged,
  selectedRooms,
  activeRooms,
  setSelectedRooms,
}) => {
  const [formOpen, setFormOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [copyingRoom, setCopyingRoom] = useState(null);
  const [form, setForm] = useState({ ...EMPTY_ROOM });
  const [savingRoom, setSavingRoom] = useState(false);
  const [deletingRooms, setDeletingRooms] = useState(false);

  const openCreateForm = (templateRoom = null) => {
    setEditingRoom(null);
    setCopyingRoom(templateRoom?.room_number ?? null);
    setForm(templateRoom
      ? {
        ...templateRoom,
        room_number: '',
        is_active: 1,
        show_in_ui: Number(templateRoom.show_in_ui ?? 1),
      }
      : { ...EMPTY_ROOM });
    setFormOpen(true);
  };

  const openEditForm = (room) => {
    setEditingRoom(room.room_number);
    setCopyingRoom(null);
    setFormOpen(true);
    setForm({
      ...room,
      room_number: room.room_number,
      is_active: Number(room.is_active),
      show_in_ui: Number(room.show_in_ui ?? 1),
    });
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingRoom(null);
    setCopyingRoom(null);
    setForm({ ...EMPTY_ROOM });
  };

  const handleSaveRoom = async (event) => {
    event.preventDefault();
    setSavingRoom(true);
    try {
      const payload = buildRoomPayload(form);
      if (editingRoom) {
        await api.updateRoom(editingRoom, payload);
        toast.success(`Đã cập nhật phòng ${editingRoom}`);
      } else {
        await api.createRoom(payload);
        toast.success(`Đã thêm phòng ${payload.room_number}`);
      }
      closeForm();
      await loadRooms();
      await onRoomsChanged();
    } catch (saveError) {
      toast.error(translateErrorMessage(saveError, 'Không thể lưu cấu hình phòng'));
    } finally {
      setSavingRoom(false);
    }
  };

  const handleToggleActive = async (room) => {
    const nextActive = Number(room.is_active) ? 0 : 1;
    try {
      await api.updateRoom(room.room_number, { ...room, is_active: nextActive });
      toast.success(nextActive ? `Đã bật phòng ${room.room_number}` : `Đã tắt phòng ${room.room_number}`);
      await loadRooms();
      await onRoomsChanged();
    } catch (updateError) {
      toast.error(translateErrorMessage(updateError, 'Không thể cập nhật trạng thái phòng'));
    }
  };

  const handleDeleteRoom = async (room) => {
    if (!window.confirm(`Vô hiệu hóa phòng ${room.room_number}?`)) return;
    try {
      await api.deleteRoom(room.room_number);
      toast.success(`Đã vô hiệu hóa phòng ${room.room_number}`);
      await loadRooms();
      await onRoomsChanged();
    } catch (deleteError) {
      toast.error(translateErrorMessage(deleteError, 'Không thể vô hiệu hóa phòng'));
    }
  };

  const handleDeleteSelectedRooms = async () => {
    const roomNumbers = selectedRooms.filter((roomNumber) => (
      activeRooms.some((room) => room.room_number === roomNumber)
    ));
    if (roomNumbers.length === 0) return;
    if (!window.confirm(`Vô hiệu hóa ${roomNumbers.length} phòng đã chọn (${roomNumbers.join(', ')})?`)) return;

    setDeletingRooms(true);
    const failedRooms = [];
    let deletedCount = 0;
    try {
      for (const roomNumber of roomNumbers) {
        try {
          await api.deleteRoom(roomNumber);
          deletedCount += 1;
        } catch (deleteError) {
          failedRooms.push(`${roomNumber}: ${translateErrorMessage(deleteError, 'Không thể vô hiệu hóa')}`);
        }
      }

      if (deletedCount > 0) {
        await loadRooms();
        await onRoomsChanged();
      }
      setSelectedRooms(failedRooms.length > 0
        ? roomNumbers.filter((roomNumber) => failedRooms.some((failure) => failure.startsWith(`${roomNumber}:`)))
        : []);

      if (failedRooms.length > 0) {
        toast.error(`Đã vô hiệu hóa ${deletedCount}/${roomNumbers.length} phòng. Lỗi: ${failedRooms.join('; ')}`);
      } else {
        toast.success(`Đã vô hiệu hóa ${deletedCount} phòng`);
      }
    } finally {
      setDeletingRooms(false);
    }
  };

  return {
    formOpen,
    editingRoom,
    copyingRoom,
    form,
    setForm,
    savingRoom,
    deletingRooms,
    openCreateForm,
    openEditForm,
    closeForm,
    handleSaveRoom,
    handleToggleActive,
    handleDeleteRoom,
    handleDeleteSelectedRooms,
  };
};

export default useRoomManagement;

import { useState } from 'react';
import toast from 'react-hot-toast';
import { EMPTY_PLC } from '../constants';
import { buildPlcPayload } from '../utils/settingsPayload';
import { translateErrorMessage } from '../../../utils/translateErrorMessage';

const usePlcManagement = ({ api, rooms, loadPlcs }) => {
  const [savingPlc, setSavingPlc] = useState(false);
  const [editingPlc, setEditingPlc] = useState(null);
  const [plcForm, setPlcForm] = useState(null);

  const openPlcForm = (plc) => {
    setEditingPlc(plc.floor);
    setPlcForm({
      floor: plc.floor,
      ip: plc.ip,
      port: plc.port,
      slave_id: plc.slave_id,
      timeout: plc.timeout,
      start_address: plc.start_address,
      register_count: plc.register_count,
    });
  };

  const openCreatePlcForm = () => {
    setEditingPlc(null);
    setPlcForm({ ...EMPTY_PLC });
  };

  const closePlcForm = () => {
    setEditingPlc(null);
    setPlcForm(null);
  };

  const handleSavePlc = async (event) => {
    event.preventDefault();
    setSavingPlc(true);
    try {
      const payload = buildPlcPayload(plcForm);
      if (editingPlc === null) {
        await api.createPlc(payload);
        toast.success(`Đã thêm PLC tầng ${payload.floor}; đang kết nối`);
      } else {
        await api.updatePlc(editingPlc, payload);
        toast.success(`Đã lưu PLC tầng ${editingPlc}; đang kết nối lại`);
      }
      closePlcForm();
      await loadPlcs();
    } catch (saveError) {
      toast.error(translateErrorMessage(saveError, 'Không thể lưu cấu hình PLC'));
    } finally {
      setSavingPlc(false);
    }
  };

  const handleDeletePlc = async (plc) => {
    const hasRooms = rooms.some((room) => Number(room.floor) === Number(plc.floor));
    if (hasRooms) {
      toast.error(`Không thể xóa PLC tầng ${plc.floor} vì tầng này vẫn còn phòng`);
      return;
    }
    if (!window.confirm(`Xóa cấu hình PLC tầng ${plc.floor}?`)) return;

    setSavingPlc(true);
    try {
      await api.deletePlc(plc.floor);
      toast.success(`Đã xóa PLC tầng ${plc.floor}`);
      await loadPlcs();
    } catch (deleteError) {
      toast.error(translateErrorMessage(deleteError, 'Không thể xóa cấu hình PLC'));
    } finally {
      setSavingPlc(false);
    }
  };

  return {
    savingPlc,
    editingPlc,
    plcForm,
    setPlcForm,
    openPlcForm,
    openCreatePlcForm,
    closePlcForm,
    handleSavePlc,
    handleDeletePlc,
  };
};

export default usePlcManagement;

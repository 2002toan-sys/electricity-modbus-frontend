import React, { useEffect, useState } from 'react';
import { Bell, Loader2, Pencil, Plus, Power, RefreshCw, Save, Send, Server, Settings, Trash2, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import UserManagementPage from './UserManagementPage';
import { ROOM_STATES, STATE_TRANSITION_DESCRIPTIONS } from '../utils/constants';
import { EMPTY_ROOM, EMPTY_PLC, EMPTY_SETTINGS } from '../features/settings/constants';
import useSettingsData from '../features/settings/hooks/useSettingsData';
import RoomFormModal from '../features/settings/components/RoomFormModal';
import RoomManagementPanel from '../features/settings/components/RoomManagementPanel';
import PlcFormModal from '../features/settings/components/PlcFormModal';
import PlcManagementPanel from '../features/settings/components/PlcManagementPanel';
import GeneralSettingsPanel from '../features/settings/components/GeneralSettingsPanel';
import { buildRoomPayload, buildPlcPayload, buildSystemSettingsPayload } from '../features/settings/utils/settingsPayload';

const SettingsPage = ({ onRoomsChanged, plcStatuses = {}, allPlcsConnected = false }) => {
  const [activeTab, setActiveTab] = useState('rooms');
  const [settings, setSettings] = useState(EMPTY_SETTINGS);
  const [rooms, setRooms] = useState([]);
  const [plcs, setPlcs] = useState([]);
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [plcLoading, setPlcLoading] = useState(true);
  const [settingsLoading, setSettingsLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingPlc, setSavingPlc] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [testingTelegram, setTestingTelegram] = useState(false);
  const [restoringRelays, setRestoringRelays] = useState(false);
  const [error, setError] = useState('');
  const [plcError, setPlcError] = useState('');
  const [settingsError, setSettingsError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [copyingRoom, setCopyingRoom] = useState(null);
  const [form, setForm] = useState(EMPTY_ROOM);
  const [selectedRooms, setSelectedRooms] = useState([]);
  const [deletingRooms, setDeletingRooms] = useState(false);
  const [editingPlc, setEditingPlc] = useState(null);
  const [plcForm, setPlcForm] = useState(null);

  const { loadRooms, loadPlcs, loadSettings } = useSettingsData({
    api,
    setRooms,
    setSelectedRooms,
    setPlcs,
    setSettings,
    setSettingsLoaded,
    setLoading,
    setPlcLoading,
    setSettingsLoading,
    setError,
    setPlcError,
    setSettingsError,
  });

  useEffect(() => {
    loadRooms();
    loadPlcs();
    loadSettings();
  }, [loadPlcs, loadRooms, loadSettings]);

  const openGeneralTab = () => {
    setActiveTab('general');
    if (!settingsLoaded && !settingsLoading) loadSettings();
  };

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

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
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
      toast.error(saveError.message || 'Không thể lưu cấu hình phòng');
    } finally {
      setSaving(false);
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
      toast.error(updateError.message || 'Không thể cập nhật trạng thái phòng');
    }
  };

  const handleDelete = async (room) => {
    if (!window.confirm(`Vô hiệu hóa phòng ${room.room_number}?`)) return;
    try {
      await api.deleteRoom(room.room_number);
      toast.success(`Đã vô hiệu hóa phòng ${room.room_number}`);
      await loadRooms();
      await onRoomsChanged();
    } catch (deleteError) {
      toast.error(deleteError.message || 'Không thể vô hiệu hóa phòng');
    }
  };

  const activeRooms = rooms.filter((room) => Number(room.is_active));
  const selectedActiveRoomCount = activeRooms.filter((room) => (
    selectedRooms.includes(room.room_number)
  )).length;
  const allActiveRoomsSelected = activeRooms.length > 0 &&
    activeRooms.every((room) => selectedRooms.includes(room.room_number));

  const toggleRoomSelection = (roomNumber) => {
    setSelectedRooms((current) => (
      current.includes(roomNumber)
        ? current.filter((selected) => selected !== roomNumber)
        : [...current, roomNumber]
    ));
  };

  const toggleAllActiveRooms = (checked) => {
    setSelectedRooms((current) => {
      const activeRoomNumbers = activeRooms.map((room) => room.room_number);
      if (checked) {
        return [...new Set([...current, ...activeRoomNumbers])];
      }
      return current.filter((roomNumber) => !activeRoomNumbers.includes(roomNumber));
    });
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
          failedRooms.push(`${roomNumber}: ${deleteError.message || 'Không thể vô hiệu hóa'}`);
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
      toast.error(saveError.message || 'Không thể lưu cấu hình PLC');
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
      toast.error(deleteError.message || 'Không thể xóa cấu hình PLC');
    } finally {
      setSavingPlc(false);
    }
  };

  const handleSaveSettings = async (event) => {
    event.preventDefault();
    setSavingSettings(true);
    try {
      const payload = buildSystemSettingsPayload(settings);

      const result = await api.updateSystemSettings(payload);
      setSettings({
        ...EMPTY_SETTINGS,
        ...result.settings,
        cors_origins: (result.settings.cors_origins || []).join('\n'),
        telegram_bot_token: '',
        email_password: '',
      });
      toast.success(result.restartRequired
        ? 'Đã lưu cấu hình. Cần khởi động lại backend để áp dụng cổng, keep-alive hoặc rate limit mới.'
        : 'Đã lưu cấu hình hệ thống');
    } catch (saveError) {
      toast.error(saveError.message || 'Không thể lưu cấu hình hệ thống');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleTestTelegram = async () => {
    setTestingTelegram(true);
    try {
      const result = await api.testTelegram();
      toast.success(result.message || 'Đã gửi tin nhắn kiểm tra Telegram');
    } catch (testError) {
      toast.error(testError.message || 'Không thể gửi tin nhắn kiểm tra Telegram');
    } finally {
      setTestingTelegram(false);
    }
  };

  const handleRestoreSavedRelays = async () => {
    if (!window.confirm('Khôi phục ngay relay A (Main) và B (Sub) theo trạng thái đã lưu của từng phòng?')) {
      return;
    }

    setRestoringRelays(true);
    try {
      const result = await api.restoreSavedRelays();
      const message =
        `Đã khôi phục ${result.restored.length} relay; bỏ qua ${result.skipped.length} relay`;
      if (result.skipped.length > 0) toast.error(message);
      else toast.success(message);
    } catch (restoreError) {
      toast.error(restoreError.message || 'Không thể khôi phục trạng thái relay đã lưu');
    } finally {
      setRestoringRelays(false);
    }
  };

  const refreshCurrentTab = {
    rooms: loadRooms,
    plcs: loadPlcs,
    general: loadSettings,
  }[activeTab];
  const currentTabLoading = {
    rooms: loading,
    plcs: plcLoading,
    general: settingsLoading,
  }[activeTab];

  return (
    <div className="h-full overflow-y-auto bg-white p-4 sm:p-6">
      <div className="w-full">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
              <Settings className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800">Cài đặt hệ thống</h2>
              <p className="text-sm text-slate-500">Quản lý cấu hình phòng và PLC Modbus</p>
            </div>
          </div>
          <div className="flex gap-2">
            {activeTab !== 'users' && (
              <button
                type="button"
                onClick={refreshCurrentTab}
                disabled={currentTabLoading}
                className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                <RefreshCw className={`h-4 w-4 ${currentTabLoading ? 'animate-spin' : ''}`} />
                Làm mới
              </button>
            )}
            {activeTab === 'rooms' && (
              <>
                {selectedActiveRoomCount > 0 && (
                  <button
                    type="button"
                    onClick={handleDeleteSelectedRooms}
                    disabled={deletingRooms}
                    className="flex items-center gap-2 rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                  >
                    {deletingRooms
                      ? <Loader2 className="h-4 w-4 animate-spin" />
                      : <Trash2 className="h-4 w-4" />}
                    Vô hiệu hóa đã chọn ({selectedActiveRoomCount})
                  </button>
                )}
                <button
                  type="button"
                  onClick={openCreateForm}
                  className="flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  <Plus className="h-4 w-4" />
                  Thêm phòng mới
                </button>
              </>
            )}
          </div>
        </div>

        <div className="mb-4 flex gap-2 border-b border-slate-200">
          <button
            type="button"
            onClick={() => setActiveTab('rooms')}
            className={`border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors ${
              activeTab === 'rooms' ? 'border-blue-600 text-blue-700' : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            Quản lý phòng
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('plcs')}
            className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors ${
              activeTab === 'plcs' ? 'border-blue-600 text-blue-700' : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Server className="h-4 w-4" />
            Quản lý PLC
          </button>
          <button
            type="button"
            onClick={openGeneralTab}
            className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors ${
              activeTab === 'general' ? 'border-blue-600 text-blue-700' : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Bell className="h-4 w-4" />
            Cấu hình chung
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('users')}
            className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors ${
              activeTab === 'users' ? 'border-blue-600 text-blue-700' : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Users className="h-4 w-4" />
            Quản lý người dùng
          </button>
        </div>

        <RoomManagementPanel
          activeTab={activeTab}
          error={error}
          loading={loading}
          rooms={rooms}
          activeRooms={activeRooms}
          selectedRooms={selectedRooms}
          allActiveRoomsSelected={allActiveRoomsSelected}
          deletingRooms={deletingRooms}
          toggleAllActiveRooms={toggleAllActiveRooms}
          toggleRoomSelection={toggleRoomSelection}
          openEditForm={openEditForm}
          openCreateForm={openCreateForm}
          handleToggleActive={handleToggleActive}
          handleDelete={handleDelete}
        />

        <PlcManagementPanel
          activeTab={activeTab}
          plcs={plcs}
          plcStatuses={plcStatuses}
          allPlcsConnected={allPlcsConnected}
          plcError={plcError}
          plcLoading={plcLoading}
          rooms={rooms}
          savingPlc={savingPlc}
          openCreatePlcForm={openCreatePlcForm}
          openPlcForm={openPlcForm}
          handleDeletePlc={handleDeletePlc}
        />

        <GeneralSettingsPanel
          activeTab={activeTab}
          settingsError={settingsError}
          loadSettings={loadSettings}
          settingsLoading={settingsLoading}
          handleSaveSettings={handleSaveSettings}
          settingsLoaded={settingsLoaded}
          settings={settings}
          setSettings={setSettings}
          restoringRelays={restoringRelays}
          handleRestoreSavedRelays={handleRestoreSavedRelays}
          testingTelegram={testingTelegram}
          handleTestTelegram={handleTestTelegram}
          savingSettings={savingSettings}
        />
      </div>

      {activeTab === 'users' && <UserManagementPage />}

      <RoomFormModal
        open={formOpen}
        editingRoom={editingRoom}
        copyingRoom={copyingRoom}
        form={form}
        setForm={setForm}
        closeForm={closeForm}
        handleSave={handleSave}
        saving={saving}
      />

      <PlcFormModal
        open={Boolean(plcForm)}
        editingPlc={editingPlc}
        plcForm={plcForm}
        setPlcForm={setPlcForm}
        closePlcForm={closePlcForm}
        handleSavePlc={handleSavePlc}
        savingPlc={savingPlc}
      />
    </div>
  );
};

export default SettingsPage;

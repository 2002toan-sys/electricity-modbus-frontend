import React from 'react';
import { Copy, Loader2, Pencil, Power, Trash2 } from 'lucide-react';

const RoomManagementPanel = ({
  activeTab,
  error,
  loading,
  rooms,
  activeRooms,
  selectedRooms,
  allActiveRoomsSelected,
  deletingRooms,
  toggleAllActiveRooms,
  toggleRoomSelection,
  openEditForm,
  openCreateForm,
  handleToggleActive,
  handleDelete,
}) => (
  <>
          {activeTab === 'rooms' && error && (
          <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {activeTab === 'rooms' && <div className="w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500">
              <Loader2 className="h-5 w-5 animate-spin" />
              Đang tải danh sách phòng...
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1040px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="w-12 px-4 py-3">
                      <input
                        type="checkbox"
                        aria-label="Chọn tất cả phòng đang bật"
                        checked={allActiveRoomsSelected}
                        onChange={(event) => toggleAllActiveRooms(event.target.checked)}
                        disabled={activeRooms.length === 0 || deletingRooms}
                        className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                      />
                    </th>
                    <th className="px-4 py-3">Phòng</th>
                    <th className="px-4 py-3">Tầng</th>
                    <th className="px-4 py-3">Y Main</th>
                    <th className="px-4 py-3">Y Sub</th>
                    <th className="px-4 py-3">X Input</th>
                    <th className="px-4 py-3">Trạng thái</th>
                    <th className="px-4 py-3">Giao diện</th>
                    <th className="px-4 py-3 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rooms.map((room) => (
                    <tr key={room.room_number} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          aria-label={`Chọn phòng ${room.room_number}`}
                          checked={selectedRooms.includes(room.room_number)}
                          onChange={() => toggleRoomSelection(room.room_number)}
                          disabled={!Number(room.is_active) || deletingRooms}
                          className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 disabled:opacity-40"
                        />
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-800">{room.room_number}</td>
                      <td className="px-4 py-3 text-slate-600">{room.floor}</td>
                      <td className="px-4 py-3 text-slate-600">{room.y_main_coil} / bit {room.y_output_main}</td>
                      <td className="px-4 py-3 text-slate-600">{room.y_sub_coil} / bit {room.y_output_sub}</td>
                      <td className="px-4 py-3 text-slate-600">{room.x_input}</td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          Number(room.is_active) ? 'bg-green-50 text-green-700' : 'bg-slate-100 text-slate-500'
                        }`}>
                          {Number(room.is_active) ? 'Đang bật' : 'Đã tắt'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          Number(room.show_in_ui ?? 1) ? 'bg-blue-50 text-blue-700' : 'bg-amber-50 text-amber-700'
                        }`}>
                          {Number(room.show_in_ui ?? 1) ? 'Đang hiển thị' : 'Ẩn khỏi giao diện'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <button
                            type="button"
                            title="Chỉnh sửa"
                            onClick={() => openEditForm(room)}
                            disabled={deletingRooms}
                            className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-700 disabled:opacity-40"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            title="Sao chép cấu hình phòng"
                            aria-label={`Sao chép cấu hình phòng ${room.room_number}`}
                            onClick={() => openCreateForm(room)}
                            disabled={deletingRooms}
                            className="rounded-lg p-2 text-slate-500 hover:bg-green-50 hover:text-green-700 disabled:opacity-40"
                          >
                            <Copy className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            title={Number(room.is_active) ? 'Vô hiệu hóa' : 'Kích hoạt'}
                            onClick={() => handleToggleActive(room)}
                            disabled={deletingRooms}
                            className="rounded-lg p-2 text-slate-500 hover:bg-amber-50 hover:text-amber-700 disabled:opacity-40"
                          >
                            <Power className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            title="Vô hiệu hóa phòng"
                            onClick={() => handleDelete(room)}
                            disabled={deletingRooms || !Number(room.is_active)}
                            className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-30"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {rooms.length === 0 && (
                    <tr>
                      <td colSpan="9" className="px-4 py-12 text-center text-slate-500">
                        Chưa có cấu hình phòng nào.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>}
  </>
);

export default RoomManagementPanel;

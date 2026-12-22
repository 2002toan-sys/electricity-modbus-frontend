import React from 'react';
import { Loader2, Pencil, Plus, Trash2 } from 'lucide-react';

const PlcManagementPanel = ({
  activeTab,
  plcs,
  plcStatuses,
  allPlcsConnected,
  plcError,
  plcLoading,
  rooms,
  savingPlc,
  openCreatePlcForm,
  openPlcForm,
  handleDeletePlc,
}) => (
  <>
          {activeTab === 'plcs' && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={openCreatePlcForm}
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                <Plus className="h-4 w-4" />
                Thêm PLC
              </button>
            </div>
            <div className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-medium ${
              allPlcsConnected
                ? 'border-green-200 bg-green-50 text-green-700'
                : 'border-amber-200 bg-amber-50 text-amber-800'
            }`}>
              <span>{allPlcsConnected ? 'Tất cả PLC đang kết nối' : 'Có PLC đang mất kết nối hoặc chưa có trạng thái'}</span>
              <span>{Object.values(plcStatuses).filter(Boolean).length}/{plcs.length} kết nối</span>
            </div>
            {plcError && (
              <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {plcError}
              </div>
            )}
            <div className="w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              {plcLoading ? (
                <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Đang tải danh sách PLC...
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[1050px] text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                      <tr>
                        <th className="px-4 py-3">Tầng</th>
                        <th className="px-4 py-3">Địa chỉ PLC</th>
                        <th className="px-4 py-3">Cổng</th>
                        <th className="px-4 py-3">Mã thiết bị</th>
                        <th className="px-4 py-3">Thời gian chờ</th>
                        <th className="px-4 py-3">Thanh ghi</th>
                        <th className="px-4 py-3">Kết nối</th>
                        <th className="px-4 py-3 text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {plcs.map((plc) => {
                        const isConnected = Boolean(plcStatuses[plc.floor] ?? plc.connected);
                        return (
                          <tr key={plc.floor} className="hover:bg-slate-50/70">
                            <td className="px-4 py-3 font-semibold text-slate-800">{plc.floor}</td>
                            <td className="px-4 py-3 text-slate-600">{plc.ip}</td>
                            <td className="px-4 py-3 text-slate-600">{plc.port}</td>
                            <td className="px-4 py-3 text-slate-600">{plc.slave_id}</td>
                            <td className="px-4 py-3 text-slate-600">{plc.timeout} ms</td>
                            <td className="px-4 py-3 text-slate-600">{plc.start_address}–{plc.start_address + plc.register_count - 1}</td>
                            <td className="px-4 py-3">
                              <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                                isConnected ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                              }`}>
                                {isConnected ? 'Đã kết nối' : 'Mất kết nối'}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-right">
                              <button
                                type="button"
                                title="Chỉnh sửa cấu hình PLC"
                                onClick={() => openPlcForm(plc)}
                                disabled={savingPlc}
                                className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-700"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                title={rooms.some((room) => Number(room.floor) === Number(plc.floor))
                                  ? 'Không thể xóa PLC đang có phòng'
                                  : 'Xóa cấu hình PLC'}
                                onClick={() => handleDeletePlc(plc)}
                                disabled={savingPlc || rooms.some((room) => Number(room.floor) === Number(plc.floor))}
                                className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-30"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                      {plcs.length === 0 && (
                        <tr>
                          <td colSpan="8" className="px-4 py-12 text-center text-slate-500">Chưa có cấu hình PLC nào.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
  </>
);

export default PlcManagementPanel;

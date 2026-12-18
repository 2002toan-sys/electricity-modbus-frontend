import React from 'react';
import { Loader2, Save, X } from 'lucide-react';
import { FIELD_CONFIG } from '../constants';

export default function RoomFormModal({ open, editingRoom, copyingRoom, form, setForm, closeForm, handleSave, saving }) {
  return (
    <>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="max-h-[95vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <h3 className="font-bold text-slate-800">{editingRoom ? `Sửa phòng ${editingRoom}` : copyingRoom ? `Sao chép cấu hình phòng ${copyingRoom}` : 'Thêm phòng mới'}</h3>
                <p className="mt-1 text-xs text-slate-500">Nhập số phòng, tầng và địa chỉ/bit Modbus</p>
              </div>
              <button type="button" onClick={closeForm} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4 p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium text-slate-700">
                  Số phòng
                  <input
                    required
                    pattern="[1-9][0-9]{0,7}"
                    disabled={editingRoom !== null}
                    value={form.room_number}
                    onChange={(event) => setForm({ ...form, room_number: event.target.value })}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                  />
                </label>
                {FIELD_CONFIG.map(({ name, label, min, max }) => (
                  <label key={name} className="text-sm font-medium text-slate-700">
                    {label}
                    <input
                      type="number"
                      required
                      min={min}
                      max={max}
                      step="1"
                      value={form[name]}
                      onChange={(event) => setForm({ ...form, [name]: event.target.value })}
                      className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </label>
                ))}
                <label className="text-sm font-medium text-slate-700 sm:col-span-2">
                  Mô tả
                  <input
                    maxLength="200"
                    value={form.description || ''}
                    onChange={(event) => setForm({ ...form, description: event.target.value })}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </label>
                <label className="flex items-center gap-2 text-sm font-medium text-slate-700 sm:col-span-2">
                  <input
                    type="checkbox"
                    checked={Number(form.is_active) === 1}
                    onChange={(event) => setForm({ ...form, is_active: event.target.checked ? 1 : 0 })}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  Kích hoạt phòng
                </label>
                <label className="flex items-center gap-2 text-sm font-medium text-slate-700 sm:col-span-2">
                  <input
                    type="checkbox"
                    checked={Number(form.show_in_ui) === 1}
                    onChange={(event) => setForm({
                      ...form,
                      show_in_ui: event.target.checked ? 1 : 0
                    })}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  Hiển thị phòng trên giao diện (bỏ chọn vẫn có thể điều khiển qua API)
                </label>
              </div>
              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                <button type="button" onClick={closeForm} className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100">
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  Lưu cấu hình
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

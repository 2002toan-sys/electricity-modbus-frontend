import React from 'react';
import { Loader2, Save, X } from 'lucide-react';
import { PLC_FIELDS } from '../constants';

export default function PlcFormModal({ open, editingPlc, plcForm, setPlcForm, closePlcForm, handleSavePlc, savingPlc }) {
  return (
    <>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="max-h-[95vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <h3 className="font-bold text-slate-800">{editingPlc === null ? 'Thêm PLC mới' : `Cấu hình PLC tầng ${editingPlc}`}</h3>
                <p className="mt-1 text-xs text-slate-500">Lưu cấu hình sẽ ngắt kết nối hiện tại và kết nối lại PLC</p>
              </div>
              <button type="button" onClick={closePlcForm} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSavePlc} className="space-y-4 p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                {editingPlc === null && (
                  <label className="text-sm font-medium text-slate-700">
                    Tầng
                    <input
                      type="number"
                      required
                      min="1"
                      max="99"
                      step="1"
                      value={plcForm.floor}
                      onChange={(event) => setPlcForm({ ...plcForm, floor: event.target.value })}
                      className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </label>
                )}
                {PLC_FIELDS.map(({ name, label, type, min, max }) => (
                  <label key={name} className="text-sm font-medium text-slate-700">
                    {label}
                    <input
                      type={type}
                      required
                      min={min}
                      max={max}
                      step={type === 'number' ? '1' : undefined}
                      value={plcForm[name]}
                      onChange={(event) => setPlcForm({ ...plcForm, [name]: event.target.value })}
                      className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </label>
                ))}
              </div>
              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                <button type="button" onClick={closePlcForm} className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100">
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={savingPlc}
                  className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {savingPlc ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  Lưu và kết nối lại
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

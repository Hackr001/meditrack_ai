'use client';

import React, { useState, useEffect } from 'react';
import { X, Clock, Calendar, Bell, Volume2, AlertCircle } from 'lucide-react';

interface ReminderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  medicines: any[];
  initialData?: any;
}

export default function ReminderModal({
  isOpen,
  onClose,
  onSuccess,
  medicines,
  initialData,
}: ReminderModalProps) {
  const [medicineId, setMedicineId] = useState('');
  const [reminderTime, setReminderTime] = useState('08:00');
  const [dosage, setDosage] = useState('1 tablet');
  const [daysOfWeek, setDaysOfWeek] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);
  const [sound, setSound] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  useEffect(() => {
    if (initialData) {
      setMedicineId(initialData.medicineId || '');
      setReminderTime(initialData.reminderTime || '08:00');
      setDosage(initialData.dosage || '1 dose');
      setDaysOfWeek(initialData.daysOfWeek || [0, 1, 2, 3, 4, 5, 6]);
      setSound(initialData.sound !== undefined ? initialData.sound : true);
    } else {
      if (medicines.length > 0) {
        setMedicineId(medicines[0].id);
        setDosage(medicines[0].dosage || '1 dose');
      }
      setReminderTime('08:00');
      setDaysOfWeek([0, 1, 2, 3, 4, 5, 6]);
      setSound(true);
    }
  }, [initialData, medicines, isOpen]);

  const handleMedicineChange = (id: string) => {
    setMedicineId(id);
    const m = medicines.find(med => med.id === id);
    if (m) {
      setDosage(m.dosage || '1 dose');
    }
  };

  const toggleDay = (dayIndex: number) => {
    if (daysOfWeek.includes(dayIndex)) {
      if (daysOfWeek.length > 1) {
        setDaysOfWeek(daysOfWeek.filter(d => d !== dayIndex));
      }
    } else {
      setDaysOfWeek([...daysOfWeek, dayIndex].sort());
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!medicineId) {
      setError('Please select a medicine');
      return;
    }

    setLoading(true);
    try {
      const url = initialData?.id ? `/api/reminders/${initialData.id}` : '/api/reminders';
      const method = initialData?.id ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          medicineId,
          reminderTime,
          dosage,
          daysOfWeek,
          sound,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save reminder');
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Error occurred');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl relative animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-brand-50 text-brand-600">
              <Bell className="w-4 h-4" />
            </span>
            <h2 className="text-lg font-bold text-navy-900">
              {initialData?.id ? 'Edit Reminder' : 'Set Medicine Reminder'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mt-3 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-navy-700 mb-1">
              Select Medicine *
            </label>
            <select
              value={medicineId}
              onChange={e => handleMedicineChange(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 bg-white"
              required
            >
              {medicines.map(m => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.strength || m.dosage}) – Stock: {m.quantity}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-navy-700 mb-1">
                Reminder Time *
              </label>
              <input
                type="time"
                value={reminderTime}
                onChange={e => setReminderTime(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-700 mb-1">
                Dose Instructions
              </label>
              <input
                type="text"
                value={dosage}
                onChange={e => setDosage(e.target.value)}
                placeholder="e.g. 1 tablet with water"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-700 mb-2">
              Repeat Days
            </label>
            <div className="flex justify-between gap-1">
              {DAYS.map((day, idx) => {
                const isSelected = daysOfWeek.includes(idx);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(idx)}
                    className={`w-9 h-9 rounded-xl text-xs font-semibold transition-all ${
                      isSelected
                        ? 'bg-brand-600 text-white shadow-sm'
                        : 'bg-slate-100 text-navy-600 hover:bg-slate-200'
                    }`}
                  >
                    {day[0]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-2">
            <label className="flex items-center gap-2.5 text-xs text-navy-700 cursor-pointer">
              <input
                type="checkbox"
                checked={sound}
                onChange={e => setSound(e.target.checked)}
                className="w-4 h-4 text-brand-600 rounded border-slate-300 focus:ring-brand-500"
              />
              <span className="flex items-center gap-1.5 font-medium">
                <Volume2 className="w-3.5 h-3.5 text-brand-600" />
                Play notification chime & vibration
              </span>
            </label>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-navy-600 hover:bg-slate-50 text-xs font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shadow-sm transition-colors"
            >
              {loading ? 'Saving...' : initialData?.id ? 'Update Reminder' : 'Set Reminder'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

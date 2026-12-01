'use client';

import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, Clock, Calendar, AlertCircle, Sparkles } from 'lucide-react';
import { VERIFIED_MEDICINE_DATABASE } from '@/lib/medicineData';

interface AddMedicineModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialData?: any;
}

export default function AddMedicineModal({
  isOpen,
  onClose,
  onSuccess,
  initialData,
}: AddMedicineModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    genericName: '',
    dosage: '1 tablet (500mg)',
    strength: '500 mg',
    form: 'tablet',
    quantity: 30,
    minStockAlert: 7,
    expiryDate: '',
    instructions: 'Take with food and water',
    scheduleTimes: ['08:00'],
    category: 'General Medicine',
    prescribedBy: '',
    notes: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [suggestions, setSuggestions] = useState<any[]>([]);

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || '',
        genericName: initialData.genericName || '',
        dosage: initialData.dosage || '',
        strength: initialData.strength || '',
        form: initialData.form || 'tablet',
        quantity: initialData.quantity !== undefined ? initialData.quantity : 30,
        minStockAlert: initialData.minStockAlert !== undefined ? initialData.minStockAlert : 7,
        expiryDate: initialData.expiryDate || '',
        instructions: initialData.instructions || '',
        scheduleTimes: initialData.scheduleTimes || ['08:00'],
        category: initialData.category || 'General Medicine',
        prescribedBy: initialData.prescribedBy || '',
        notes: initialData.notes || '',
      });
    } else {
      // Default expiry date 1 year from now
      const defaultExp = new Date();
      defaultExp.setFullYear(defaultExp.getFullYear() + 1);
      setFormData({
        name: '',
        genericName: '',
        dosage: '1 tablet (500mg)',
        strength: '500 mg',
        form: 'tablet',
        quantity: 30,
        minStockAlert: 7,
        expiryDate: defaultExp.toISOString().split('T')[0],
        instructions: 'Take with food and water',
        scheduleTimes: ['08:00'],
        category: 'General Medicine',
        prescribedBy: '',
        notes: '',
      });
    }
  }, [initialData, isOpen]);

  // Autocomplete medicine name
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setFormData(prev => ({ ...prev, name: val }));
    if (val.length >= 2) {
      const matches = VERIFIED_MEDICINE_DATABASE.filter(m =>
        m.name.toLowerCase().includes(val.toLowerCase()) ||
        m.genericName.toLowerCase().includes(val.toLowerCase())
      ).slice(0, 4);
      setSuggestions(matches);
    } else {
      setSuggestions([]);
    }
  };

  const selectSuggestion = (med: any) => {
    setFormData(prev => ({
      ...prev,
      name: med.name,
      genericName: med.genericName,
      strength: med.commonDosages[0] || 'Standard dose',
      dosage: `1 tablet (${med.commonDosages[0] || 'dose'})`,
      category: med.category,
      instructions: med.precautions[0] || 'Take as directed',
    }));
    setSuggestions([]);
  };

  const addScheduleTime = () => {
    setFormData(prev => ({
      ...prev,
      scheduleTimes: [...prev.scheduleTimes, '12:00'],
    }));
  };

  const removeScheduleTime = (idx: number) => {
    setFormData(prev => ({
      ...prev,
      scheduleTimes: prev.scheduleTimes.filter((_, i) => i !== idx),
    }));
  };

  const updateScheduleTime = (idx: number, val: string) => {
    const updated = [...formData.scheduleTimes];
    updated[idx] = val;
    setFormData(prev => ({ ...prev, scheduleTimes: updated }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.name.trim()) {
      setError('Medicine name is required');
      return;
    }

    if (!formData.expiryDate) {
      setError('Expiry date is required');
      return;
    }

    setLoading(true);
    try {
      const url = initialData?.id ? `/api/medicines/${initialData.id}` : '/api/medicines';
      const method = initialData?.id ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save medicine');
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-xl w-full p-6 sm:p-7 shadow-2xl relative my-8 animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-xl font-bold text-navy-900">
              {initialData?.id ? 'Edit Medicine' : 'Add New Medicine'}
            </h2>
            <p className="text-xs text-navy-500 mt-0.5">
              Fill in medication parameters and automatic reminder schedules.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Name & Autocomplete */}
          <div className="relative">
            <label className="block text-xs font-semibold text-navy-700 mb-1">
              Medicine Name *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={handleNameChange}
              placeholder="e.g. Metformin, Atorvastatin, Amoxicillin"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              required
            />
            {suggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-lg z-20 overflow-hidden divide-y divide-slate-100">
                {suggestions.map(s => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => selectSuggestion(s)}
                    className="w-full px-3.5 py-2.5 text-left text-xs hover:bg-brand-50 transition-colors flex items-center justify-between"
                  >
                    <div>
                      <span className="font-semibold text-navy-900">{s.name}</span>
                      <span className="text-navy-500 ml-1.5 font-normal">({s.genericName})</span>
                    </div>
                    <span className="text-[10px] bg-brand-100 text-brand-700 px-2 py-0.5 rounded-full font-medium">
                      {s.category}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-navy-700 mb-1">
                Generic Name
              </label>
              <input
                type="text"
                value={formData.genericName}
                onChange={e => setFormData({ ...formData, genericName: e.target.value })}
                placeholder="e.g. Metformin Hydrochloride"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-700 mb-1">
                Strength / Dosage *
              </label>
              <input
                type="text"
                value={formData.dosage}
                onChange={e => setFormData({ ...formData, dosage: e.target.value, strength: e.target.value })}
                placeholder="e.g. 500 mg, 1 tablet"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-navy-700 mb-1">
                Dosage Form
              </label>
              <select
                value={formData.form}
                onChange={e => setFormData({ ...formData, form: e.target.value as any })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 bg-white"
              >
                <option value="tablet">Tablet</option>
                <option value="capsule">Capsule</option>
                <option value="syrup">Syrup</option>
                <option value="injection">Injection</option>
                <option value="drops">Drops</option>
                <option value="inhaler">Inhaler</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-700 mb-1">
                Stock Quantity *
              </label>
              <input
                type="number"
                min="0"
                value={formData.quantity}
                onChange={e => setFormData({ ...formData, quantity: parseInt(e.target.value) || 0 })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-700 mb-1">
                Low-Stock Alert at
              </label>
              <input
                type="number"
                min="1"
                value={formData.minStockAlert}
                onChange={e => setFormData({ ...formData, minStockAlert: parseInt(e.target.value) || 5 })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-navy-700 mb-1">
                Expiry Date *
              </label>
              <input
                type="date"
                value={formData.expiryDate}
                onChange={e => setFormData({ ...formData, expiryDate: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-700 mb-1">
                Therapeutic Category
              </label>
              <input
                type="text"
                value={formData.category}
                onChange={e => setFormData({ ...formData, category: e.target.value })}
                placeholder="e.g. Antidiabetic, Antibiotic, Blood Pressure"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>
          </div>

          {/* Schedule Times */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-navy-700 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-brand-600" />
                <span>Daily Reminder Schedule</span>
              </label>
              <button
                type="button"
                onClick={addScheduleTime}
                className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Time</span>
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.scheduleTimes.map((time, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1 text-xs"
                >
                  <input
                    type="time"
                    value={time}
                    onChange={e => updateScheduleTime(idx, e.target.value)}
                    className="bg-transparent text-navy-800 font-medium focus:outline-none text-xs"
                  />
                  {formData.scheduleTimes.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeScheduleTime(idx)}
                      className="text-slate-400 hover:text-rose-500 p-0.5"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-700 mb-1">
              Instructions & Precautions
            </label>
            <input
              type="text"
              value={formData.instructions}
              onChange={e => setFormData({ ...formData, instructions: e.target.value })}
              placeholder="e.g. Take twice daily with meals. Do not chew."
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-navy-600 hover:bg-slate-50 text-xs font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shadow-sm transition-colors flex items-center gap-1.5"
            >
              {loading ? 'Saving...' : initialData?.id ? 'Update Medicine' : 'Save to Inventory'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

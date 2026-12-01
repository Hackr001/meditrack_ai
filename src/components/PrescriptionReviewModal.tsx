'use client';

import React, { useState } from 'react';
import {
  X,
  CheckCircle,
  AlertTriangle,
  HelpCircle,
  Pill,
  Sparkles,
  ShieldCheck,
  Plus,
  Trash2,
  Calendar,
  User,
  Building,
} from 'lucide-react';

interface ExtractedMed {
  name: string;
  genericName?: string;
  strength?: string;
  dosage?: string;
  frequency?: string;
  duration?: string;
  instructions?: string;
  confidence: 'high' | 'medium' | 'low';
  isConfirmed: boolean;
  notes?: string;
  quantity?: number;
  category?: string;
}

interface PrescriptionReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  scanData: {
    doctorName?: string;
    patientName?: string;
    clinicName?: string;
    prescriptionDate?: string;
    rawText?: string;
    medicines: ExtractedMed[];
    warnings?: string[];
    prescriptionId?: string;
  };
  onConfirmed: () => void;
}

export default function PrescriptionReviewModal({
  isOpen,
  onClose,
  scanData,
  onConfirmed,
}: PrescriptionReviewModalProps) {
  const [medicines, setMedicines] = useState<ExtractedMed[]>(
    (scanData.medicines || []).map(m => ({
      ...m,
      isConfirmed: m.confidence === 'high',
      quantity: 30,
    }))
  );

  const [createReminders, setCreateReminders] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const toggleConfirm = (idx: number) => {
    const updated = [...medicines];
    updated[idx].isConfirmed = !updated[idx].isConfirmed;
    setMedicines(updated);
  };

  const updateField = (idx: number, field: keyof ExtractedMed, value: any) => {
    const updated = [...medicines];
    updated[idx] = { ...updated[idx], [field]: value };
    setMedicines(updated);
  };

  const removeMedicine = (idx: number) => {
    setMedicines(medicines.filter((_, i) => i !== idx));
  };

  const addNewItem = () => {
    setMedicines([
      ...medicines,
      {
        name: 'New Medicine',
        strength: '500 mg',
        dosage: '1 tablet',
        frequency: 'Twice daily',
        duration: '30 days',
        instructions: 'Take with food',
        confidence: 'high',
        isConfirmed: true,
        quantity: 30,
      },
    ]);
  };

  const confirmedCount = medicines.filter(m => m.isConfirmed).length;

  const handleFinalSave = async () => {
    setError('');
    const confirmedMeds = medicines.filter(m => m.isConfirmed);

    if (confirmedMeds.length === 0) {
      setError('Please review and check at least one medicine to confirm.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/ocr/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prescriptionId: scanData.prescriptionId,
          medicines: confirmedMeds,
          createReminders,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to confirm medicines');
      }

      onConfirmed();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  const getConfidenceBadge = (confidence: string) => {
    switch (confidence) {
      case 'high':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle className="w-3 h-3 text-emerald-600" /> Confident
          </span>
        );
      case 'medium':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
            <AlertTriangle className="w-3 h-3 text-amber-600" /> Review Needed
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
            <HelpCircle className="w-3 h-3 text-rose-600" /> Uncertain / Check Rx
          </span>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-3xl w-full p-6 sm:p-7 shadow-2xl relative my-8 animate-in fade-in zoom-in-95">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-brand-50 text-brand-600">
                <Sparkles className="w-4 h-4" />
              </span>
              <h2 className="text-xl font-bold text-navy-900">
                Review & Confirm Prescription
              </h2>
            </div>
            <p className="text-xs text-navy-500 mt-1">
              Verify all AI-extracted medications. Only medicines with checked confirmation boxes will be saved.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Prescription Metadata */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 my-4 p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs text-navy-700">
          <div>
            <span className="text-navy-400 block text-[10px] font-semibold uppercase">Doctor</span>
            <span className="font-semibold">{scanData.doctorName || 'Not specified'}</span>
          </div>
          <div>
            <span className="text-navy-400 block text-[10px] font-semibold uppercase">Patient</span>
            <span className="font-semibold">{scanData.patientName || 'Sarah Mitchell'}</span>
          </div>
          <div>
            <span className="text-navy-400 block text-[10px] font-semibold uppercase">Clinic</span>
            <span className="font-semibold truncate block">{scanData.clinicName || 'Medical Practice'}</span>
          </div>
          <div>
            <span className="text-navy-400 block text-[10px] font-semibold uppercase">Date</span>
            <span className="font-semibold">{scanData.prescriptionDate || 'Recent'}</span>
          </div>
        </div>

        {/* Safety Warning */}
        <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200 text-amber-800 text-xs flex items-start gap-2.5 mb-4">
          <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">Medical Safety Check:</span> MediTrack AI never guesses unclear handwriting or illegible dosages. If any field appears uncertain, check the original physical prescription or contact your pharmacist.
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Extracted Medicines Cards */}
        <div className="space-y-3.5 max-h-[380px] overflow-y-auto pr-1">
          {medicines.map((med, idx) => (
            <div
              key={idx}
              className={`p-4 rounded-xl border transition-all ${
                med.isConfirmed
                  ? 'border-brand-300 bg-brand-50/20 shadow-sm'
                  : 'border-slate-200 bg-white opacity-85'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id={`confirm-${idx}`}
                    checked={med.isConfirmed}
                    onChange={() => toggleConfirm(idx)}
                    className="w-4 h-4 text-brand-600 rounded border-slate-300 focus:ring-brand-500 cursor-pointer"
                  />
                  <label
                    htmlFor={`confirm-${idx}`}
                    className="font-bold text-navy-900 text-sm cursor-pointer"
                  >
                    Confirm for Inventory
                  </label>
                  {getConfidenceBadge(med.confidence)}
                </div>

                <button
                  type="button"
                  onClick={() => removeMedicine(idx)}
                  className="text-xs text-rose-500 hover:text-rose-700 flex items-center gap-1 self-end sm:self-auto"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove</span>
                </button>
              </div>

              {/* Editable Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3">
                <div>
                  <label className="block text-[11px] font-semibold text-navy-600 mb-1">
                    Medicine Name
                  </label>
                  <input
                    type="text"
                    value={med.name}
                    onChange={e => updateField(idx, 'name', e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-navy-600 mb-1">
                    Strength
                  </label>
                  <input
                    type="text"
                    value={med.strength || ''}
                    onChange={e => updateField(idx, 'strength', e.target.value)}
                    placeholder="e.g. 500 mg"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-navy-600 mb-1">
                    Dosage / Form
                  </label>
                  <input
                    type="text"
                    value={med.dosage || ''}
                    onChange={e => updateField(idx, 'dosage', e.target.value)}
                    placeholder="e.g. 1 tablet"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-navy-600 mb-1">
                    Frequency
                  </label>
                  <input
                    type="text"
                    value={med.frequency || ''}
                    onChange={e => updateField(idx, 'frequency', e.target.value)}
                    placeholder="e.g. Twice daily with meals"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-navy-600 mb-1">
                    Duration
                  </label>
                  <input
                    type="text"
                    value={med.duration || ''}
                    onChange={e => updateField(idx, 'duration', e.target.value)}
                    placeholder="e.g. 30 days"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-navy-600 mb-1">
                    Quantity to Add
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={med.quantity || 30}
                    onChange={e => updateField(idx, 'quantity', parseInt(e.target.value) || 30)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                  />
                </div>
              </div>

              {med.notes && (
                <p className="mt-2 text-[11px] text-navy-500 italic bg-slate-50 px-2.5 py-1 rounded-md">
                  Note: {med.notes}
                </p>
              )}
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={addNewItem}
          className="mt-3 text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Another Medicine Manually</span>
        </button>

        {/* Footer Actions */}
        <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-xs font-medium text-navy-700 cursor-pointer">
            <input
              type="checkbox"
              checked={createReminders}
              onChange={e => setCreateReminders(e.target.checked)}
              className="w-4 h-4 text-brand-600 rounded border-slate-300 focus:ring-brand-500"
            />
            <span>Automatically create daily reminders for confirmed medicines</span>
          </label>

          <div className="flex items-center gap-2.5 self-end sm:self-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-navy-600 hover:bg-slate-50 text-xs font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={submitting || confirmedCount === 0}
              onClick={handleFinalSave}
              className="px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white text-xs font-semibold shadow-sm transition-colors flex items-center gap-1.5"
            >
              <CheckCircle className="w-4 h-4" />
              <span>
                {submitting
                  ? 'Saving...'
                  : `Save ${confirmedCount} Medicine${confirmedCount === 1 ? '' : 's'} to Inventory`}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

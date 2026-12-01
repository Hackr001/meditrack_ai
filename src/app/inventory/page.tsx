'use client';

import React, { useState, useEffect } from 'react';
import {
  Pill,
  Plus,
  Search,
  Filter,
  AlertTriangle,
  Calendar,
  Clock,
  Edit2,
  Trash2,
  CheckCircle2,
  TrendingDown,
  ShieldAlert,
  ArrowUpDown,
} from 'lucide-react';
import AddMedicineModal from '@/components/AddMedicineModal';

export default function InventoryPage() {
  const [medicines, setMedicines] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'low_stock' | 'expiring' | 'tablets' | 'capsules'>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingMed, setEditingMed] = useState<any>(null);
  const [toastMessage, setToastMessage] = useState('');

  const loadMedicines = async () => {
    try {
      const res = await fetch('/api/medicines');
      if (res.ok) {
        const data = await res.json();
        setMedicines(data.medicines || []);
      }
    } catch (err) {
      console.error('Failed to load medicines:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMedicines();
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete ${name} from your inventory?`)) return;

    try {
      const res = await fetch(`/api/medicines/${id}`, { method: 'DELETE' });
      if (res.ok) {
        showToast(`✓ Removed ${name} from inventory`);
        loadMedicines();
      }
    } catch (err) {
      console.error('Delete error:', err);
    }
  };

  const handleTakeDose = async (med: any) => {
    try {
      const res = await fetch('/api/medicines/take', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          medicineId: med.id,
          scheduledTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          status: 'taken',
        }),
      });

      const data = await res.json();
      if (res.ok) {
        showToast(`✓ Logged dose for ${med.name}. Stock: ${data.medicine.quantity} left.`);
        loadMedicines();
      }
    } catch (err) {
      console.error('Take dose error:', err);
    }
  };

  // Filter & Search
  const now = new Date();
  const filteredMedicines = medicines.filter(m => {
    const matchesSearch =
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (m.genericName && m.genericName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      m.category.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (activeFilter === 'low_stock') {
      return m.quantity <= m.minStockAlert;
    }
    if (activeFilter === 'expiring') {
      const exp = new Date(m.expiryDate);
      const diffDays = Math.ceil((exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      return diffDays >= 0 && diffDays <= 30;
    }
    if (activeFilter === 'tablets') {
      return m.form === 'tablet';
    }
    if (activeFilter === 'capsules') {
      return m.form === 'capsule';
    }
    return true;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-navy-900 text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-2.5 text-xs font-semibold animate-in slide-in-from-bottom-3">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-navy-900 flex items-center gap-2.5">
            <Pill className="w-6 h-6 text-brand-600" />
            <span>Medicine Inventory</span>
          </h1>
          <p className="text-xs sm:text-sm text-navy-500 mt-1">
            Track remaining pill counts, strengths, expiration dates, and low-stock alert thresholds.
          </p>
        </div>

        <button
          onClick={() => {
            setEditingMed(null);
            setIsAddModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shadow-sm transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Medicine Manually</span>
        </button>
      </div>

      {/* Search and Filters Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-card flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-navy-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search by drug name, generic name, or category..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setActiveFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeFilter === 'all'
                ? 'bg-navy-900 text-white'
                : 'bg-slate-100 text-navy-600 hover:bg-slate-200'
            }`}
          >
            All ({medicines.length})
          </button>
          <button
            onClick={() => setActiveFilter('low_stock')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1 ${
              activeFilter === 'low_stock'
                ? 'bg-amber-600 text-white'
                : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
            }`}
          >
            <TrendingDown className="w-3.5 h-3.5" />
            <span>Low Stock</span>
          </button>
          <button
            onClick={() => setActiveFilter('expiring')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1 ${
              activeFilter === 'expiring'
                ? 'bg-rose-600 text-white'
                : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Expiring &lt;30d</span>
          </button>
        </div>
      </div>

      {/* Inventory Cards Grid */}
      {loading ? (
        <div className="text-center py-16 text-navy-400 text-xs">
          Loading your medicines...
        </div>
      ) : filteredMedicines.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center">
          <Pill className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-navy-800">No medicines found</h3>
          <p className="text-xs text-navy-500 mt-1 max-w-sm mx-auto">
            {searchQuery
              ? 'No medications match your search criteria. Try a different term or clear filters.'
              : 'Your inventory is empty. Add your first medicine or scan a prescription to get started.'}
          </p>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold"
          >
            <Plus className="w-4 h-4" />
            <span>Add Medicine</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredMedicines.map(med => {
            const isLow = med.quantity <= med.minStockAlert;
            const expDate = new Date(med.expiryDate);
            const diffDays = Math.ceil((expDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
            const isExpiring = diffDays >= 0 && diffDays <= 30;
            const isExpired = diffDays < 0;

            const percent = Math.min(
              100,
              Math.round((med.quantity / Math.max(1, med.initialQuantity || 30)) * 100)
            );

            return (
              <div
                key={med.id}
                className={`bg-white rounded-2xl p-5 border transition-all shadow-card hover:shadow-card-hover flex flex-col justify-between ${
                  isLow
                    ? 'border-amber-300 ring-1 ring-amber-200'
                    : isExpiring
                    ? 'border-rose-300 ring-1 ring-rose-200'
                    : 'border-slate-200/80'
                }`}
              >
                <div>
                  {/* Top Badges */}
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                    <span className="text-[11px] font-semibold bg-brand-50 text-brand-700 px-2.5 py-0.5 rounded-full border border-brand-100">
                      {med.category || 'General'}
                    </span>
                    <div className="flex items-center gap-1">
                      {isLow && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                          <TrendingDown className="w-3 h-3" /> Low Stock
                        </span>
                      )}
                      {isExpiring && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-rose-100 text-rose-800 px-2 py-0.5 rounded-full">
                          <AlertTriangle className="w-3 h-3" /> Expires in {diffDays}d
                        </span>
                      )}
                      {isExpired && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-rose-600 text-white px-2 py-0.5 rounded-full">
                          Expired
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Title & Strength */}
                  <div className="mt-3">
                    <h3 className="text-base font-bold text-navy-900">{med.name}</h3>
                    {med.genericName && (
                      <p className="text-xs text-navy-500 font-medium">
                        Generic: {med.genericName}
                      </p>
                    )}
                    <p className="text-xs text-brand-700 font-semibold mt-0.5">
                      {med.dosage} ({med.strength}) • {med.form}
                    </p>
                  </div>

                  {/* Stock Progress Bar */}
                  <div className="mt-4 p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-navy-500 font-medium">Remaining Stock:</span>
                      <span className="font-bold text-navy-900">
                        <strong className={isLow ? 'text-amber-600' : 'text-brand-700'}>
                          {med.quantity}
                        </strong>{' '}
                        units (Min alert: {med.minStockAlert})
                      </span>
                    </div>
                    <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isLow ? 'bg-amber-500' : 'bg-brand-600'
                        }`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>

                  {/* Schedule Times & Expiry */}
                  <div className="mt-3.5 space-y-2 text-xs text-navy-600">
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-navy-400 shrink-0" />
                      <span>
                        Schedule:{' '}
                        {med.scheduleTimes && med.scheduleTimes.length > 0 ? (
                          <span className="font-semibold text-navy-800">
                            {med.scheduleTimes.join(', ')}
                          </span>
                        ) : (
                          'No regular schedule'
                        )}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-navy-400 shrink-0" />
                      <span>
                        Expiry:{' '}
                        <span
                          className={`font-semibold ${
                            isExpiring || isExpired ? 'text-rose-600' : 'text-navy-800'
                          }`}
                        >
                          {med.expiryDate}
                        </span>
                      </span>
                    </div>

                    {med.instructions && (
                      <p className="text-[11px] text-navy-500 italic mt-1 bg-white p-2 rounded-lg border border-slate-100">
                        "{med.instructions}"
                      </p>
                    )}
                  </div>
                </div>

                {/* Card Actions */}
                <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    onClick={() => handleTakeDose(med)}
                    disabled={med.quantity <= 0}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-50 hover:bg-brand-100 text-brand-700 font-semibold text-xs transition-colors disabled:opacity-40"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-brand-600" />
                    <span>Take Dose (-1)</span>
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        setEditingMed(med);
                        setIsAddModalOpen(true);
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-navy-700 hover:bg-slate-100 transition-colors"
                      title="Edit medicine"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(med.id, med.name)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      title="Delete medicine"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Modal */}
      <AddMedicineModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingMed(null);
        }}
        initialData={editingMed}
        onSuccess={() => {
          showToast(editingMed ? '✓ Medicine updated!' : '✓ Medicine added to inventory!');
          loadMedicines();
        }}
      />
    </div>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import {
  Bell,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  Clock,
  Smartphone,
  Info,
  AlertCircle,
} from 'lucide-react';
import NotificationTester from '@/components/NotificationTester';
import ReminderModal from '@/components/ReminderModal';

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function RemindersPage() {
  const [reminders, setReminders] = useState<any[]>([]);
  const [medicines, setMedicines] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingReminder, setEditingReminder] = useState<any>(null);
  const [toastMessage, setToastMessage] = useState('');

  const loadData = async () => {
    try {
      const [remRes, medRes] = await Promise.all([
        fetch('/api/reminders'),
        fetch('/api/medicines'),
      ]);
      if (remRes.ok) {
        const r = await remRes.json();
        setReminders(r.reminders || []);
      }
      if (medRes.ok) {
        const m = await medRes.json();
        setMedicines(m.medicines || []);
      }
    } catch (err) {
      console.error('Error loading reminders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3200);
  };

  const handleToggle = async (reminder: any) => {
    try {
      const res = await fetch(`/api/reminders/${reminder.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: !reminder.enabled }),
      });
      if (res.ok) {
        showToast(reminder.enabled ? 'Reminder paused.' : 'Reminder activated!');
        loadData();
      }
    } catch (err) {
      console.error('Toggle error:', err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this reminder permanently?')) return;
    try {
      const res = await fetch(`/api/reminders/${id}`, { method: 'DELETE' });
      if (res.ok) {
        showToast('Reminder deleted.');
        loadData();
      }
    } catch (err) {
      console.error('Delete error:', err);
    }
  };

  const sortedReminders = [...reminders].sort((a, b) =>
    a.reminderTime.localeCompare(b.reminderTime)
  );
  const activeCount = reminders.filter(r => r.enabled).length;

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
            <Bell className="w-6 h-6 text-brand-600" />
            <span>Medicine Reminders</span>
          </h1>
          <p className="text-xs sm:text-sm text-navy-500 mt-1">
            {activeCount} active daily reminder{activeCount !== 1 ? 's' : ''} scheduled via native Web Push Notifications.
          </p>
        </div>
        <button
          onClick={() => { setEditingReminder(null); setIsModalOpen(true); }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shadow-sm transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Reminder</span>
        </button>
      </div>

      {/* Mobile Push Setup Component */}
      <NotificationTester />

      {/* PWA Install Guidance Card */}
      <div className="bg-navy-900 rounded-2xl p-5 sm:p-6 text-white relative overflow-hidden">
        <div className="absolute right-0 top-0 w-40 h-full opacity-5 pointer-events-none">
          <Smartphone className="w-40 h-40 absolute -right-10 top-5" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-brand-400" />
              <span>Install MediTrack AI as a Mobile App (PWA)</span>
            </h3>
            <p className="text-xs text-slate-300 mt-2 max-w-xl leading-relaxed">
              For reliable notifications even when your phone screen is off or the browser is closed, install MediTrack as a Progressive Web App (PWA) on your Android or iPhone home screen. The service worker scheduler checks your medication times every minute in the background.
            </p>
          </div>
          <div className="shrink-0">
            <div className="space-y-2 text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-brand-600/30 text-brand-400 flex items-center justify-center font-bold text-[10px]">1</div>
                <span><strong className="text-white">Android Chrome:</strong> Menu (⋮) → "Add to Home screen"</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-brand-600/30 text-brand-400 flex items-center justify-center font-bold text-[10px]">2</div>
                <span><strong className="text-white">iPhone Safari:</strong> Share (□↑) → "Add to Home Screen"</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-brand-600/30 text-brand-400 flex items-center justify-center font-bold text-[10px]">3</div>
                <span>Open the installed app and enable push notifications</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reminders List */}
      {loading ? (
        <div className="text-center py-16 text-navy-400 text-xs">Loading reminders...</div>
      ) : sortedReminders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center shadow-card">
          <Bell className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-navy-800">No reminders configured</h3>
          <p className="text-xs text-navy-500 mt-1">Add a medicine to your inventory and create reminders to receive scheduled mobile notifications.</p>
          <button
            onClick={() => { setEditingReminder(null); setIsModalOpen(true); }}
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold"
          >
            <Plus className="w-4 h-4" />
            <span>Add First Reminder</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {sortedReminders.map(rem => (
            <div
              key={rem.id}
              className={`bg-white rounded-2xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-card transition-all ${
                rem.enabled ? 'border-slate-200/80' : 'border-slate-200/50 opacity-65'
              }`}
            >
              <div className="flex items-center gap-4">
                {/* Time Badge */}
                <div className={`text-center w-16 h-16 shrink-0 rounded-2xl flex flex-col items-center justify-center font-bold border ${
                  rem.enabled
                    ? 'bg-brand-50 border-brand-200 text-brand-800'
                    : 'bg-slate-100 border-slate-200 text-slate-500'
                }`}>
                  <Clock className="w-3.5 h-3.5 mb-0.5 opacity-70" />
                  <span className="text-sm leading-tight">{rem.reminderTime}</span>
                </div>

                <div>
                  <h4 className="text-sm font-bold text-navy-900">{rem.medicineName}</h4>
                  <p className="text-xs text-navy-500 mt-0.5">{rem.dosage}</p>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {DAY_LABELS.map((day, idx) => (
                      <span
                        key={day}
                        className={`text-[10px] font-bold w-6 h-6 rounded-full flex items-center justify-center ${
                          rem.daysOfWeek?.includes(idx)
                            ? 'bg-brand-600 text-white'
                            : 'bg-slate-100 text-slate-400'
                        }`}
                      >
                        {day[0]}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-3 self-end sm:self-auto">
                <button
                  onClick={() => handleToggle(rem)}
                  className={`text-xs font-semibold px-3.5 py-1.5 rounded-lg transition-colors ${
                    rem.enabled
                      ? 'bg-brand-100 text-brand-800 hover:bg-brand-200'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {rem.enabled ? '● Active' : '○ Paused'}
                </button>
                <button
                  onClick={() => { setEditingReminder(rem); setIsModalOpen(true); }}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-navy-700 hover:bg-slate-100 transition-colors"
                  title="Edit reminder"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(rem.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                  title="Delete reminder"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ReminderModal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setEditingReminder(null); }}
        onSuccess={() => { showToast('✓ Reminder saved!'); loadData(); }}
        medicines={medicines}
        initialData={editingReminder}
      />
    </div>
  );
}

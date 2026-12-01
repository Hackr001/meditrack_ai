'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Activity,
  Pill,
  AlertTriangle,
  Clock,
  Calendar,
  CheckCircle2,
  ScanLine,
  Plus,
  Bot,
  Bell,
  ArrowRight,
  TrendingDown,
  Sparkles,
  ShieldAlert,
} from 'lucide-react';
import AddMedicineModal from '@/components/AddMedicineModal';
import NotificationTester from '@/components/NotificationTester';

export default function DashboardPage() {
  const [medicines, setMedicines] = useState<any[]>([]);
  const [reminders, setReminders] = useState<any[]>([]);
  const [doseLogs, setDoseLogs] = useState<any[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const loadData = async () => {
    try {
      const [userRes, medsRes, remRes, logsRes] = await Promise.all([
        fetch('/api/auth/me'),
        fetch('/api/medicines'),
        fetch('/api/reminders'),
        fetch('/api/medicines/logs'),
      ]);

      if (userRes.ok) {
        const u = await userRes.json();
        setCurrentUser(u.user);
      }
      if (medsRes.ok) {
        const m = await medsRes.json();
        setMedicines(m.medicines || []);
      }
      if (remRes.ok) {
        const r = await remRes.json();
        setReminders(r.reminders || []);
      }
      if (logsRes.ok) {
        const l = await logsRes.json();
        setDoseLogs(l.logs || []);
      }
    } catch (err) {
      console.error('Error loading dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  const handleMarkTaken = async (medicineId: string, scheduledTime: string) => {
    try {
      const res = await fetch('/api/medicines/take', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          medicineId,
          scheduledTime,
          status: 'taken',
        }),
      });

      const data = await res.json();
      if (res.ok) {
        showToast(`✓ Dose recorded for ${data.medicine.name}! Stock updated.`);
        loadData();
      }
    } catch (err) {
      console.error('Failed to log dose:', err);
    }
  };

  // Calculations
  const now = new Date();
  const lowStockMeds = medicines.filter(m => m.quantity <= m.minStockAlert);
  const expiringMeds = medicines.filter(m => {
    const exp = new Date(m.expiryDate);
    const diffDays = Math.ceil((exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diffDays >= 0 && diffDays <= 30;
  });

  const todayStr = now.toISOString().split('T')[0];
  const todayLogs = doseLogs.filter(l => l.takenAt.startsWith(todayStr) && l.status === 'taken');

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-navy-900 text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-2.5 text-xs font-semibold animate-in slide-in-from-bottom-3">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Greeting & Quick Action Header */}
      <div className="bg-gradient-to-r from-brand-700 via-brand-600 to-teal-700 rounded-3xl p-6 sm:p-8 text-white shadow-glow relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-white/5 pointer-events-none rounded-3xl transform skew-x-12 translate-x-12" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-medium text-brand-100">
              <Calendar className="w-3.5 h-3.5" />
              <span>
                {now.toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back, {currentUser?.name || 'Sarah'} 👋
            </h1>
            <p className="text-brand-100 text-xs sm:text-sm max-w-xl">
              MediTrack AI is monitoring your schedule, pill inventory, and upcoming prescriptions. You have {reminders.filter(r => r.enabled).length} active daily reminders.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/scanner"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-brand-800 hover:bg-brand-50 text-xs font-bold shadow-md transition-all group"
            >
              <ScanLine className="w-4 h-4 text-brand-600 group-hover:scale-110 transition-transform" />
              <span>Scan Prescription</span>
            </Link>
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-500/40 hover:bg-brand-500/60 border border-white/20 text-white text-xs font-semibold backdrop-blur-sm transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Add Medicine</span>
            </button>
          </div>
        </div>
      </div>

      {/* Web Push Notification Banner Component */}
      <NotificationTester />

      {/* Stat Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Active Medicines */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-navy-500 uppercase tracking-wider">
              Total Medicines
            </span>
            <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
              <Pill className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-bold text-navy-900">
              {medicines.length}
            </span>
            <span className="text-xs text-navy-500">in inventory</span>
          </div>
          <Link
            href="/inventory"
            className="mt-3 text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1 group"
          >
            <span>View inventory</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        {/* Low Stock Alerts */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-navy-500 uppercase tracking-wider">
              Low Stock Alerts
            </span>
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                lowStockMeds.length > 0
                  ? 'bg-amber-100 text-amber-700 animate-pulse-subtle'
                  : 'bg-emerald-50 text-emerald-600'
              }`}
            >
              <TrendingDown className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span
              className={`text-2xl sm:text-3xl font-bold ${
                lowStockMeds.length > 0 ? 'text-amber-600' : 'text-navy-900'
              }`}
            >
              {lowStockMeds.length}
            </span>
            <span className="text-xs text-navy-500">
              {lowStockMeds.length > 0 ? 'needs refill' : 'all well stocked'}
            </span>
          </div>
          <p className="mt-3 text-xs text-navy-500">
            {lowStockMeds.length > 0
              ? `${lowStockMeds.map(m => m.name).join(', ')}`
              : 'Pill quantities above thresholds'}
          </p>
        </div>

        {/* Expiring Soon */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-navy-500 uppercase tracking-wider">
              Expiring Soon
            </span>
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                expiringMeds.length > 0
                  ? 'bg-rose-100 text-rose-700'
                  : 'bg-emerald-50 text-emerald-600'
              }`}
            >
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span
              className={`text-2xl sm:text-3xl font-bold ${
                expiringMeds.length > 0 ? 'text-rose-600' : 'text-navy-900'
              }`}
            >
              {expiringMeds.length}
            </span>
            <span className="text-xs text-navy-500">within 30 days</span>
          </div>
          <p className="mt-3 text-xs text-navy-500">
            {expiringMeds.length > 0
              ? `Check ${expiringMeds[0].name}`
              : 'All medicines safe and valid'}
          </p>
        </div>

        {/* Today's Schedule Progress */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-navy-500 uppercase tracking-wider">
              Today's Doses
            </span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-bold text-navy-900">
              {todayLogs.length}
            </span>
            <span className="text-xs text-navy-500">
              of {reminders.filter(r => r.enabled).length} taken
            </span>
          </div>
          <div className="mt-3 w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <div
              className="bg-brand-600 h-full rounded-full transition-all duration-500"
              style={{
                width: `${
                  reminders.length > 0
                    ? Math.min(100, Math.round((todayLogs.length / Math.max(1, reminders.length)) * 100))
                    : 100
                }%`,
              }}
            />
          </div>
        </div>
      </div>

      {/* Main Content Grid: Schedule & Inventory Quick-view */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 Cols): Today's Schedule & Low Stock Warnings */}
        <div className="lg:col-span-2 space-y-6">
          {/* Low Stock Attention Banner if needed */}
          {lowStockMeds.length > 0 && (
            <div className="bg-amber-50 border border-amber-200/80 rounded-2xl p-4 sm:p-5 flex items-start gap-3.5">
              <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <h4 className="text-sm font-bold text-amber-900">
                  Refill Reminder: {lowStockMeds.length} Medication(s) Running Low
                </h4>
                <div className="mt-2 space-y-1.5">
                  {lowStockMeds.map(m => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between text-xs text-amber-800 bg-white/70 px-3 py-1.5 rounded-lg border border-amber-200/50"
                    >
                      <span className="font-semibold">{m.name}</span>
                      <span>
                        <strong>{m.quantity}</strong> remaining (min alert: {m.minStockAlert})
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Today's Schedule Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-card">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-navy-900 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-brand-600" />
                  <span>Today's Medicine Schedule</span>
                </h3>
                <p className="text-xs text-navy-500 mt-0.5">
                  Scheduled doses based on your active prescriptions.
                </p>
              </div>
              <Link
                href="/reminders"
                className="text-xs font-semibold text-brand-600 hover:text-brand-700"
              >
                Manage Reminders
              </Link>
            </div>

            <div className="mt-4 space-y-3">
              {reminders.filter(r => r.enabled).length === 0 ? (
                <div className="text-center py-8 text-navy-400 text-xs">
                  No active reminders configured for today. Click "Add Medicine" to set your schedule.
                </div>
              ) : (
                reminders
                  .filter(r => r.enabled)
                  .sort((a, b) => a.reminderTime.localeCompare(b.reminderTime))
                  .map(rem => {
                    const isTakenToday = todayLogs.some(
                      l => l.medicineId === rem.medicineId && l.scheduledTime === rem.reminderTime
                    );
                    return (
                      <div
                        key={rem.id}
                        className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                          isTakenToday
                            ? 'bg-emerald-50/50 border-emerald-200'
                            : 'bg-slate-50/80 border-slate-200/80 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-3.5">
                          <div
                            className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${
                              isTakenToday
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-brand-100 text-brand-800'
                            }`}
                          >
                            {rem.reminderTime}
                          </div>
                          <div>
                            <h4 className="text-sm font-bold text-navy-900">
                              {rem.medicineName}
                            </h4>
                            <p className="text-xs text-navy-500">
                              {rem.dosage}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 self-end sm:self-auto">
                          {isTakenToday ? (
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-100/80 px-3 py-1 rounded-lg">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Taken
                            </span>
                          ) : (
                            <button
                              onClick={() => handleMarkTaken(rem.medicineId, rem.reminderTime)}
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 px-3.5 py-1.5 rounded-lg shadow-sm transition-colors"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" /> Mark as Taken
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
              )}
            </div>
          </div>

          {/* Quick Actions Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Link
              href="/scanner"
              className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-card hover:border-brand-300 hover:shadow-card-hover transition-all text-center group"
            >
              <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform">
                <ScanLine className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-navy-900 block">Scan Rx</span>
              <span className="text-[10px] text-navy-400">OCR & AI</span>
            </Link>

            <button
              onClick={() => setIsAddModalOpen(true)}
              className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-card hover:border-brand-300 hover:shadow-card-hover transition-all text-center group"
            >
              <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform">
                <Plus className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-navy-900 block">Add Medicine</span>
              <span className="text-[10px] text-navy-400">Manual entry</span>
            </button>

            <Link
              href="/chatbot"
              className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-card hover:border-brand-300 hover:shadow-card-hover transition-all text-center group"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform">
                <Bot className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-navy-900 block">AI Assistant</span>
              <span className="text-[10px] text-navy-400">Ask advice</span>
            </Link>

            <Link
              href="/info"
              className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-card hover:border-brand-300 hover:shadow-card-hover transition-all text-center group"
            >
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform">
                <Activity className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-navy-900 block">Drug Info</span>
              <span className="text-[10px] text-navy-400">50+ Reference</span>
            </Link>
          </div>
        </div>

        {/* Right Column: Inventory Quick-View & Assistant Teaser */}
        <div className="space-y-6">
          {/* AI Assistant Card */}
          <div className="bg-gradient-to-br from-navy-900 to-slate-800 text-white rounded-2xl p-5 shadow-lg relative overflow-hidden">
            <div className="flex items-center gap-2.5 mb-2.5">
              <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold">MediTrack AI Assistant</h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Have questions about drug interactions, side effects, or when to take your medicines? Ask our integrated AI assistant with safe clinical guardrails.
            </p>
            <div className="mt-4 pt-3 border-t border-slate-700/60 flex items-center justify-between">
              <span className="text-[11px] text-emerald-400 font-medium">
                ● Connected to your inventory
              </span>
              <Link
                href="/chatbot"
                className="text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 rounded-lg transition-colors"
              >
                Chat Now
              </Link>
            </div>
          </div>

          {/* Active Inventory Snapshot */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-card">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-bold text-navy-900 flex items-center gap-2">
                <Pill className="w-4 h-4 text-brand-600" />
                <span>Inventory Levels</span>
              </h3>
              <Link href="/inventory" className="text-xs font-semibold text-brand-600">
                All
              </Link>
            </div>

            <div className="mt-3 divide-y divide-slate-100 space-y-2">
              {medicines.slice(0, 5).map(med => {
                const isLow = med.quantity <= med.minStockAlert;
                const percent = Math.min(
                  100,
                  Math.round((med.quantity / Math.max(1, med.initialQuantity || 30)) * 100)
                );

                return (
                  <div key={med.id} className="pt-2.5 first:pt-0">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-semibold text-navy-900">{med.name}</span>
                      <span
                        className={`font-bold ${
                          isLow ? 'text-amber-600' : 'text-navy-600'
                        }`}
                      >
                        {med.quantity} left
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isLow ? 'bg-amber-500' : 'bg-brand-500'
                        }`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <AddMedicineModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={() => {
          showToast('✓ Medicine added successfully!');
          loadData();
        }}
      />
    </div>
  );
}

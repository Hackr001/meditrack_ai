'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  User,
  Settings,
  Bell,
  Key,
  Save,
  CheckCircle2,
  AlertCircle,
  LogOut,
  Shield,
  Smartphone,
  Info,
  Loader2,
} from 'lucide-react';

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error'>('success');

  // Profile fields
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [geminiApiKey, setGeminiApiKey] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);

  // Notification settings
  const [notifSettings, setNotifSettings] = useState({
    webPushEnabled: true,
    soundEnabled: true,
    emailAlerts: true,
    advanceReminderMinutes: 5,
  });

  const loadUser = async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (!res.ok) {
        router.push('/login');
        return;
      }
      const data = await res.json();
      const u = data.user;
      setUser(u);
      setName(u.name || '');
      setPhone(u.phone || '');
      if (u.notificationSettings) {
        setNotifSettings(u.notificationSettings);
      }
    } catch (err) {
      router.push('/login');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUser();
  }, []);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToastMessage(msg);
    setToastType(type);
    setTimeout(() => setToastMessage(''), 3500);
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/auth/me', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          geminiApiKey: geminiApiKey || undefined,
          notificationSettings: notifSettings,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save profile');

      setUser(data.user);
      setGeminiApiKey(''); // Clear after save
      showToast('✓ Profile and settings saved successfully!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to save', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-6 h-6 animate-spin text-brand-600" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in duration-300">
      {toastMessage && (
        <div className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-xl flex items-center gap-2.5 text-xs font-semibold animate-in slide-in-from-bottom-3 ${
          toastType === 'success' ? 'bg-navy-900 text-white' : 'bg-rose-700 text-white'
        }`}>
          {toastType === 'success'
            ? <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            : <AlertCircle className="w-4 h-4 text-rose-300" />}
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-navy-900 flex items-center gap-2.5">
            <Settings className="w-6 h-6 text-brand-600" />
            <span>Profile & Settings</span>
          </h1>
          <p className="text-xs text-navy-500 mt-1">Manage your account, Gemini AI key, and notification preferences.</p>
        </div>
        <button
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Log Out</span>
        </button>
      </div>

      {/* Account Info Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-card">
        <h2 className="text-sm font-bold text-navy-900 flex items-center gap-2 mb-4">
          <User className="w-4 h-4 text-brand-600" />
          <span>Account Information</span>
        </h2>

        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-navy-700 mb-1.5">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-700 mb-1.5">Email</label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50 text-navy-500 cursor-not-allowed"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-700 mb-1.5">Phone Number</label>
            <input
              type="tel"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              placeholder="+1 (555) 000-0000"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>
        </div>

        <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-navy-400">
          Account created: {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '—'}
        </div>
      </div>

      {/* Gemini API Key Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-card">
        <h2 className="text-sm font-bold text-navy-900 flex items-center gap-2 mb-1">
          <Key className="w-4 h-4 text-amber-600" />
          <span>Gemini API Key</span>
          {user?.hasGeminiKey && (
            <span className="text-[10px] font-bold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full border border-emerald-200">
              Configured
            </span>
          )}
        </h2>
        <p className="text-xs text-navy-500 mb-4">
          Your personal Gemini API key enables the full AI chatbot (Gemini 3.8 Flash) and prescription OCR analysis. Without it, the app uses the intelligent clinical fallback engine. Keys are stored server-side and never exposed to the browser.
        </p>

        <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl mb-4 text-xs text-amber-800 flex items-start gap-2.5">
          <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            Get your free Gemini API key from{' '}
            <a
              href="https://aistudio.google.com/app/apikey"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold underline"
            >
              Google AI Studio (aistudio.google.com)
            </a>. Free tier includes generous usage for personal projects.
          </div>
        </div>

        <div className="relative">
          <input
            type={showApiKey ? 'text' : 'password'}
            value={geminiApiKey}
            onChange={e => setGeminiApiKey(e.target.value)}
            placeholder={user?.hasGeminiKey ? '••••••••••• (key saved — enter new to replace)' : 'Paste your Gemini API key here (AIzaSy...)'}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 pr-24"
          />
          <button
            type="button"
            onClick={() => setShowApiKey(!showApiKey)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-navy-500 hover:text-navy-700 font-medium"
          >
            {showApiKey ? 'Hide' : 'Show'}
          </button>
        </div>
      </div>

      {/* Notification Settings Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-card">
        <h2 className="text-sm font-bold text-navy-900 flex items-center gap-2 mb-4">
          <Bell className="w-4 h-4 text-brand-600" />
          <span>Notification Preferences</span>
        </h2>

        <div className="space-y-3.5">
          <label className="flex items-center justify-between cursor-pointer">
            <div>
              <p className="text-sm font-medium text-navy-800">Web Push Notifications</p>
              <p className="text-xs text-navy-500">Mobile medicine reminders via service worker</p>
            </div>
            <div
              onClick={() => setNotifSettings(s => ({ ...s, webPushEnabled: !s.webPushEnabled }))}
              className={`w-11 h-6 rounded-full transition-colors cursor-pointer flex items-center px-0.5 ${
                notifSettings.webPushEnabled ? 'bg-brand-600' : 'bg-slate-300'
              }`}
            >
              <div className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${
                notifSettings.webPushEnabled ? 'translate-x-5' : 'translate-x-0'
              }`} />
            </div>
          </label>

          <label className="flex items-center justify-between cursor-pointer">
            <div>
              <p className="text-sm font-medium text-navy-800">Sound & Vibration</p>
              <p className="text-xs text-navy-500">Play chime and vibrate on reminder alerts</p>
            </div>
            <div
              onClick={() => setNotifSettings(s => ({ ...s, soundEnabled: !s.soundEnabled }))}
              className={`w-11 h-6 rounded-full transition-colors cursor-pointer flex items-center px-0.5 ${
                notifSettings.soundEnabled ? 'bg-brand-600' : 'bg-slate-300'
              }`}
            >
              <div className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${
                notifSettings.soundEnabled ? 'translate-x-5' : 'translate-x-0'
              }`} />
            </div>
          </label>

          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-navy-800">Advance Reminder (minutes)</p>
              <p className="text-xs text-navy-500">Get notified this many minutes before scheduled time</p>
            </div>
            <select
              value={notifSettings.advanceReminderMinutes}
              onChange={e => setNotifSettings(s => ({ ...s, advanceReminderMinutes: parseInt(e.target.value) }))}
              className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            >
              {[0, 5, 10, 15, 30].map(v => (
                <option key={v} value={v}>{v === 0 ? 'At exact time' : `${v} minutes before`}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Security Note */}
      <div className="bg-navy-900 rounded-2xl p-4 text-xs text-slate-300 flex items-start gap-3">
        <Shield className="w-4 h-4 text-brand-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-white">Security & Privacy:</span> Your Gemini API key and prescription data are stored only in the local JSON database on this server. API keys are never transmitted to or logged by the frontend or any third party. For production deployment, use environment variables and a PostgreSQL/Supabase database.
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          onClick={handleSaveProfile}
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white text-sm font-semibold shadow-sm transition-colors"
        >
          {saving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Saving...</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>Save Profile & Settings</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}

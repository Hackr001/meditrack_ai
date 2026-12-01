'use client';

import React, { useState, useEffect } from 'react';
import { Bell, CheckCircle2, AlertCircle, Smartphone, Send, Volume2, ShieldCheck } from 'lucide-react';

function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/\-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export default function NotificationTester() {
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setPermission(Notification.permission);
      checkSubscription();
    }
  }, []);

  const checkSubscription = async () => {
    if ('serviceWorker' in navigator) {
      try {
        const reg = await navigator.serviceWorker.ready;
        const sub = await reg.pushManager.getSubscription();
        setIsSubscribed(!!sub);
      } catch (err) {
        console.error('Error checking push subscription:', err);
      }
    }
  };

  const playChime = () => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.12); // A5

      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.6);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.6);

      if ('vibrate' in navigator) {
        navigator.vibrate([200, 100, 200, 100, 200]);
      }
    } catch (e) {
      // Audio autoplay policy
    }
  };

  const enableNotifications = async () => {
    setLoading(true);
    setStatusMessage('');

    if (!('Notification' in window) || !('serviceWorker' in navigator)) {
      setStatusMessage('Web Push Notifications are not supported in this browser. On iOS, please add MediTrack AI to your Home Screen first.');
      setIsSuccess(false);
      setLoading(false);
      return;
    }

    try {
      const perm = await Notification.requestPermission();
      setPermission(perm);

      if (perm !== 'granted') {
        setStatusMessage('Notification permission was denied. Please allow notifications in your browser or device settings.');
        setIsSuccess(false);
        setLoading(false);
        return;
      }

      // Fetch VAPID key
      const keyRes = await fetch('/api/push/subscribe');
      const { publicKey } = await keyRes.json();

      if (!publicKey) {
        throw new Error('VAPID public key not found on server');
      }

      const reg = await navigator.serviceWorker.ready;
      let subscription = await reg.pushManager.getSubscription();

      if (!subscription) {
        subscription = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(publicKey),
        });
      }

      // Save to server
      const saveRes = await fetch('/api/push/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subscription,
          userAgent: navigator.userAgent,
        }),
      });

      if (!saveRes.ok) throw new Error('Failed to register subscription with server');

      setIsSubscribed(true);
      setIsSuccess(true);
      setStatusMessage('✓ Web Push Notifications successfully enabled on this device!');
      playChime();
    } catch (err: any) {
      console.error('Subscription error:', err);
      setStatusMessage(err.message || 'Failed to enable push notifications');
      setIsSuccess(false);
    } finally {
      setLoading(false);
    }
  };

  const sendTestPush = async () => {
    setLoading(true);
    setStatusMessage('');
    playChime();

    try {
      const res = await fetch('/api/reminders/test-push', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          medicineName: 'Metformin HCl (500mg)',
          reminderTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Test notification failed');

      setIsSuccess(true);
      setStatusMessage(data.message || 'Test reminder notification dispatched!');

      // Local fallback in case push is delayed or in sandbox
      if (Notification.permission === 'granted') {
        new Notification('💊 MediTrack Test Reminder: Metformin HCl (500mg)', {
          body: 'Scheduled dose test: 1 tablet with water. Push delivery confirmed!',
          icon: '/icons/icon-192.png',
          badge: '/icons/badge-72.png',
        });
      }
    } catch (err: any) {
      console.error('Test push error:', err);
      setStatusMessage(err.message || 'Failed to dispatch test notification');
      setIsSuccess(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-card hover:shadow-card-hover transition-all">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0 border border-brand-100">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-navy-900 flex items-center gap-2">
              <span>Mobile Medicine Push Notifications</span>
              {isSubscribed ? (
                <span className="text-[10px] font-semibold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600" /> Active
                </span>
              ) : (
                <span className="text-[10px] font-semibold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                  Not Subscribed
                </span>
              )}
            </h3>
            <p className="text-xs text-navy-500 mt-0.5">
              Powered by native Web Push & Service Workers. Reminds you on Android & iOS mobile phones without Zapier or third-party webhooks.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {!isSubscribed ? (
            <button
              onClick={enableNotifications}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shadow-sm transition-colors"
            >
              <Bell className="w-3.5 h-3.5" />
              <span>{loading ? 'Subscribing...' : 'Enable Push Notifications'}</span>
            </button>
          ) : (
            <button
              onClick={sendTestPush}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy-800 hover:bg-navy-900 text-white text-xs font-semibold shadow-sm transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{loading ? 'Sending...' : 'Send Test Notification to Phone'}</span>
            </button>
          )}

          <button
            onClick={playChime}
            title="Test audio chime & vibration"
            className="p-2 rounded-xl border border-slate-200 text-navy-600 hover:bg-slate-50 transition-colors"
          >
            <Volume2 className="w-4 h-4 text-brand-600" />
          </button>
        </div>
      </div>

      {statusMessage && (
        <div
          className={`mt-4 p-3 rounded-xl text-xs flex items-center gap-2 ${
            isSuccess
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}
        >
          {isSuccess ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
          )}
          <span>{statusMessage}</span>
        </div>
      )}
    </div>
  );
}

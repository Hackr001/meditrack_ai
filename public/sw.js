// MediTrack AI - Progressive Web App Service Worker
const CACHE_NAME = 'meditrack-ai-v1';
const STATIC_ASSETS = [
  '/',
  '/manifest.json',
  '/favicon.ico',
];

// Install event
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS);
    })
  );
  self.skipWaiting();
});

// Activate event
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Web Push Notification Event
self.addEventListener('push', (event) => {
  let data = {
    title: '💊 MediTrack Reminder',
    body: 'Time to take your scheduled medication.',
    icon: '/icons/icon-192.png',
    badge: '/icons/badge-72.png',
    data: { url: '/reminders' },
  };

  if (event.data) {
    try {
      data = event.data.json();
    } catch (e) {
      data.body = event.data.text();
    }
  }

  const options = {
    body: data.body,
    icon: data.icon || '/icons/icon-192.png',
    badge: data.badge || '/icons/badge-72.png',
    vibrate: [200, 100, 200, 100, 200],
    tag: data.tag || 'meditrack-reminder',
    renotify: true,
    requireInteraction: true,
    data: data.data || { url: '/reminders' },
    actions: data.actions || [
      { action: 'take_dose', title: '✓ Mark as Taken' },
      { action: 'open_app', title: 'View MediTrack' },
    ],
  };

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

// Notification Click Event
self.addEventListener('notificationclick', (event) => {
  const notification = event.notification;
  const action = event.action;
  const notificationData = notification.data || {};

  notification.close();

  if (action === 'take_dose' && notificationData.medicineId) {
    // Record dose taken directly from the push action in background
    event.waitUntil(
      fetch('/api/medicines/take', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          medicineId: notificationData.medicineId,
          scheduledTime: notificationData.scheduledTime || 'push-scheduled',
          status: 'taken',
          notes: 'Marked as taken via Mobile Push notification action button',
        }),
      })
        .then(() => {
          return self.registration.showNotification('✓ Dose Recorded!', {
            body: 'Medicine marked as taken. Inventory updated.',
            icon: '/icons/icon-192.png',
            tag: 'meditrack-confirm',
            silent: true,
          });
        })
        .catch((err) => console.error('Error logging dose from push:', err))
    );
    return;
  }

  // Open or focus application window
  const urlToOpen = notificationData.url || '/reminders';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if (client.url.includes(urlToOpen) && 'focus' in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(urlToOpen);
      }
    })
  );
});

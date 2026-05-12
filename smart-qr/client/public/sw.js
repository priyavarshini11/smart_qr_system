// sw.js - Service Worker for Smart Campus Web Push Notifications

self.addEventListener('push', function(event) {
  if (event.data) {
    try {
      const data = event.data.json();
      
      const options = {
        body: data.body,
        icon: '/vite.svg', // Placeholder icon
        badge: '/vite.svg',
        vibrate: [100, 50, 100],
        data: {
          dateOfArrival: Date.now(),
          primaryKey: '2'
        },
        actions: [
          { action: 'explore', title: 'View Resource' },
          { action: 'close', title: 'Close' }
        ]
      };

      event.waitUntil(
        self.registration.showNotification(data.title, options)
      );
    } catch (e) {
      console.error('Error parsing push data', e);
    }
  }
});

self.addEventListener('notificationclick', function(event) {
  event.notification.close();

  if (event.action === 'explore') {
    // Navigate to the main site when clicked
    event.waitUntil(
      clients.openWindow('/')
    );
  }
});

const webpush = require('web-push');
const { PushSubscription } = require('../models');

// Configure Web Push with VAPID keys
// In production, these should be generated using webpush.generateVAPIDKeys() and stored in .env
const publicVapidKey = process.env.PUBLIC_VAPID_KEY || 'YOUR_PUBLIC_VAPID_KEY';
const privateVapidKey = process.env.PRIVATE_VAPID_KEY || 'YOUR_PRIVATE_VAPID_KEY';

webpush.setVapidDetails(
  'mailto:admin@smartcampus.edu',
  publicVapidKey,
  privateVapidKey
);

const sendNotificationToAll = async (payload) => {
  try {
    const subscriptions = await PushSubscription.find({});
    
    const notificationPromises = subscriptions.map(sub => 
      webpush.sendNotification(
        { endpoint: sub.endpoint, keys: sub.keys },
        JSON.stringify(payload)
      ).catch(error => {
        console.error('Error sending notification, removing invalid subscription', error);
        if (error.statusCode === 410) {
          return PushSubscription.deleteOne({ _id: sub._id });
        }
      })
    );
    
    await Promise.all(notificationPromises);
    console.log('Notifications sent successfully');
  } catch (error) {
    console.error('Failed to broadcast notifications:', error);
  }
};

module.exports = {
  sendNotificationToAll
};

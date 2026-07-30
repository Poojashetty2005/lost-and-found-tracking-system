const Notification = require('../models/Notification');

/**
 * Creates an in-app notification. Kept as a thin, reusable wrapper so
 * controllers never construct Notification documents directly, and so
 * a push-notification or websocket integration can be added here later
 * without touching call sites.
 */
const createNotification = async ({
  recipient,
  sender = null,
  type,
  title,
  message,
  link = '',
  relatedEntity = null,
}) => {
  const notification = await Notification.create({
    recipient,
    sender,
    type,
    title,
    message,
    link,
    relatedEntity,
  });
  return notification;
};

const createBulkNotifications = async (recipients, payload) => {
  const docs = recipients.map((recipient) => ({ ...payload, recipient }));
  return Notification.insertMany(docs);
};

module.exports = { createNotification, createBulkNotifications };

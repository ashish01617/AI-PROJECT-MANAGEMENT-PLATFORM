import { Notification } from "../models/Notification.model.js";
import { emitToUser } from "../socket/index.js";

/**
 * Creates a notification and pushes it in real time to the recipient if
 * they're currently connected. Like activity logging, this never throws
 * into the caller — a failed notification shouldn't roll back the action
 * that triggered it (e.g. assigning a task should succeed even if the
 * notification write fails).
 */
export const notifyUser = async ({ userId, type, title, message = "", link = "", actorId = null }) => {
  try {
    // Don't notify people about their own actions
    if (actorId && String(actorId) === String(userId)) return null;

    const notification = await Notification.create({
      user: userId,
      type,
      title,
      message,
      link,
      actor: actorId,
    });
    const populated = await notification.populate("actor", "name avatar");
    emitToUser(userId, "notification:new", populated);
    return populated;
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("Failed to create notification:", err.message);
    return null;
  }
};

/** Notifies multiple users at once (e.g. all assignees on a task comment). */
export const notifyUsers = async (userIds, payload) => {
  await Promise.all(userIds.map((userId) => notifyUser({ ...payload, userId })));
};

export const listNotifications = async (userId, { page = 1, limit = 20 } = {}) => {
  const skip = (page - 1) * limit;
  const [items, total, unreadCount] = await Promise.all([
    Notification.find({ user: userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("actor", "name avatar"),
    Notification.countDocuments({ user: userId }),
    Notification.countDocuments({ user: userId, isRead: false }),
  ]);
  return { items, total, unreadCount, page, pages: Math.ceil(total / limit) };
};

export const markNotificationRead = async (userId, notificationId) => {
  await Notification.updateOne({ _id: notificationId, user: userId }, { $set: { isRead: true } });
};

export const markAllNotificationsRead = async (userId) => {
  await Notification.updateMany({ user: userId, isRead: false }, { $set: { isRead: true } });
};

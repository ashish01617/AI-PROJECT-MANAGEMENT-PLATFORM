import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import * as notificationService from "../services/notification.service.js";

export const listNotifications = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 20;
  const result = await notificationService.listNotifications(req.user._id, { page, limit });
  return res.status(200).json(new ApiResponse(200, result, "Notifications fetched"));
});

export const markRead = asyncHandler(async (req, res) => {
  await notificationService.markNotificationRead(req.user._id, req.params.notificationId);
  return res.status(200).json(new ApiResponse(200, null, "Notification marked as read"));
});

export const markAllRead = asyncHandler(async (req, res) => {
  await notificationService.markAllNotificationsRead(req.user._id);
  return res.status(200).json(new ApiResponse(200, null, "All notifications marked as read"));
});

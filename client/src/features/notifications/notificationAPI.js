import { api } from "../../lib/axios.js";

export const notificationAPI = {
  list: (page = 1) => api.get("/notifications", { params: { page } }),
  markRead: (notificationId) => api.patch(`/notifications/${notificationId}/read`),
  markAllRead: () => api.patch("/notifications/read-all"),
};

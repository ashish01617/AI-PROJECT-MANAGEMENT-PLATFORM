import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice.js";
import organizationsReducer from "../features/organizations/organizationSlice.js";
import projectsReducer from "../features/projects/projectSlice.js";
import commentsReducer from "../features/comments/commentSlice.js";
import notificationsReducer from "../features/notifications/notificationSlice.js";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    organizations: organizationsReducer,
    projects: projectsReducer,
    comments: commentsReducer,
    notifications: notificationsReducer,
  },
  devTools: import.meta.env.MODE !== "production",
});

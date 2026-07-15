import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { notificationAPI } from "./notificationAPI.js";

const extractError = (error) =>
  error.response?.data?.message || error.message || "Something went wrong";

export const fetchNotifications = createAsyncThunk(
  "notifications/fetchAll",
  async (page = 1, { rejectWithValue }) => {
    try {
      const { data } = await notificationAPI.list(page);
      return data.data;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

export const markNotificationRead = createAsyncThunk(
  "notifications/markRead",
  async (notificationId, { rejectWithValue }) => {
    try {
      await notificationAPI.markRead(notificationId);
      return notificationId;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

export const markAllNotificationsRead = createAsyncThunk(
  "notifications/markAllRead",
  async (_, { rejectWithValue }) => {
    try {
      await notificationAPI.markAllRead();
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

const initialState = {
  list: [],
  unreadCount: 0,
  status: "idle",
  error: null,
};

const notificationSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {
    // Pushed in real time from the socket connection (see hooks/useNotificationSocket.js)
    receiveNotification: (state, action) => {
      state.list.unshift(action.payload);
      state.unreadCount += 1;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = action.payload.items;
        state.unreadCount = action.payload.unreadCount;
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(markNotificationRead.fulfilled, (state, action) => {
        const notif = state.list.find((n) => n._id === action.payload);
        if (notif && !notif.isRead) {
          notif.isRead = true;
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }
      })
      .addCase(markAllNotificationsRead.fulfilled, (state) => {
        state.list.forEach((n) => (n.isRead = true));
        state.unreadCount = 0;
      });
  },
});

export const { receiveNotification } = notificationSlice.actions;
export default notificationSlice.reducer;

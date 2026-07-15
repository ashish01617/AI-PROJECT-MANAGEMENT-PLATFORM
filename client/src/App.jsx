import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Toaster } from "react-hot-toast";
import AppRoutes from "./routes/AppRoutes.jsx";
import { fetchCurrentUser } from "./features/auth/authSlice.js";
import { fetchOrganizations } from "./features/organizations/organizationSlice.js";
import { fetchNotifications } from "./features/notifications/notificationSlice.js";
import { connectSocket, disconnectSocket } from "./lib/socket.js";
import { useNotificationSocket } from "./hooks/useNotificationSocket.js";

export default function App() {
  const dispatch = useDispatch();
  const { user, bootstrapped } = useSelector((state) => state.auth);

  useNotificationSocket();

  useEffect(() => {
    // Attempt to restore session on load. If no valid refresh cookie
    // exists, this silently fails and the user lands on /login.
    dispatch(fetchCurrentUser());
  }, [dispatch]);

  useEffect(() => {
    // Once we know who's logged in, load their organizations and recent
    // notifications so OrgRequiredRoute/OrgSwitcher/NotificationBell all
    // have data to work with, and open the real-time socket connection
    // (it authenticates with the current access token — see lib/socket.js).
    if (bootstrapped && user) {
      dispatch(fetchOrganizations());
      dispatch(fetchNotifications());
      connectSocket();
    } else if (bootstrapped && !user) {
      disconnectSocket();
    }
  }, [bootstrapped, user, dispatch]);

  return (
    <>
      <Toaster position="top-right" toastOptions={{ duration: 3500 }} />
      <AppRoutes />
    </>
  );
}

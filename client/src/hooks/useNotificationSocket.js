import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { getSocket } from "../lib/socket.js";
import { receiveNotification } from "../features/notifications/notificationSlice.js";

/**
 * Mounted once at the app root (not per-page) since notifications can
 * arrive no matter what screen the user is currently looking at — unlike
 * useProjectSocket, this never joins/leaves a room; every authenticated
 * socket already auto-joins its own `user:<id>` room server-side.
 */
export function useNotificationSocket() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    if (!user) return;
    const socket = getSocket();

    const onNotification = (notification) => {
      dispatch(receiveNotification(notification));
      toast(notification.title, { icon: "🔔" });
    };

    socket.on("notification:new", onNotification);
    return () => socket.off("notification:new", onNotification);
  }, [user, dispatch]);
}

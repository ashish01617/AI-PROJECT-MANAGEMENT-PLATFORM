import { io } from "socket.io-client";
import { getAccessToken } from "./axios.js";

let socket = null;

/**
 * Lazily creates a single shared socket connection for the whole app.
 * `auth` is passed as a function (not a plain object) so socket.io-client
 * re-reads the current access token on every connection attempt — this
 * matters because the token rotates (Module 1's refresh flow) and a stale
 * token baked in at connect time would fail auth after it expires.
 */
export const getSocket = () => {
  if (!socket) {
    const baseURL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1";
    socket = io(baseURL.replace("/api/v1", ""), {
      withCredentials: true,
      autoConnect: false,
      auth: (cb) => cb({ token: getAccessToken() }),
    });
  }
  return socket;
};

/** Call once we know a valid access token exists (after login / session restore). */
export const connectSocket = () => {
  const s = getSocket();
  if (!s.connected) s.connect();
  return s;
};

export const disconnectSocket = () => {
  if (socket?.connected) socket.disconnect();
};

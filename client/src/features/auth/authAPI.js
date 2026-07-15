import { api } from "../../lib/axios.js";

export const authAPI = {
  signup: (payload) => api.post("/auth/signup", payload),
  login: (payload) => api.post("/auth/login", payload),
  verifyEmail: (token) => api.post("/auth/verify-email", { token }),
  forgotPassword: (email) => api.post("/auth/forgot-password", { email }),
  resetPassword: (payload) => api.post("/auth/reset-password", payload),
  logout: () => api.post("/auth/logout"),
  getMe: () => api.get("/auth/me"),
};

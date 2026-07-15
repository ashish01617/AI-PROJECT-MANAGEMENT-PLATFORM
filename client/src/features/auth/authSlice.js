import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { authAPI } from "./authAPI.js";
import { setAccessToken } from "../../lib/axios.js";

const extractError = (error) =>
  error.response?.data?.message || error.message || "Something went wrong";

export const signupUser = createAsyncThunk("auth/signup", async (payload, { rejectWithValue }) => {
  try {
    const { data } = await authAPI.signup(payload);
    return data.data;
  } catch (err) {
    return rejectWithValue(extractError(err));
  }
});

export const loginUser = createAsyncThunk("auth/login", async (payload, { rejectWithValue }) => {
  try {
    const { data } = await authAPI.login(payload);
    setAccessToken(data.data.accessToken);
    return data.data;
  } catch (err) {
    return rejectWithValue(extractError(err));
  }
});

export const verifyEmail = createAsyncThunk("auth/verifyEmail", async (token, { rejectWithValue }) => {
  try {
    const { data } = await authAPI.verifyEmail(token);
    return data.data;
  } catch (err) {
    return rejectWithValue(extractError(err));
  }
});

export const forgotPassword = createAsyncThunk(
  "auth/forgotPassword",
  async (email, { rejectWithValue }) => {
    try {
      const { data } = await authAPI.forgotPassword(email);
      return data.message;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

export const resetPassword = createAsyncThunk(
  "auth/resetPassword",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await authAPI.resetPassword(payload);
      return data.message;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

export const fetchCurrentUser = createAsyncThunk(
  "auth/fetchCurrentUser",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await authAPI.getMe();
      return data.data;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

export const logoutUser = createAsyncThunk("auth/logout", async (_, { rejectWithValue }) => {
  try {
    await authAPI.logout();
    setAccessToken(null);
  } catch (err) {
    return rejectWithValue(extractError(err));
  }
});

const initialState = {
  user: null,
  status: "idle", // idle | loading | succeeded | failed
  bootstrapped: false, // whether we've checked for an existing session
  error: null,
  message: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    },
    clearAuthMessage: (state) => {
      state.message = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Signup
      .addCase(signupUser.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(signupUser.fulfilled, (state) => {
        state.status = "succeeded";
        state.message = "Account created. Check your email to verify.";
      })
      .addCase(signupUser.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      // Login
      .addCase(loginUser.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.user = action.payload.user;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      // Fetch current user (session bootstrap)
      .addCase(fetchCurrentUser.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.user = action.payload.user;
        state.bootstrapped = true;
      })
      .addCase(fetchCurrentUser.rejected, (state) => {
        state.status = "idle";
        state.user = null;
        state.bootstrapped = true;
      })
      // Logout
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.status = "idle";
      })
      // Verify email
      .addCase(verifyEmail.fulfilled, (state) => {
        if (state.user) state.user.isEmailVerified = true;
        state.message = "Email verified successfully";
      })
      .addCase(verifyEmail.rejected, (state, action) => {
        state.error = action.payload;
      })
      // Forgot / reset password
      .addCase(forgotPassword.fulfilled, (state, action) => {
        state.message = action.payload;
      })
      .addCase(resetPassword.fulfilled, (state, action) => {
        state.message = action.payload;
      })
      .addCase(resetPassword.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { clearAuthError, clearAuthMessage } = authSlice.actions;
export default authSlice.reducer;

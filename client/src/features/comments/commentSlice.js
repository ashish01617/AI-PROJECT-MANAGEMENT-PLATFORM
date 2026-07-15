import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { projectAPI } from "../projects/projectAPI.js";

const extractError = (error) =>
  error.response?.data?.message || error.message || "Something went wrong";

export const fetchComments = createAsyncThunk(
  "comments/fetchAll",
  async (taskId, { rejectWithValue }) => {
    try {
      const { data } = await projectAPI.listComments(taskId);
      return data.data.comments;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

export const addComment = createAsyncThunk(
  "comments/add",
  async ({ taskId, content }, { rejectWithValue }) => {
    try {
      const { data } = await projectAPI.addComment(taskId, content);
      return data.data.comment;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

export const updateComment = createAsyncThunk(
  "comments/update",
  async ({ taskId, commentId, content }, { rejectWithValue }) => {
    try {
      const { data } = await projectAPI.updateComment(taskId, commentId, content);
      return data.data.comment;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

export const deleteComment = createAsyncThunk(
  "comments/delete",
  async ({ taskId, commentId }, { rejectWithValue }) => {
    try {
      await projectAPI.deleteComment(taskId, commentId);
      return commentId;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

const initialState = {
  taskId: null,
  list: [],
  status: "idle",
  error: null,
};

const commentSlice = createSlice({
  name: "comments",
  initialState,
  reducers: {
    clearComments: (state) => {
      state.taskId = null;
      state.list = [];
      state.status = "idle";
    },
    // Fed by socket events so a teammate's comment shows up live
    receiveRemoteComment: (state, action) => {
      const comment = action.payload;
      if (comment.task !== state.taskId) return;
      const idx = state.list.findIndex((c) => c._id === comment._id);
      if (idx !== -1) state.list[idx] = comment;
      else state.list.push(comment);
    },
    removeRemoteComment: (state, action) => {
      state.list = state.list.filter((c) => c._id !== action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchComments.pending, (state, action) => {
        state.status = "loading";
        state.taskId = action.meta.arg;
      })
      .addCase(fetchComments.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = action.payload;
      })
      .addCase(fetchComments.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(addComment.fulfilled, (state, action) => {
        state.list.push(action.payload);
      })
      .addCase(addComment.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(updateComment.fulfilled, (state, action) => {
        const idx = state.list.findIndex((c) => c._id === action.payload._id);
        if (idx !== -1) state.list[idx] = action.payload;
      })
      .addCase(deleteComment.fulfilled, (state, action) => {
        state.list = state.list.filter((c) => c._id !== action.payload);
      });
  },
});

export const { clearComments, receiveRemoteComment, removeRemoteComment } = commentSlice.actions;
export default commentSlice.reducer;

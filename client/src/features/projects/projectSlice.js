import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { projectAPI } from "./projectAPI.js";

const extractError = (error) =>
  error.response?.data?.message || error.message || "Something went wrong";

/**
 * Mirrors the server's fractional-indexing formula (see server/src/utils/positioning.js)
 * so the optimistic UI sorts a dragged card into the right slot immediately,
 * before the network round-trip confirms the real position. The server is
 * still the source of truth — this value gets overwritten by applyServerTask
 * once the response comes back.
 */
const GAP = 1024;
const computeClientPosition = (beforePos, afterPos) => {
  if (beforePos == null && afterPos == null) return GAP;
  if (beforePos == null) return afterPos - GAP;
  if (afterPos == null) return beforePos + GAP;
  return beforePos + (afterPos - beforePos) / 2;
};

// ---------- Async thunks ----------

export const fetchProjects = createAsyncThunk(
  "projects/fetchAll",
  async (organizationId, { rejectWithValue }) => {
    try {
      const { data } = await projectAPI.list(organizationId);
      return data.data.projects;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

export const createProject = createAsyncThunk(
  "projects/create",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await projectAPI.create(payload);
      return data.data.project;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

export const updateProject = createAsyncThunk(
  "projects/update",
  async ({ projectId, payload }, { rejectWithValue }) => {
    try {
      const { data } = await projectAPI.update(projectId, payload);
      return data.data.project;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

export const deleteProject = createAsyncThunk(
  "projects/delete",
  async (projectId, { rejectWithValue }) => {
    try {
      await projectAPI.remove(projectId);
      return projectId;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

/** Loads a project's board (columns + tasks) in parallel. */
export const fetchProjectBoard = createAsyncThunk(
  "projects/fetchBoard",
  async (projectId, { rejectWithValue }) => {
    try {
      const [projectRes, tasksRes] = await Promise.all([
        projectAPI.get(projectId),
        projectAPI.listTasks(projectId),
      ]);
      return {
        project: projectRes.data.data.project,
        columns: projectRes.data.data.columns,
        tasks: tasksRes.data.data.tasks,
      };
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

export const createColumn = createAsyncThunk(
  "projects/createColumn",
  async ({ projectId, name, color }, { rejectWithValue }) => {
    try {
      const { data } = await projectAPI.createColumn(projectId, { name, color });
      return data.data.column;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

export const updateColumn = createAsyncThunk(
  "projects/updateColumn",
  async ({ projectId, columnId, payload }, { rejectWithValue }) => {
    try {
      const { data } = await projectAPI.updateColumn(projectId, columnId, payload);
      return data.data.column;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

export const deleteColumn = createAsyncThunk(
  "projects/deleteColumn",
  async ({ projectId, columnId }, { rejectWithValue }) => {
    try {
      await projectAPI.deleteColumn(projectId, columnId);
      return columnId;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

export const createTask = createAsyncThunk(
  "projects/createTask",
  async ({ projectId, payload }, { rejectWithValue }) => {
    try {
      const { data } = await projectAPI.createTask(projectId, payload);
      return data.data.task;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

export const updateTask = createAsyncThunk(
  "projects/updateTask",
  async ({ taskId, payload }, { rejectWithValue }) => {
    try {
      const { data } = await projectAPI.updateTask(taskId, payload);
      return data.data.task;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

export const deleteTask = createAsyncThunk(
  "projects/deleteTask",
  async (taskId, { rejectWithValue }) => {
    try {
      await projectAPI.deleteTask(taskId);
      return taskId;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

export const addSubtask = createAsyncThunk(
  "projects/addSubtask",
  async ({ taskId, title }, { rejectWithValue }) => {
    try {
      const { data } = await projectAPI.addSubtask(taskId, title);
      return data.data.task;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

export const updateSubtask = createAsyncThunk(
  "projects/updateSubtask",
  async ({ taskId, subtaskId, payload }, { rejectWithValue }) => {
    try {
      const { data } = await projectAPI.updateSubtask(taskId, subtaskId, payload);
      return data.data.task;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

export const deleteSubtask = createAsyncThunk(
  "projects/deleteSubtask",
  async ({ taskId, subtaskId }, { rejectWithValue }) => {
    try {
      const { data } = await projectAPI.deleteSubtask(taskId, subtaskId);
      return data.data.task;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

export const uploadAttachment = createAsyncThunk(
  "projects/uploadAttachment",
  async ({ taskId, file, onUploadProgress }, { rejectWithValue }) => {
    try {
      const { data } = await projectAPI.uploadAttachment(taskId, file, onUploadProgress);
      return data.data.task;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

export const deleteAttachment = createAsyncThunk(
  "projects/deleteAttachment",
  async ({ taskId, attachmentId }, { rejectWithValue }) => {
    try {
      const { data } = await projectAPI.deleteAttachment(taskId, attachmentId);
      return data.data.task;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

/**
 * Drag-and-drop move: updates local state immediately (optimistic), fires
 * the API call, and rolls back to the exact prior column/position if the
 * request fails. This is a plain thunk (not createAsyncThunk) because we
 * need fine-grained control over the optimistic-update-then-reconcile
 * sequence rather than the standard pending/fulfilled/rejected lifecycle.
 */
export const moveTask =
  ({ taskId, toColumnId, toIndex }) =>
  async (dispatch, getState) => {
    const { tasks } = getState().projects;
    const task = tasks.find((t) => t._id === taskId);
    if (!task) return;

    const prevColumn = task.column;
    const prevPosition = task.position;

    const destTasks = tasks
      .filter((t) => t.column === toColumnId && t._id !== taskId)
      .sort((a, b) => a.position - b.position);
    const beforeTask = destTasks[toIndex - 1] ?? null;
    const afterTask = destTasks[toIndex] ?? null;

    dispatch(
      moveTaskLocally({
        taskId,
        columnId: toColumnId,
        position: computeClientPosition(
          beforeTask?.position ?? null,
          afterTask?.position ?? null
        ),
      })
    );

    try {
      const { data } = await projectAPI.moveTask(taskId, {
        columnId: toColumnId,
        beforeId: beforeTask?._id ?? null,
        afterId: afterTask?._id ?? null,
      });
      dispatch(applyServerTask(data.data.task));
    } catch (err) {
      dispatch(revertTaskMove({ taskId, prevColumn, prevPosition }));
      throw err; // caller (KanbanBoard) toasts the error
    }
  };

// ---------- Slice ----------

const initialState = {
  list: [], // projects in the active organization
  activeProject: null,
  columns: [],
  tasks: [],
  status: "idle", // project list
  boardStatus: "idle", // board (columns+tasks) load
  error: null,
};

const projectSlice = createSlice({
  name: "projects",
  initialState,
  reducers: {
    clearProjectError: (state) => {
      state.error = null;
    },
    clearBoard: (state) => {
      state.activeProject = null;
      state.columns = [];
      state.tasks = [];
      state.boardStatus = "idle";
    },
    moveTaskLocally: (state, action) => {
      const { taskId, columnId, position } = action.payload;
      const task = state.tasks.find((t) => t._id === taskId);
      if (task) {
        task.column = columnId;
        task.position = position;
      }
    },
    revertTaskMove: (state, action) => {
      const { taskId, prevColumn, prevPosition } = action.payload;
      const task = state.tasks.find((t) => t._id === taskId);
      if (task) {
        task.column = prevColumn;
        task.position = prevPosition;
      }
    },
    // Used both for our own confirmed writes and for incoming socket events
    // from other clients viewing the same board — same shape either way.
    applyServerTask: (state, action) => {
      const updated = action.payload;
      const idx = state.tasks.findIndex((t) => t._id === updated._id);
      if (idx !== -1) state.tasks[idx] = updated;
      else state.tasks.push(updated);
    },
    removeTaskLocally: (state, action) => {
      state.tasks = state.tasks.filter((t) => t._id !== action.payload);
    },
    applyServerColumn: (state, action) => {
      const updated = action.payload;
      const idx = state.columns.findIndex((c) => c._id === updated._id);
      if (idx !== -1) state.columns[idx] = updated;
      else state.columns.push(updated);
    },
    removeColumnLocally: (state, action) => {
      state.columns = state.columns.filter((c) => c._id !== action.payload);
    },
    applyColumnOrder: (state, action) => {
      const columnIds = action.payload;
      state.columns = state.columns
        .slice()
        .sort((a, b) => columnIds.indexOf(a._id) - columnIds.indexOf(b._id));
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProjects.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchProjects.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = action.payload;
      })
      .addCase(fetchProjects.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(createProject.fulfilled, (state, action) => {
        state.list.unshift(action.payload);
      })
      .addCase(createProject.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(updateProject.fulfilled, (state, action) => {
        state.list = state.list.map((p) => (p._id === action.payload._id ? action.payload : p));
        if (state.activeProject?._id === action.payload._id) {
          state.activeProject = action.payload;
        }
      })
      .addCase(deleteProject.fulfilled, (state, action) => {
        state.list = state.list.filter((p) => p._id !== action.payload);
      })
      // Board
      .addCase(fetchProjectBoard.pending, (state) => {
        state.boardStatus = "loading";
      })
      .addCase(fetchProjectBoard.fulfilled, (state, action) => {
        state.boardStatus = "succeeded";
        state.activeProject = action.payload.project;
        state.columns = action.payload.columns;
        state.tasks = action.payload.tasks;
      })
      .addCase(fetchProjectBoard.rejected, (state, action) => {
        state.boardStatus = "failed";
        state.error = action.payload;
      })
      // Columns
      .addCase(createColumn.fulfilled, (state, action) => {
        state.columns.push(action.payload);
      })
      .addCase(updateColumn.fulfilled, (state, action) => {
        state.columns = state.columns.map((c) =>
          c._id === action.payload._id ? action.payload : c
        );
      })
      .addCase(deleteColumn.fulfilled, (state, action) => {
        state.columns = state.columns.filter((c) => c._id !== action.payload);
      })
      .addCase(deleteColumn.rejected, (state, action) => {
        state.error = action.payload;
      })
      // Tasks
      .addCase(createTask.fulfilled, (state, action) => {
        state.tasks.push(action.payload);
      })
      .addCase(createTask.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(updateTask.fulfilled, (state, action) => {
        state.tasks = state.tasks.map((t) => (t._id === action.payload._id ? action.payload : t));
      })
      .addCase(deleteTask.fulfilled, (state, action) => {
        state.tasks = state.tasks.filter((t) => t._id !== action.payload);
      })
      // Subtasks & attachments all return the full updated task
      .addCase(addSubtask.fulfilled, (state, action) => {
        const idx = state.tasks.findIndex((t) => t._id === action.payload._id);
        if (idx !== -1) state.tasks[idx] = action.payload;
      })
      .addCase(updateSubtask.fulfilled, (state, action) => {
        const idx = state.tasks.findIndex((t) => t._id === action.payload._id);
        if (idx !== -1) state.tasks[idx] = action.payload;
      })
      .addCase(deleteSubtask.fulfilled, (state, action) => {
        const idx = state.tasks.findIndex((t) => t._id === action.payload._id);
        if (idx !== -1) state.tasks[idx] = action.payload;
      })
      .addCase(uploadAttachment.fulfilled, (state, action) => {
        const idx = state.tasks.findIndex((t) => t._id === action.payload._id);
        if (idx !== -1) state.tasks[idx] = action.payload;
      })
      .addCase(uploadAttachment.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(deleteAttachment.fulfilled, (state, action) => {
        const idx = state.tasks.findIndex((t) => t._id === action.payload._id);
        if (idx !== -1) state.tasks[idx] = action.payload;
      });
  },
});

export const {
  clearProjectError,
  clearBoard,
  moveTaskLocally,
  revertTaskMove,
  applyServerTask,
  removeTaskLocally,
  applyServerColumn,
  removeColumnLocally,
  applyColumnOrder,
} = projectSlice.actions;

export default projectSlice.reducer;

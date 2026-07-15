import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { organizationAPI } from "./organizationAPI.js";

const extractError = (error) =>
  error.response?.data?.message || error.message || "Something went wrong";

export const fetchOrganizations = createAsyncThunk(
  "organizations/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await organizationAPI.list();
      return data.data.organizations;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

export const createOrganization = createAsyncThunk(
  "organizations/create",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await organizationAPI.create(payload);
      return data.data.organization;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

export const switchOrganization = createAsyncThunk(
  "organizations/switch",
  async (orgId, { rejectWithValue }) => {
    try {
      const { data } = await organizationAPI.switchActive(orgId);
      return data.data.organization;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

export const updateOrganization = createAsyncThunk(
  "organizations/update",
  async ({ orgId, payload }, { rejectWithValue }) => {
    try {
      const { data } = await organizationAPI.update(orgId, payload);
      return data.data.organization;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

export const deleteOrganization = createAsyncThunk(
  "organizations/delete",
  async (orgId, { rejectWithValue }) => {
    try {
      await organizationAPI.remove(orgId);
      return orgId;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

export const fetchMembers = createAsyncThunk(
  "organizations/fetchMembers",
  async (orgId, { rejectWithValue }) => {
    try {
      const { data } = await organizationAPI.listMembers(orgId);
      return data.data.members;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

export const updateMemberRole = createAsyncThunk(
  "organizations/updateMemberRole",
  async ({ orgId, memberId, role }, { rejectWithValue }) => {
    try {
      const { data } = await organizationAPI.updateMemberRole(orgId, memberId, role);
      return data.data.member;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

export const removeMember = createAsyncThunk(
  "organizations/removeMember",
  async ({ orgId, memberId }, { rejectWithValue }) => {
    try {
      await organizationAPI.removeMember(orgId, memberId);
      return memberId;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

export const fetchInvites = createAsyncThunk(
  "organizations/fetchInvites",
  async (orgId, { rejectWithValue }) => {
    try {
      const { data } = await organizationAPI.listInvites(orgId);
      return data.data.invites;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

export const createInvite = createAsyncThunk(
  "organizations/createInvite",
  async ({ orgId, email, role }, { rejectWithValue }) => {
    try {
      const { data } = await organizationAPI.createInvite(orgId, { email, role });
      return data.data.invite;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

export const cancelInvite = createAsyncThunk(
  "organizations/cancelInvite",
  async ({ orgId, inviteId }, { rejectWithValue }) => {
    try {
      await organizationAPI.cancelInvite(orgId, inviteId);
      return inviteId;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

export const acceptInvite = createAsyncThunk(
  "organizations/acceptInvite",
  async (token, { rejectWithValue }) => {
    try {
      const { data } = await organizationAPI.acceptInvite(token);
      return data.data.organization;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

export const fetchLabels = createAsyncThunk(
  "organizations/fetchLabels",
  async (orgId, { rejectWithValue }) => {
    try {
      const { data } = await organizationAPI.listLabels(orgId);
      return data.data.labels;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

export const createLabel = createAsyncThunk(
  "organizations/createLabel",
  async ({ orgId, name, color }, { rejectWithValue }) => {
    try {
      const { data } = await organizationAPI.createLabel(orgId, { name, color });
      return data.data.label;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

export const deleteLabel = createAsyncThunk(
  "organizations/deleteLabel",
  async ({ orgId, labelId }, { rejectWithValue }) => {
    try {
      await organizationAPI.deleteLabel(orgId, labelId);
      return labelId;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

const initialState = {
  list: [],
  active: null, // full organization object for the currently active org
  members: [],
  invites: [],
  labels: [],
  status: "idle",
  membersStatus: "idle",
  error: null,
};

const organizationSlice = createSlice({
  name: "organizations",
  initialState,
  reducers: {
    clearOrgError: (state) => {
      state.error = null;
    },
    setActiveOrgLocally: (state, action) => {
      state.active = state.list.find((o) => o._id === action.payload) || state.active;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrganizations.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchOrganizations.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = action.payload;
        if (!state.active && action.payload.length > 0) {
          state.active = action.payload[0];
        }
      })
      .addCase(fetchOrganizations.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(createOrganization.fulfilled, (state, action) => {
        state.list.push({ ...action.payload, role: "owner" });
        state.active = { ...action.payload, role: "owner" };
      })
      .addCase(createOrganization.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(switchOrganization.fulfilled, (state, action) => {
        const found = state.list.find((o) => o._id === action.payload._id);
        state.active = found ? { ...found, ...action.payload } : action.payload;
      })
      .addCase(updateOrganization.fulfilled, (state, action) => {
        state.list = state.list.map((o) =>
          o._id === action.payload._id ? { ...o, ...action.payload } : o
        );
        if (state.active?._id === action.payload._id) {
          state.active = { ...state.active, ...action.payload };
        }
      })
      .addCase(deleteOrganization.fulfilled, (state, action) => {
        state.list = state.list.filter((o) => o._id !== action.payload);
        if (state.active?._id === action.payload) {
          state.active = state.list[0] || null;
        }
      })
      // Members
      .addCase(fetchMembers.pending, (state) => {
        state.membersStatus = "loading";
      })
      .addCase(fetchMembers.fulfilled, (state, action) => {
        state.membersStatus = "succeeded";
        state.members = action.payload;
      })
      .addCase(fetchMembers.rejected, (state, action) => {
        state.membersStatus = "failed";
        state.error = action.payload;
      })
      .addCase(updateMemberRole.fulfilled, (state, action) => {
        state.members = state.members.map((m) =>
          m.membershipId === action.payload._id ? { ...m, role: action.payload.role } : m
        );
      })
      .addCase(removeMember.fulfilled, (state, action) => {
        state.members = state.members.filter((m) => m.membershipId !== action.payload);
      })
      // Invites
      .addCase(fetchInvites.fulfilled, (state, action) => {
        state.invites = action.payload;
      })
      .addCase(createInvite.fulfilled, (state, action) => {
        state.invites.unshift(action.payload);
      })
      .addCase(createInvite.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(cancelInvite.fulfilled, (state, action) => {
        state.invites = state.invites.filter((i) => i._id !== action.payload);
      })
      .addCase(acceptInvite.rejected, (state, action) => {
        state.error = action.payload;
      })
      // Labels
      .addCase(fetchLabels.fulfilled, (state, action) => {
        state.labels = action.payload;
      })
      .addCase(createLabel.fulfilled, (state, action) => {
        state.labels.push(action.payload);
      })
      .addCase(createLabel.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(deleteLabel.fulfilled, (state, action) => {
        state.labels = state.labels.filter((l) => l._id !== action.payload);
      });
  },
});

export const { clearOrgError, setActiveOrgLocally } = organizationSlice.actions;
export default organizationSlice.reducer;

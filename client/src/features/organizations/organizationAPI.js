import { api } from "../../lib/axios.js";

export const organizationAPI = {
  create: (payload) => api.post("/organizations", payload),
  list: () => api.get("/organizations"),
  get: (orgId) => api.get(`/organizations/${orgId}`),
  update: (orgId, payload) => api.patch(`/organizations/${orgId}`, payload),
  remove: (orgId) => api.delete(`/organizations/${orgId}`),
  switchActive: (orgId) => api.post(`/organizations/${orgId}/switch`),

  listMembers: (orgId) => api.get(`/organizations/${orgId}/members`),
  updateMemberRole: (orgId, memberId, role) =>
    api.patch(`/organizations/${orgId}/members/${memberId}`, { role }),
  removeMember: (orgId, memberId) =>
    api.delete(`/organizations/${orgId}/members/${memberId}`),

  createInvite: (orgId, payload) => api.post(`/organizations/${orgId}/invites`, payload),
  listInvites: (orgId) => api.get(`/organizations/${orgId}/invites`),
  cancelInvite: (orgId, inviteId) =>
    api.delete(`/organizations/${orgId}/invites/${inviteId}`),
  acceptInvite: (token) => api.post("/organizations/invites/accept", { token }),

  listLabels: (orgId) => api.get(`/organizations/${orgId}/labels`),
  createLabel: (orgId, payload) => api.post(`/organizations/${orgId}/labels`, payload),
  updateLabel: (orgId, labelId, payload) =>
    api.patch(`/organizations/${orgId}/labels/${labelId}`, payload),
  deleteLabel: (orgId, labelId) => api.delete(`/organizations/${orgId}/labels/${labelId}`),

  getCalendarFeed: (orgId, from, to) =>
    api.get(`/organizations/${orgId}/calendar`, { params: { from, to } }),
  createEvent: (orgId, payload) => api.post(`/organizations/${orgId}/events`, payload),
  updateEvent: (orgId, eventId, payload) =>
    api.patch(`/organizations/${orgId}/events/${eventId}`, payload),
  deleteEvent: (orgId, eventId) => api.delete(`/organizations/${orgId}/events/${eventId}`),

  getActivity: (orgId, page = 1) =>
    api.get(`/organizations/${orgId}/activity`, { params: { page } }),
};

import { api } from "../../lib/axios.js";

export const projectAPI = {
  create: (payload) => api.post("/projects", payload),
  list: (organizationId) => api.get("/projects", { params: { organization: organizationId } }),
  get: (projectId) => api.get(`/projects/${projectId}`),
  update: (projectId, payload) => api.patch(`/projects/${projectId}`, payload),
  remove: (projectId) => api.delete(`/projects/${projectId}`),

  createColumn: (projectId, payload) => api.post(`/projects/${projectId}/columns`, payload),
  updateColumn: (projectId, columnId, payload) =>
    api.patch(`/projects/${projectId}/columns/${columnId}`, payload),
  reorderColumns: (projectId, columnIds) =>
    api.patch(`/projects/${projectId}/columns/reorder`, { columnIds }),
  deleteColumn: (projectId, columnId) =>
    api.delete(`/projects/${projectId}/columns/${columnId}`),

  listTasks: (projectId) => api.get(`/projects/${projectId}/tasks`),
  createTask: (projectId, payload) => api.post(`/projects/${projectId}/tasks`, payload),
  updateTask: (taskId, payload) => api.patch(`/tasks/${taskId}`, payload),
  deleteTask: (taskId) => api.delete(`/tasks/${taskId}`),
  moveTask: (taskId, payload) => api.patch(`/tasks/${taskId}/move`, payload),

  addSubtask: (taskId, title) => api.post(`/tasks/${taskId}/subtasks`, { title }),
  updateSubtask: (taskId, subtaskId, payload) =>
    api.patch(`/tasks/${taskId}/subtasks/${subtaskId}`, payload),
  deleteSubtask: (taskId, subtaskId) => api.delete(`/tasks/${taskId}/subtasks/${subtaskId}`),

  uploadAttachment: (taskId, file, onUploadProgress) => {
    const formData = new FormData();
    formData.append("file", file);
    return api.post(`/tasks/${taskId}/attachments`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
      onUploadProgress,
    });
  },
  deleteAttachment: (taskId, attachmentId) =>
    api.delete(`/tasks/${taskId}/attachments/${attachmentId}`),

  listComments: (taskId) => api.get(`/tasks/${taskId}/comments`),
  addComment: (taskId, content) => api.post(`/tasks/${taskId}/comments`, { content }),
  updateComment: (taskId, commentId, content) =>
    api.patch(`/tasks/${taskId}/comments/${commentId}`, { content }),
  deleteComment: (taskId, commentId) => api.delete(`/tasks/${taskId}/comments/${commentId}`),

  getProjectActivity: (projectId, page = 1) =>
    api.get(`/projects/${projectId}/activity`, { params: { page } }),
};

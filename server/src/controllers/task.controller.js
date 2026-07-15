import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import * as taskService from "../services/task.service.js";
import * as commentService from "../services/comment.service.js";
import { logActivity } from "../services/activity.service.js";
import { notifyUsers } from "../services/notification.service.js";
import { emitToProject } from "../socket/index.js";
import { uploadToCloudinary } from "../utils/cloudinaryUpload.js";
import { Project } from "../models/Project.model.js";

export const listTasks = asyncHandler(async (req, res) => {
  const tasks = await taskService.listTasksByProject(req.params.projectId);
  return res.status(200).json(new ApiResponse(200, { tasks }, "Tasks fetched"));
});

export const createTask = asyncHandler(async (req, res) => {
  const task = await taskService.createTask(req.params.projectId, req.user._id, req.body);
  emitToProject(req.params.projectId, "task:created", task);

  const project = await Project.findById(req.params.projectId);
  await logActivity({
    organization: project.organization,
    project: project._id,
    task: task._id,
    actor: req.user._id,
    action: "task.created",
    meta: { title: task.title },
  });

  if (task.assignees?.length) {
    await notifyUsers(
      task.assignees.map((a) => a._id),
      {
        type: "task_assigned",
        title: `You were assigned to "${task.title}"`,
        link: `/projects/${project._id}/board`,
        actorId: req.user._id,
      }
    );
  }

  return res.status(201).json(new ApiResponse(201, { task }, "Task created"));
});

export const updateTask = asyncHandler(async (req, res) => {
  const previous = await taskService.getTaskById(req.params.taskId);
  const previousAssigneeIds = previous.assignees.map((a) => String(a._id));

  const task = await taskService.updateTask(req.params.taskId, req.body);
  emitToProject(req.project._id, "task:updated", task);

  await logActivity({
    organization: req.project.organization,
    project: req.project._id,
    task: task._id,
    actor: req.user._id,
    action: "task.updated",
    meta: { fields: Object.keys(req.body) },
  });

  // Notify newly-added assignees only, not everyone on every edit
  if (req.body.assignees) {
    const newlyAssigned = task.assignees.filter(
      (a) => !previousAssigneeIds.includes(String(a._id))
    );
    if (newlyAssigned.length) {
      await notifyUsers(
        newlyAssigned.map((a) => a._id),
        {
          type: "task_assigned",
          title: `You were assigned to "${task.title}"`,
          link: `/projects/${req.project._id}/board`,
          actorId: req.user._id,
        }
      );
    }
  }

  return res.status(200).json(new ApiResponse(200, { task }, "Task updated"));
});

export const deleteTask = asyncHandler(async (req, res) => {
  await taskService.deleteTask(req.params.taskId);
  emitToProject(req.project._id, "task:deleted", { taskId: req.params.taskId });
  await logActivity({
    organization: req.project.organization,
    project: req.project._id,
    actor: req.user._id,
    action: "task.deleted",
    meta: { taskId: req.params.taskId },
  });
  return res.status(200).json(new ApiResponse(200, null, "Task deleted"));
});

export const moveTask = asyncHandler(async (req, res) => {
  const { task } = await taskService.moveTask(req.params.taskId, req.body);
  emitToProject(req.project._id, "task:moved", task);
  return res.status(200).json(new ApiResponse(200, { task }, "Task moved"));
});

// ---------- Subtasks ----------

export const addSubtask = asyncHandler(async (req, res) => {
  const task = await taskService.addSubtask(req.params.taskId, req.body.title);
  emitToProject(req.project._id, "task:updated", task);
  return res.status(201).json(new ApiResponse(201, { task }, "Subtask added"));
});

export const updateSubtask = asyncHandler(async (req, res) => {
  const task = await taskService.updateSubtask(req.params.taskId, req.params.subtaskId, req.body);
  emitToProject(req.project._id, "task:updated", task);
  return res.status(200).json(new ApiResponse(200, { task }, "Subtask updated"));
});

export const deleteSubtask = asyncHandler(async (req, res) => {
  const task = await taskService.deleteSubtask(req.params.taskId, req.params.subtaskId);
  emitToProject(req.project._id, "task:updated", task);
  return res.status(200).json(new ApiResponse(200, { task }, "Subtask deleted"));
});

// ---------- Attachments ----------

export const uploadAttachment = asyncHandler(async (req, res) => {
  if (!req.file) throw ApiError.badRequest("No file provided");

  const result = await uploadToCloudinary(req.file.buffer, {
    folder: `ai-pm-platform/tasks/${req.params.taskId}`,
    resource_type: "auto",
  });

  const task = await taskService.addAttachment(req.params.taskId, req.user._id, {
    url: result.secure_url,
    publicId: result.public_id,
    filename: req.file.originalname,
    fileType: req.file.mimetype,
    size: req.file.size,
  });

  emitToProject(req.project._id, "task:updated", task);
  return res.status(201).json(new ApiResponse(201, { task }, "File uploaded"));
});

export const deleteAttachment = asyncHandler(async (req, res) => {
  const task = await taskService.deleteAttachment(req.params.taskId, req.params.attachmentId);
  emitToProject(req.project._id, "task:updated", task);
  return res.status(200).json(new ApiResponse(200, { task }, "Attachment deleted"));
});

// ---------- Comments ----------

export const listComments = asyncHandler(async (req, res) => {
  const comments = await commentService.listComments(req.params.taskId);
  return res.status(200).json(new ApiResponse(200, { comments }, "Comments fetched"));
});

export const addComment = asyncHandler(async (req, res) => {
  const comment = await commentService.addComment(req.params.taskId, req.user._id, req.body.content);
  emitToProject(req.project._id, "comment:created", comment);

  const task = await taskService.getTaskById(req.params.taskId);
  await logActivity({
    organization: req.project.organization,
    project: req.project._id,
    task: task._id,
    actor: req.user._id,
    action: "comment.added",
    meta: { preview: req.body.content.slice(0, 80) },
  });

  const recipientIds = task.assignees.map((a) => a._id).filter((id) => String(id) !== String(req.user._id));
  if (recipientIds.length) {
    await notifyUsers(recipientIds, {
      type: "task_commented",
      title: `New comment on "${task.title}"`,
      message: req.body.content.slice(0, 120),
      link: `/projects/${req.project._id}/board`,
      actorId: req.user._id,
    });
  }

  return res.status(201).json(new ApiResponse(201, { comment }, "Comment added"));
});

export const updateComment = asyncHandler(async (req, res) => {
  const comment = await commentService.updateComment(req.params.commentId, req.user._id, req.body.content);
  emitToProject(req.project._id, "comment:updated", comment);
  return res.status(200).json(new ApiResponse(200, { comment }, "Comment updated"));
});

export const deleteComment = asyncHandler(async (req, res) => {
  await commentService.deleteComment(req.params.commentId, req.user._id, req.membership?.role);
  emitToProject(req.project._id, "comment:deleted", { commentId: req.params.commentId });
  return res.status(200).json(new ApiResponse(200, null, "Comment deleted"));
});

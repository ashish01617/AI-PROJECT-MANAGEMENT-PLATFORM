import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { Task } from "../models/Task.model.js";
import { Project } from "../models/Project.model.js";
import { Membership } from "../models/Membership.model.js";

/**
 * For routes shaped /tasks/:taskId (no projectId in the URL). Resolves the
 * task, then its project, then confirms org membership — same guarantee as
 * requireProjectAccess but starting from a task id instead of a project id.
 */
export const requireTaskAccess = asyncHandler(async (req, res, next) => {
  const { taskId } = req.params;

  const task = await Task.findById(taskId);
  if (!task) throw ApiError.notFound("Task not found");

  const project = await Project.findById(task.project);
  if (!project) throw ApiError.notFound("Parent project not found");

  const membership = await Membership.findOne({
    organization: project.organization,
    user: req.user._id,
    status: "active",
  });
  if (!membership) throw ApiError.forbidden("You don't have access to this task");

  req.task = task;
  req.project = project;
  req.membership = membership;
  next();
});

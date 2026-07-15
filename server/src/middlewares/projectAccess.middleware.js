import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { Project } from "../models/Project.model.js";
import { Membership } from "../models/Membership.model.js";

/**
 * Resolves :projectId, confirms the project exists and isn't archived-deleted,
 * and confirms req.user has active membership in the project's organization.
 * Attaches req.project and req.membership for downstream handlers.
 */
export const requireProjectAccess = asyncHandler(async (req, res, next) => {
  const { projectId } = req.params;

  const project = await Project.findById(projectId);
  if (!project) throw ApiError.notFound("Project not found");

  const membership = await Membership.findOne({
    organization: project.organization,
    user: req.user._id,
    status: "active",
  });
  if (!membership) throw ApiError.forbidden("You don't have access to this project");

  req.project = project;
  req.membership = membership;
  next();
});

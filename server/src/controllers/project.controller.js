import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import * as projectService from "../services/project.service.js";
import { Membership } from "../models/Membership.model.js";
import { emitToProject } from "../socket/index.js";

/**
 * createProject/listProjects take the organization id from the request body
 * or query string (not the URL path), so requireOrgRole — which reads
 * req.params.orgId — doesn't cover them. We verify membership here instead,
 * before ever touching the Project collection.
 */
const assertOrgMember = async (userId, organizationId) => {
  const membership = await Membership.findOne({
    organization: organizationId,
    user: userId,
    status: "active",
  });
  if (!membership) throw ApiError.forbidden("You are not a member of this organization");
  return membership;
};

export const createProject = asyncHandler(async (req, res) => {
  await assertOrgMember(req.user._id, req.body.organization);
  const project = await projectService.createProject(req.user._id, req.body);
  return res.status(201).json(new ApiResponse(201, { project }, "Project created"));
});

export const listProjects = asyncHandler(async (req, res) => {
  await assertOrgMember(req.user._id, req.query.organization);
  const projects = await projectService.listProjects(req.query.organization);
  return res.status(200).json(new ApiResponse(200, { projects }, "Projects fetched"));
});

export const getProject = asyncHandler(async (req, res) => {
  const { project, columns } = await projectService.getProjectWithColumns(req.params.projectId);
  return res.status(200).json(new ApiResponse(200, { project, columns }, "Project fetched"));
});

export const updateProject = asyncHandler(async (req, res) => {
  if (req.membership.role === "member") {
    throw ApiError.forbidden("Only admins or the owner can update project settings");
  }
  const project = await projectService.updateProject(req.params.projectId, req.body);
  return res.status(200).json(new ApiResponse(200, { project }, "Project updated"));
});

export const deleteProject = asyncHandler(async (req, res) => {
  if (req.membership.role === "member") {
    throw ApiError.forbidden("Only admins or the owner can delete a project");
  }
  await projectService.deleteProject(req.params.projectId);
  return res.status(200).json(new ApiResponse(200, null, "Project deleted"));
});

export const createColumn = asyncHandler(async (req, res) => {
  const column = await projectService.createColumn(req.params.projectId, req.body);
  emitToProject(req.params.projectId, "column:created", column);
  return res.status(201).json(new ApiResponse(201, { column }, "Column created"));
});

export const updateColumn = asyncHandler(async (req, res) => {
  const column = await projectService.updateColumn(req.params.projectId, req.params.columnId, req.body);
  emitToProject(req.params.projectId, "column:updated", column);
  return res.status(200).json(new ApiResponse(200, { column }, "Column updated"));
});

export const reorderColumns = asyncHandler(async (req, res) => {
  const columns = await projectService.reorderColumns(req.params.projectId, req.body.columnIds);
  emitToProject(req.params.projectId, "column:reordered", { columnIds: req.body.columnIds });
  return res.status(200).json(new ApiResponse(200, { columns }, "Columns reordered"));
});

export const deleteColumn = asyncHandler(async (req, res) => {
  await projectService.deleteColumn(req.params.projectId, req.params.columnId);
  emitToProject(req.params.projectId, "column:deleted", { columnId: req.params.columnId });
  return res.status(200).json(new ApiResponse(200, null, "Column deleted"));
});

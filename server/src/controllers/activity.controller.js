import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import * as activityService from "../services/activity.service.js";

export const listOrganizationActivity = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 30;
  const result = await activityService.listOrganizationActivity(req.params.orgId, { page, limit });
  return res.status(200).json(new ApiResponse(200, result, "Activity fetched"));
});

export const listProjectActivity = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 30;
  const result = await activityService.listProjectActivity(req.params.projectId, { page, limit });
  return res.status(200).json(new ApiResponse(200, result, "Activity fetched"));
});

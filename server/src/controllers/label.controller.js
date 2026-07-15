import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import * as labelService from "../services/label.service.js";

export const listLabels = asyncHandler(async (req, res) => {
  const labels = await labelService.listLabels(req.params.orgId);
  return res.status(200).json(new ApiResponse(200, { labels }, "Labels fetched"));
});

export const createLabel = asyncHandler(async (req, res) => {
  const label = await labelService.createLabel(req.params.orgId, req.body);
  return res.status(201).json(new ApiResponse(201, { label }, "Label created"));
});

export const updateLabel = asyncHandler(async (req, res) => {
  const label = await labelService.updateLabel(req.params.orgId, req.params.labelId, req.body);
  return res.status(200).json(new ApiResponse(200, { label }, "Label updated"));
});

export const deleteLabel = asyncHandler(async (req, res) => {
  await labelService.deleteLabel(req.params.orgId, req.params.labelId);
  return res.status(200).json(new ApiResponse(200, null, "Label deleted"));
});

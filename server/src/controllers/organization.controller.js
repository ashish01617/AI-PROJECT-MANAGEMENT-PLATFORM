import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import * as orgService from "../services/organization.service.js";

export const createOrganization = asyncHandler(async (req, res) => {
  const organization = await orgService.createOrganization(req.user._id, req.body);
  return res
    .status(201)
    .json(new ApiResponse(201, { organization }, "Organization created"));
});

export const listMyOrganizations = asyncHandler(async (req, res) => {
  const organizations = await orgService.listUserOrganizations(req.user._id);
  return res
    .status(200)
    .json(new ApiResponse(200, { organizations }, "Organizations fetched"));
});

export const getOrganization = asyncHandler(async (req, res) => {
  const organization = await orgService.getOrganizationById(req.params.orgId);
  return res
    .status(200)
    .json(new ApiResponse(200, { organization, role: req.membership.role }, "Organization fetched"));
});

export const updateOrganization = asyncHandler(async (req, res) => {
  if (req.membership.role === "member") {
    throw ApiError.forbidden("Only admins or the owner can update organization settings");
  }
  const organization = await orgService.updateOrganization(req.params.orgId, req.body);
  return res
    .status(200)
    .json(new ApiResponse(200, { organization }, "Organization updated"));
});

export const deleteOrganization = asyncHandler(async (req, res) => {
  if (req.membership.role !== "owner") {
    throw ApiError.forbidden("Only the owner can delete the organization");
  }
  await orgService.deleteOrganization(req.params.orgId);
  return res.status(200).json(new ApiResponse(200, null, "Organization deleted"));
});

export const switchOrganization = asyncHandler(async (req, res) => {
  const organization = await orgService.switchActiveOrganization(req.user._id, req.params.orgId);
  return res
    .status(200)
    .json(new ApiResponse(200, { organization }, "Active organization switched"));
});

export const listMembers = asyncHandler(async (req, res) => {
  const members = await orgService.listMembers(req.params.orgId);
  return res.status(200).json(new ApiResponse(200, { members }, "Members fetched"));
});

export const updateMemberRole = asyncHandler(async (req, res) => {
  const member = await orgService.updateMemberRole(
    req.params.orgId,
    req.params.memberId,
    req.body.role,
    req.membership
  );
  return res.status(200).json(new ApiResponse(200, { member }, "Member role updated"));
});

export const removeMember = asyncHandler(async (req, res) => {
  await orgService.removeMember(req.params.orgId, req.params.memberId, req.membership);
  return res.status(200).json(new ApiResponse(200, null, "Member removed"));
});

export const createInvite = asyncHandler(async (req, res) => {
  if (req.membership.role === "member" && !(await isInviteAllowedForMembers(req.params.orgId))) {
    throw ApiError.forbidden("Only admins or the owner can invite members");
  }
  const invite = await orgService.createInvite(req.params.orgId, req.user._id, req.body);
  return res.status(201).json(new ApiResponse(201, { invite }, "Invite sent"));
});

async function isInviteAllowedForMembers(orgId) {
  const organization = await orgService.getOrganizationById(orgId);
  return organization.settings?.allowMemberInvites === true;
}

export const listInvites = asyncHandler(async (req, res) => {
  const invites = await orgService.listInvites(req.params.orgId);
  return res.status(200).json(new ApiResponse(200, { invites }, "Invites fetched"));
});

export const cancelInvite = asyncHandler(async (req, res) => {
  await orgService.cancelInvite(req.params.orgId, req.params.inviteId);
  return res.status(200).json(new ApiResponse(200, null, "Invite cancelled"));
});

export const acceptInvite = asyncHandler(async (req, res) => {
  const organization = await orgService.acceptInvite(req.user._id, req.user.email, req.body.token);
  return res
    .status(200)
    .json(new ApiResponse(200, { organization }, "Invite accepted, welcome aboard!"));
});

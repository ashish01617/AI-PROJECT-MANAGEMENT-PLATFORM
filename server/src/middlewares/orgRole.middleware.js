import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { Membership } from "../models/Membership.model.js";

const ROLE_RANK = { member: 1, admin: 2, owner: 3 };

/**
 * Ensures req.user is an active member of :orgId, and (optionally) holds
 * at least `minRole`. Attaches the resolved membership to req.membership.
 */
export const requireOrgRole = (minRole = "member") =>
  asyncHandler(async (req, res, next) => {
    const { orgId } = req.params;

    const membership = await Membership.findOne({
      organization: orgId,
      user: req.user._id,
      status: "active",
    });

    if (!membership) {
      throw ApiError.forbidden("You are not a member of this organization");
    }

    if (ROLE_RANK[membership.role] < ROLE_RANK[minRole]) {
      throw ApiError.forbidden(`Requires ${minRole} role or higher`);
    }

    req.membership = membership;
    next();
  });

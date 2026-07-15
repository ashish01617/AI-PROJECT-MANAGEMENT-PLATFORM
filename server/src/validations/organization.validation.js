import { z } from "zod";
import { ORG_ROLES } from "../models/Membership.model.js";

const invitableRoles = ORG_ROLES.filter((r) => r !== "owner");

export const createOrganizationSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
    description: z.string().trim().max(300).optional(),
  }),
});

export const updateOrganizationSchema = z.object({
  params: z.object({ orgId: z.string().min(1) }),
  body: z.object({
    name: z.string().trim().min(2).max(80).optional(),
    description: z.string().trim().max(300).optional(),
    settings: z
      .object({
        allowMemberInvites: z.boolean().optional(),
      })
      .optional(),
  }),
});

export const orgIdParamSchema = z.object({
  params: z.object({ orgId: z.string().min(1) }),
});

export const memberParamSchema = z.object({
  params: z.object({ orgId: z.string().min(1), memberId: z.string().min(1) }),
});

export const updateMemberRoleSchema = z.object({
  params: z.object({ orgId: z.string().min(1), memberId: z.string().min(1) }),
  body: z.object({
    role: z.enum(invitableRoles, { errorMap: () => ({ message: "Invalid role" }) }),
  }),
});

export const createInviteSchema = z.object({
  params: z.object({ orgId: z.string().min(1) }),
  body: z.object({
    email: z.string().trim().email(),
    role: z.enum(invitableRoles).default("member"),
  }),
});

export const inviteParamSchema = z.object({
  params: z.object({ orgId: z.string().min(1), inviteId: z.string().min(1) }),
});

export const acceptInviteSchema = z.object({
  body: z.object({
    token: z.string().min(1, "Invite token is required"),
  }),
});

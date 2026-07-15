import { Router } from "express";
import * as orgController from "../controllers/organization.controller.js";
import * as labelController from "../controllers/label.controller.js";
import * as eventController from "../controllers/event.controller.js";
import * as activityController from "../controllers/activity.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { requireOrgRole } from "../middlewares/orgRole.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  createOrganizationSchema,
  updateOrganizationSchema,
  orgIdParamSchema,
  memberParamSchema,
  updateMemberRoleSchema,
  createInviteSchema,
  inviteParamSchema,
  acceptInviteSchema,
} from "../validations/organization.validation.js";
import {
  createLabelSchema,
  updateLabelSchema,
  labelParamSchema,
} from "../validations/label.validation.js";
import {
  calendarFeedQuerySchema,
  createEventSchema,
  updateEventSchema,
  eventParamSchema,
} from "../validations/event.validation.js";

const router = Router();

router.use(requireAuth); // every organization route requires a logged-in user

router.post("/", validate(createOrganizationSchema), orgController.createOrganization);
router.get("/", orgController.listMyOrganizations);
router.post("/invites/accept", validate(acceptInviteSchema), orgController.acceptInvite);

router.get(
  "/:orgId",
  validate(orgIdParamSchema),
  requireOrgRole("member"),
  orgController.getOrganization
);
router.patch(
  "/:orgId",
  validate(updateOrganizationSchema),
  requireOrgRole("admin"),
  orgController.updateOrganization
);
router.delete(
  "/:orgId",
  validate(orgIdParamSchema),
  requireOrgRole("owner"),
  orgController.deleteOrganization
);
router.post(
  "/:orgId/switch",
  validate(orgIdParamSchema),
  requireOrgRole("member"),
  orgController.switchOrganization
);

router.get(
  "/:orgId/members",
  validate(orgIdParamSchema),
  requireOrgRole("member"),
  orgController.listMembers
);
router.patch(
  "/:orgId/members/:memberId",
  validate(updateMemberRoleSchema),
  requireOrgRole("admin"),
  orgController.updateMemberRole
);
router.delete(
  "/:orgId/members/:memberId",
  validate(memberParamSchema),
  requireOrgRole("admin"),
  orgController.removeMember
);

router.post(
  "/:orgId/invites",
  validate(createInviteSchema),
  requireOrgRole("member"),
  orgController.createInvite
);
router.get(
  "/:orgId/invites",
  validate(orgIdParamSchema),
  requireOrgRole("admin"),
  orgController.listInvites
);
router.delete(
  "/:orgId/invites/:inviteId",
  validate(inviteParamSchema),
  requireOrgRole("admin"),
  orgController.cancelInvite
);

// Labels — org-wide tag palette shared across every project
router.get(
  "/:orgId/labels",
  validate(orgIdParamSchema),
  requireOrgRole("member"),
  labelController.listLabels
);
router.post(
  "/:orgId/labels",
  validate(createLabelSchema),
  requireOrgRole("member"),
  labelController.createLabel
);
router.patch(
  "/:orgId/labels/:labelId",
  validate(updateLabelSchema),
  requireOrgRole("admin"),
  labelController.updateLabel
);
router.delete(
  "/:orgId/labels/:labelId",
  validate(labelParamSchema),
  requireOrgRole("admin"),
  labelController.deleteLabel
);

// Calendar — combined feed of standalone events + task due dates
router.get(
  "/:orgId/calendar",
  validate(calendarFeedQuerySchema),
  requireOrgRole("member"),
  eventController.getCalendarFeed
);
router.post(
  "/:orgId/events",
  validate(createEventSchema),
  requireOrgRole("member"),
  eventController.createEvent
);
router.patch(
  "/:orgId/events/:eventId",
  validate(updateEventSchema),
  requireOrgRole("member"),
  eventController.updateEvent
);
router.delete(
  "/:orgId/events/:eventId",
  validate(eventParamSchema),
  requireOrgRole("member"),
  eventController.deleteEvent
);

// Activity timeline
router.get(
  "/:orgId/activity",
  validate(orgIdParamSchema),
  requireOrgRole("member"),
  activityController.listOrganizationActivity
);

export default router;

import mongoose from "mongoose";
import { Organization } from "../models/Organization.model.js";
import { Membership } from "../models/Membership.model.js";
import { Invite } from "../models/Invite.model.js";
import { User } from "../models/User.model.js";
import { ApiError } from "../utils/ApiError.js";
import { uniqueSlug } from "../utils/slugify.js";
import { generateHashedToken, hashToken } from "../utils/tokens.js";
import { sendEmail } from "../utils/sendEmail.js";

const INVITE_EXPIRY_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export const createOrganization = async (userId, { name, description }) => {
  const session = await mongoose.startSession();
  try {
    let organization;
    await session.withTransaction(async () => {
      organization = (
        await Organization.create(
          [{ name, description, slug: uniqueSlug(name), owner: userId }],
          { session }
        )
      )[0];

      await Membership.create(
        [{ organization: organization._id, user: userId, role: "owner" }],
        { session }
      );

      await User.findByIdAndUpdate(
        userId,
        { activeOrganization: organization._id },
        { session }
      );
    });
    return organization;
  } finally {
    session.endSession();
  }
};

export const listUserOrganizations = async (userId) => {
  const memberships = await Membership.find({ user: userId, status: "active" })
    .populate("organization")
    .sort({ createdAt: 1 });

  return memberships
    .filter((m) => m.organization) // guard against orphaned refs
    .map((m) => ({
      ...m.organization.toObject(),
      role: m.role,
      membershipId: m._id,
    }));
};

export const getOrganizationById = async (orgId) => {
  const organization = await Organization.findById(orgId);
  if (!organization) throw ApiError.notFound("Organization not found");
  return organization;
};

export const updateOrganization = async (orgId, updates) => {
  const organization = await Organization.findByIdAndUpdate(
    orgId,
    { $set: updates },
    { new: true, runValidators: true }
  );
  if (!organization) throw ApiError.notFound("Organization not found");
  return organization;
};

export const deleteOrganization = async (orgId) => {
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      await Organization.findByIdAndDelete(orgId, { session });
      await Membership.deleteMany({ organization: orgId }, { session });
      await Invite.deleteMany({ organization: orgId }, { session });
      await User.updateMany(
        { activeOrganization: orgId },
        { $set: { activeOrganization: null } },
        { session }
      );
    });
  } finally {
    session.endSession();
  }
};

export const switchActiveOrganization = async (userId, orgId) => {
  const membership = await Membership.findOne({
    organization: orgId,
    user: userId,
    status: "active",
  });
  if (!membership) throw ApiError.forbidden("You are not a member of this organization");

  await User.findByIdAndUpdate(userId, { activeOrganization: orgId });
  return getOrganizationById(orgId);
};

export const listMembers = async (orgId) => {
  const memberships = await Membership.find({ organization: orgId, status: "active" })
    .populate("user", "name email avatar isEmailVerified")
    .sort({ createdAt: 1 });

  return memberships.map((m) => ({
    membershipId: m._id,
    role: m.role,
    joinedAt: m.joinedAt,
    user: m.user,
  }));
};

export const updateMemberRole = async (orgId, membershipId, newRole, requesterMembership) => {
  const target = await Membership.findOne({ _id: membershipId, organization: orgId });
  if (!target) throw ApiError.notFound("Member not found");

  if (target.role === "owner") {
    throw ApiError.forbidden("Cannot change the owner's role");
  }
  if (requesterMembership.role !== "owner" && newRole === "admin") {
    throw ApiError.forbidden("Only the owner can promote members to admin");
  }

  target.role = newRole;
  await target.save();
  return target;
};

export const removeMember = async (orgId, membershipId, requesterMembership) => {
  const target = await Membership.findOne({ _id: membershipId, organization: orgId });
  if (!target) throw ApiError.notFound("Member not found");

  if (target.role === "owner") {
    throw ApiError.forbidden("The organization owner cannot be removed");
  }
  if (String(target.user) === String(requesterMembership.user)) {
    throw ApiError.badRequest("Use 'leave organization' instead of removing yourself");
  }

  await target.deleteOne();

  // If the removed member had this org as active, clear it
  await User.updateOne(
    { _id: target.user, activeOrganization: orgId },
    { $set: { activeOrganization: null } }
  );
};

export const createInvite = async (orgId, inviterId, { email, role }) => {
  const organization = await getOrganizationById(orgId);

  const userWithEmail = await User.findOne({ email });
  if (userWithEmail) {
    const isMember = await Membership.findOne({
      organization: orgId,
      user: userWithEmail._id,
      status: "active",
    });
    if (isMember) throw ApiError.conflict("This person is already a member");
  }

  const pendingInvite = await Invite.findOne({ organization: orgId, email, status: "pending" });
  if (pendingInvite) throw ApiError.conflict("An invite has already been sent to this email");

  const { rawToken, hashedToken } = generateHashedToken();

  const invite = await Invite.create({
    organization: orgId,
    email,
    role,
    invitedBy: inviterId,
    tokenHash: hashedToken,
    expiresAt: new Date(Date.now() + INVITE_EXPIRY_MS),
  });

  const inviteLink = `${process.env.CLIENT_URL}/invites/accept?token=${rawToken}`;
  await sendEmail({
    to: email,
    subject: `You've been invited to join ${organization.name}`,
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: auto;">
        <h2>You're invited to join ${organization.name}</h2>
        <p>Click below to accept the invitation and join as a ${role}.</p>
        <a href="${inviteLink}" style="display:inline-block;padding:12px 20px;background:#4F46E5;color:#fff;border-radius:8px;text-decoration:none;">Accept Invite</a>
        <p>This link expires in 7 days.</p>
      </div>
    `,
  });

  return invite;
};

export const listInvites = async (orgId) =>
  Invite.find({ organization: orgId, status: "pending" }).sort({ createdAt: -1 });

export const cancelInvite = async (orgId, inviteId) => {
  const invite = await Invite.findOne({ _id: inviteId, organization: orgId });
  if (!invite) throw ApiError.notFound("Invite not found");
  invite.status = "cancelled";
  await invite.save();
};

export const acceptInvite = async (userId, userEmail, rawToken) => {
  const hashedToken = hashToken(rawToken);

  const invite = await Invite.findOne({
    tokenHash: hashedToken,
    status: "pending",
    expiresAt: { $gt: new Date() },
  }).select("+tokenHash");

  if (!invite) throw ApiError.badRequest("Invite link is invalid or has expired");

  if (invite.email !== userEmail) {
    throw ApiError.forbidden("This invite was sent to a different email address");
  }

  const existing = await Membership.findOne({ organization: invite.organization, user: userId });
  if (existing) {
    invite.status = "accepted";
    await invite.save();
    throw ApiError.conflict("You are already a member of this organization");
  }

  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      await Membership.create(
        [{ organization: invite.organization, user: userId, role: invite.role }],
        { session }
      );
      invite.status = "accepted";
      await invite.save({ session });
      await User.findByIdAndUpdate(
        userId,
        { activeOrganization: invite.organization },
        { session }
      );
    });
  } finally {
    session.endSession();
  }

  return getOrganizationById(invite.organization);
};

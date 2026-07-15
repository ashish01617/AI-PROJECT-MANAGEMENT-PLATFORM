import { Activity } from "../models/Activity.model.js";
import { emitToOrganization } from "../socket/index.js";

/**
 * Fire-and-forget activity logger. Never throws into the caller's request —
 * an audit-log write failing shouldn't fail the actual task/comment/etc
 * operation the user asked for. We log the error and move on.
 */
export const logActivity = async ({ organization, project, task, actor, action, meta = {} }) => {
  try {
    const activity = await Activity.create({ organization, project, task, actor, action, meta });
    const populated = await activity.populate("actor", "name avatar");
    emitToOrganization(organization, "activity:created", populated);
    return populated;
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("Failed to log activity:", err.message);
    return null;
  }
};

export const listOrganizationActivity = async (organizationId, { page = 1, limit = 30 } = {}) => {
  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    Activity.find({ organization: organizationId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("actor", "name avatar")
      .populate("task", "title")
      .populate("project", "name key color"),
    Activity.countDocuments({ organization: organizationId }),
  ]);
  return { items, total, page, pages: Math.ceil(total / limit) };
};

export const listProjectActivity = async (projectId, { page = 1, limit = 30 } = {}) => {
  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    Activity.find({ project: projectId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("actor", "name avatar")
      .populate("task", "title"),
    Activity.countDocuments({ project: projectId }),
  ]);
  return { items, total, page, pages: Math.ceil(total / limit) };
};

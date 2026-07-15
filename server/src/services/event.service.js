import { Event } from "../models/Event.model.js";
import { Task } from "../models/Task.model.js";
import { Project } from "../models/Project.model.js";
import { ApiError } from "../utils/ApiError.js";

export const listEvents = async (organizationId, { from, to }) =>
  Event.find({
    organization: organizationId,
    startDate: { $lte: to },
    endDate: { $gte: from },
  }).sort({ startDate: 1 });

export const createEvent = async (organizationId, userId, payload) =>
  Event.create({ ...payload, organization: organizationId, createdBy: userId });

export const updateEvent = async (organizationId, eventId, updates) => {
  const event = await Event.findOneAndUpdate(
    { _id: eventId, organization: organizationId },
    { $set: updates },
    { new: true, runValidators: true }
  );
  if (!event) throw ApiError.notFound("Event not found");
  return event;
};

export const deleteEvent = async (organizationId, eventId) => {
  const event = await Event.findOneAndDelete({ _id: eventId, organization: organizationId });
  if (!event) throw ApiError.notFound("Event not found");
};

/**
 * Combines standalone Events with task due dates across every project in
 * the organization, for one date range — this is what actually powers the
 * Calendar page's month view in a single request.
 */
export const getCalendarFeed = async (organizationId, { from, to }) => {
  const projectIds = await Project.find({ organization: organizationId }).distinct("_id");

  const [events, tasksWithDueDates] = await Promise.all([
    listEvents(organizationId, { from, to }),
    Task.find({
      project: { $in: projectIds },
      isArchived: false,
      dueDate: { $gte: from, $lte: to },
    })
      .populate("assignees", "name avatar")
      .populate("project", "name key color")
      .select("title dueDate priority project assignees column"),
  ]);

  return { events, tasks: tasksWithDueDates };
};

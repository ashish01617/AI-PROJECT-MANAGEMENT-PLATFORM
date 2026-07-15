import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import * as eventService from "../services/event.service.js";

const parseRange = (query) => ({
  from: new Date(query.from),
  to: new Date(query.to),
});

export const getCalendarFeed = asyncHandler(async (req, res) => {
  const feed = await eventService.getCalendarFeed(req.params.orgId, parseRange(req.query));
  return res.status(200).json(new ApiResponse(200, feed, "Calendar feed fetched"));
});

export const createEvent = asyncHandler(async (req, res) => {
  const event = await eventService.createEvent(req.params.orgId, req.user._id, req.body);
  return res.status(201).json(new ApiResponse(201, { event }, "Event created"));
});

export const updateEvent = asyncHandler(async (req, res) => {
  const event = await eventService.updateEvent(req.params.orgId, req.params.eventId, req.body);
  return res.status(200).json(new ApiResponse(200, { event }, "Event updated"));
});

export const deleteEvent = asyncHandler(async (req, res) => {
  await eventService.deleteEvent(req.params.orgId, req.params.eventId);
  return res.status(200).json(new ApiResponse(200, null, "Event deleted"));
});

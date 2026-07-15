import { z } from "zod";

const objectId = z.string().min(1);
const hexColor = z.string().regex(/^#([0-9A-Fa-f]{3}){1,2}$/, "Must be a valid hex color").optional();

export const calendarFeedQuerySchema = z.object({
  params: z.object({ orgId: objectId }),
  query: z.object({
    from: z.string().datetime({ offset: true }).or(z.string().min(8)),
    to: z.string().datetime({ offset: true }).or(z.string().min(8)),
  }),
});

export const createEventSchema = z.object({
  params: z.object({ orgId: objectId }),
  body: z.object({
    title: z.string().trim().min(1).max(150),
    description: z.string().trim().max(1000).optional(),
    project: objectId.nullable().optional(),
    startDate: z.string().min(8),
    endDate: z.string().min(8),
    allDay: z.boolean().optional(),
    color: hexColor,
  }),
});

export const updateEventSchema = z.object({
  params: z.object({ orgId: objectId, eventId: objectId }),
  body: z.object({
    title: z.string().trim().min(1).max(150).optional(),
    description: z.string().trim().max(1000).optional(),
    startDate: z.string().min(8).optional(),
    endDate: z.string().min(8).optional(),
    allDay: z.boolean().optional(),
    color: hexColor,
  }),
});

export const eventParamSchema = z.object({
  params: z.object({ orgId: objectId, eventId: objectId }),
});

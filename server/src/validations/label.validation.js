import { z } from "zod";

const objectId = z.string().min(1);
const hexColor = z.string().regex(/^#([0-9A-Fa-f]{3}){1,2}$/, "Must be a valid hex color").optional();

export const orgIdParamSchema = z.object({
  params: z.object({ orgId: objectId }),
});

export const createLabelSchema = z.object({
  params: z.object({ orgId: objectId }),
  body: z.object({
    name: z.string().trim().min(1).max(30),
    color: hexColor,
  }),
});

export const updateLabelSchema = z.object({
  params: z.object({ orgId: objectId, labelId: objectId }),
  body: z.object({
    name: z.string().trim().min(1).max(30).optional(),
    color: hexColor,
  }),
});

export const labelParamSchema = z.object({
  params: z.object({ orgId: objectId, labelId: objectId }),
});

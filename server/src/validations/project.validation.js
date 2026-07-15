import { z } from "zod";
import { TASK_PRIORITIES } from "../models/Task.model.js";

const objectId = z.string().min(1);
const hexColor = z
  .string()
  .regex(/^#([0-9A-Fa-f]{3}){1,2}$/, "Must be a valid hex color")
  .optional();

export const createProjectSchema = z.object({
  body: z.object({
    organization: objectId,
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
    key: z
      .string()
      .trim()
      .min(2, "Key must be 2-6 characters")
      .max(6, "Key must be 2-6 characters")
      .regex(/^[A-Za-z0-9]+$/, "Key can only contain letters and numbers"),
    description: z.string().trim().max(500).optional(),
    color: hexColor,
  }),
});

export const updateProjectSchema = z.object({
  params: z.object({ projectId: objectId }),
  body: z.object({
    name: z.string().trim().min(2).max(80).optional(),
    description: z.string().trim().max(500).optional(),
    color: hexColor,
    isArchived: z.boolean().optional(),
  }),
});

export const projectIdParamSchema = z.object({
  params: z.object({ projectId: objectId }),
});

export const listProjectsQuerySchema = z.object({
  query: z.object({
    organization: objectId,
  }),
});

export const createColumnSchema = z.object({
  params: z.object({ projectId: objectId }),
  body: z.object({
    name: z.string().trim().min(1).max(40),
    color: hexColor,
  }),
});

export const updateColumnSchema = z.object({
  params: z.object({ projectId: objectId, columnId: objectId }),
  body: z.object({
    name: z.string().trim().min(1).max(40).optional(),
    color: hexColor,
  }),
});

export const reorderColumnsSchema = z.object({
  params: z.object({ projectId: objectId }),
  body: z.object({
    columnIds: z.array(objectId).min(1),
  }),
});

export const columnParamSchema = z.object({
  params: z.object({ projectId: objectId, columnId: objectId }),
});

export const createTaskSchema = z.object({
  params: z.object({ projectId: objectId }),
  body: z.object({
    title: z.string().trim().min(1, "Title is required").max(200),
    description: z.string().trim().max(5000).optional(),
    columnId: objectId,
    priority: z.enum(TASK_PRIORITIES).optional(),
    assignees: z.array(objectId).optional(),
    labels: z.array(objectId).optional(),
    dueDate: z.string().datetime().nullable().optional(),
  }),
});

export const updateTaskSchema = z.object({
  params: z.object({ taskId: objectId }),
  body: z.object({
    title: z.string().trim().min(1).max(200).optional(),
    description: z.string().trim().max(5000).optional(),
    priority: z.enum(TASK_PRIORITIES).optional(),
    assignees: z.array(objectId).optional(),
    labels: z.array(objectId).optional(),
    dueDate: z.string().datetime().nullable().optional(),
  }),
});

export const moveTaskSchema = z.object({
  params: z.object({ taskId: objectId }),
  body: z.object({
    columnId: objectId,
    beforeId: objectId.nullable().optional(),
    afterId: objectId.nullable().optional(),
  }),
});

export const taskIdParamSchema = z.object({
  params: z.object({ taskId: objectId }),
});

// ---------- Subtasks ----------

export const addSubtaskSchema = z.object({
  params: z.object({ taskId: objectId }),
  body: z.object({ title: z.string().trim().min(1).max(200) }),
});

export const updateSubtaskSchema = z.object({
  params: z.object({ taskId: objectId, subtaskId: objectId }),
  body: z.object({
    title: z.string().trim().min(1).max(200).optional(),
    isCompleted: z.boolean().optional(),
  }),
});

export const subtaskParamSchema = z.object({
  params: z.object({ taskId: objectId, subtaskId: objectId }),
});

// ---------- Attachments ----------

export const attachmentParamSchema = z.object({
  params: z.object({ taskId: objectId, attachmentId: objectId }),
});

// ---------- Comments ----------

export const addCommentSchema = z.object({
  params: z.object({ taskId: objectId }),
  body: z.object({ content: z.string().trim().min(1, "Comment cannot be empty").max(3000) }),
});

export const updateCommentSchema = z.object({
  params: z.object({ taskId: objectId, commentId: objectId }),
  body: z.object({ content: z.string().trim().min(1).max(3000) }),
});

export const commentParamSchema = z.object({
  params: z.object({ taskId: objectId, commentId: objectId }),
});

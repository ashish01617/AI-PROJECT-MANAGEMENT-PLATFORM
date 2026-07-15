import { Router } from "express";
import * as taskController from "../controllers/task.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { requireTaskAccess } from "../middlewares/taskAccess.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { uploadSingleFile } from "../middlewares/upload.middleware.js";
import {
  updateTaskSchema,
  moveTaskSchema,
  taskIdParamSchema,
  addSubtaskSchema,
  updateSubtaskSchema,
  subtaskParamSchema,
  attachmentParamSchema,
  addCommentSchema,
  updateCommentSchema,
  commentParamSchema,
} from "../validations/project.validation.js";

const router = Router();

router.use(requireAuth);

router.patch(
  "/:taskId",
  validate(updateTaskSchema),
  requireTaskAccess,
  taskController.updateTask
);
router.delete(
  "/:taskId",
  validate(taskIdParamSchema),
  requireTaskAccess,
  taskController.deleteTask
);
router.patch(
  "/:taskId/move",
  validate(moveTaskSchema),
  requireTaskAccess,
  taskController.moveTask
);

// Subtasks
router.post(
  "/:taskId/subtasks",
  validate(addSubtaskSchema),
  requireTaskAccess,
  taskController.addSubtask
);
router.patch(
  "/:taskId/subtasks/:subtaskId",
  validate(updateSubtaskSchema),
  requireTaskAccess,
  taskController.updateSubtask
);
router.delete(
  "/:taskId/subtasks/:subtaskId",
  validate(subtaskParamSchema),
  requireTaskAccess,
  taskController.deleteSubtask
);

// Attachments (Cloudinary file upload)
router.post(
  "/:taskId/attachments",
  requireTaskAccess,
  uploadSingleFile,
  taskController.uploadAttachment
);
router.delete(
  "/:taskId/attachments/:attachmentId",
  validate(attachmentParamSchema),
  requireTaskAccess,
  taskController.deleteAttachment
);

// Comments
router.get(
  "/:taskId/comments",
  validate(taskIdParamSchema),
  requireTaskAccess,
  taskController.listComments
);
router.post(
  "/:taskId/comments",
  validate(addCommentSchema),
  requireTaskAccess,
  taskController.addComment
);
router.patch(
  "/:taskId/comments/:commentId",
  validate(updateCommentSchema),
  requireTaskAccess,
  taskController.updateComment
);
router.delete(
  "/:taskId/comments/:commentId",
  validate(commentParamSchema),
  requireTaskAccess,
  taskController.deleteComment
);

export default router;

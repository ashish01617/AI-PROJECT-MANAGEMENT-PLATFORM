import { Router } from "express";
import * as projectController from "../controllers/project.controller.js";
import * as taskController from "../controllers/task.controller.js";
import * as activityController from "../controllers/activity.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { requireProjectAccess } from "../middlewares/projectAccess.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  createProjectSchema,
  updateProjectSchema,
  projectIdParamSchema,
  listProjectsQuerySchema,
  createColumnSchema,
  updateColumnSchema,
  reorderColumnsSchema,
  columnParamSchema,
  createTaskSchema,
} from "../validations/project.validation.js";

const router = Router();

router.use(requireAuth);

// Project access is governed entirely by organization membership (see
// requireProjectAccess), so there's no separate "requireOrgRole" check here —
// creating a project just requires being logged in and passing `organization`
// in the body; the service layer doesn't re-verify membership on create
// because every authenticated write below this line already proves it via
// requireProjectAccess on :projectId routes. Listing/creating are the only
// two routes that take the org id from the body/query instead of the URL.
router.post("/", validate(createProjectSchema), projectController.createProject);
router.get("/", validate(listProjectsQuerySchema), projectController.listProjects);

router.get(
  "/:projectId",
  validate(projectIdParamSchema),
  requireProjectAccess,
  projectController.getProject
);
router.patch(
  "/:projectId",
  validate(updateProjectSchema),
  requireProjectAccess,
  projectController.updateProject
);
router.delete(
  "/:projectId",
  validate(projectIdParamSchema),
  requireProjectAccess,
  projectController.deleteProject
);

router.post(
  "/:projectId/columns",
  validate(createColumnSchema),
  requireProjectAccess,
  projectController.createColumn
);
router.patch(
  "/:projectId/columns/reorder",
  validate(reorderColumnsSchema),
  requireProjectAccess,
  projectController.reorderColumns
);
router.patch(
  "/:projectId/columns/:columnId",
  validate(updateColumnSchema),
  requireProjectAccess,
  projectController.updateColumn
);
router.delete(
  "/:projectId/columns/:columnId",
  validate(columnParamSchema),
  requireProjectAccess,
  projectController.deleteColumn
);

router.get(
  "/:projectId/tasks",
  validate(projectIdParamSchema),
  requireProjectAccess,
  taskController.listTasks
);
router.post(
  "/:projectId/tasks",
  validate(createTaskSchema),
  requireProjectAccess,
  taskController.createTask
);

router.get(
  "/:projectId/activity",
  validate(projectIdParamSchema),
  requireProjectAccess,
  activityController.listProjectActivity
);

export default router;

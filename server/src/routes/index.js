import { Router } from "express";
import authRoutes from "./auth.routes.js";
import organizationRoutes from "./organization.routes.js";
import projectRoutes from "./project.routes.js";
import taskRoutes from "./task.routes.js";
import notificationRoutes from "./notification.routes.js";

const router = Router();

router.get("/health", (req, res) => res.status(200).json({ success: true, message: "OK" }));
router.use("/auth", authRoutes);
router.use("/organizations", organizationRoutes);
router.use("/projects", projectRoutes);
router.use("/tasks", taskRoutes);
router.use("/notifications", notificationRoutes);

export default router;

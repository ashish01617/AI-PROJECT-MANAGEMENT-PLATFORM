import { Server } from "socket.io";
import { logger } from "../utils/logger.js";
import { verifyAccessToken } from "../utils/tokens.js";
import { Membership } from "../models/Membership.model.js";
import { Project } from "../models/Project.model.js";

let io = null;

/**
 * Verifies the same JWT access token used for REST calls during the
 * socket handshake (sent via `auth: { token }` on the client), so every
 * connected socket is tied to a known, authenticated user before it can
 * join any room. Without this, `user:<id>` notification rooms and
 * `org:<id>` board rooms could be joined by guessing an id.
 */
const authenticateSocket = (socket, next) => {
  const token =
    socket.handshake.auth?.token ||
    socket.handshake.headers?.cookie
      ?.split("; ")
      .find((c) => c.startsWith("accessToken="))
      ?.split("=")[1];

  if (!token) return next(new Error("Unauthorized: no access token provided"));

  try {
    const decoded = verifyAccessToken(token);
    socket.data.userId = decoded.userId;
    next();
  } catch {
    next(new Error("Unauthorized: invalid or expired access token"));
  }
};

export const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL,
      credentials: true,
    },
  });

  io.use(authenticateSocket);

  io.on("connection", (socket) => {
    const userId = socket.data.userId;
    logger.info(`Socket connected: ${socket.id} (user ${userId})`);

    // Every authenticated socket auto-joins its own private notification room —
    // no client action needed, and no other user can join on your behalf.
    socket.join(`user:${userId}`);

    // Board rooms are joined on request (only while that board is actually
    // open), but we still verify membership server-side before allowing it —
    // a client can't subscribe to an org/project it doesn't belong to.
    socket.on("join:organization", async (orgId) => {
      const isMember = await Membership.exists({ organization: orgId, user: userId, status: "active" });
      if (isMember) socket.join(`org:${orgId}`);
    });

    socket.on("join:project", async (projectId) => {
      const project = await Project.findById(projectId).select("organization");
      if (!project) return;
      const isMember = await Membership.exists({
        organization: project.organization,
        user: userId,
        status: "active",
      });
      if (isMember) socket.join(`project:${projectId}`);
    });
    socket.on("leave:project", (projectId) => socket.leave(`project:${projectId}`));

    socket.on("disconnect", () => {
      logger.info(`Socket disconnected: ${socket.id}`);
    });
  });

  return io;
};

/** Fetch the live Socket.IO instance from anywhere in the app (controllers, services). */
export const getIO = () => {
  if (!io) {
    throw new Error("Socket.io has not been initialized yet — call initSocket() first");
  }
  return io;
};

/** Convenience helper: emit an event to everyone viewing a given project's board. */
export const emitToProject = (projectId, event, payload) => {
  if (!io) return; // socket not initialized (e.g. in a test context) — fail silently
  io.to(`project:${projectId}`).emit(event, payload);
};

/** Convenience helper: emit an event to everyone in an organization (activity feed, etc). */
export const emitToOrganization = (organizationId, event, payload) => {
  if (!io) return;
  io.to(`org:${organizationId}`).emit(event, payload);
};

/** Convenience helper: push a real-time event straight to one user (notifications). */
export const emitToUser = (userId, event, payload) => {
  if (!io) return;
  io.to(`user:${userId}`).emit(event, payload);
};

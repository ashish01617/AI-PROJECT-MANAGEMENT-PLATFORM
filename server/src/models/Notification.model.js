import mongoose from "mongoose";

export const NOTIFICATION_TYPES = [
  "task_assigned",
  "task_commented",
  "task_due_soon",
  "org_invite",
  "project_added",
];

const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: { type: String, enum: NOTIFICATION_TYPES, required: true },
    title: { type: String, required: true, trim: true, maxlength: 150 },
    message: { type: String, trim: true, maxlength: 300, default: "" },
    link: { type: String, default: "" }, // frontend route to deep-link to (e.g. /projects/:id/board)
    actor: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, // who triggered it
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

notificationSchema.index({ user: 1, createdAt: -1 });
notificationSchema.index({ user: 1, isRead: 1 });

export const Notification = mongoose.model("Notification", notificationSchema);

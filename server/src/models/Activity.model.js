import mongoose from "mongoose";

/**
 * A single append-only feed entry. `action` is a short machine-readable key
 * (e.g. "task.created", "task.moved", "comment.added") and `meta` carries
 * whatever small bits of context the frontend needs to render a human
 * sentence without a second round-trip (e.g. { fromColumn, toColumn }).
 * We deliberately don't store a rendered message string — that couples the
 * log to one phrasing/locale forever; render it client-side from `action` + `meta`.
 */
const activitySchema = new mongoose.Schema(
  {
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
      index: true,
    },
    project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", index: true },
    task: { type: mongoose.Schema.Types.ObjectId, ref: "Task", index: true },
    actor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    action: { type: String, required: true },
    meta: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

activitySchema.index({ organization: 1, createdAt: -1 });
activitySchema.index({ project: 1, createdAt: -1 });

export const Activity = mongoose.model("Activity", activitySchema);

import mongoose from "mongoose";

export const TASK_PRIORITIES = ["low", "medium", "high", "urgent"];

const subtaskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    isCompleted: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const attachmentSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true }, // Cloudinary id, needed to delete later
    filename: { type: String, required: true },
    fileType: { type: String, default: "" },
    size: { type: Number, default: 0 }, // bytes
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const taskSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },
    column: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Column",
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, trim: true, maxlength: 5000, default: "" },
    priority: { type: String, enum: TASK_PRIORITIES, default: "medium" },
    assignees: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    labels: [{ type: mongoose.Schema.Types.ObjectId, ref: "Label" }],
    dueDate: { type: Date, default: null },

    subtasks: [subtaskSchema],
    attachments: [attachmentSchema],
    commentCount: { type: Number, default: 0 }, // denormalized for fast list rendering

    // Fractional index within its column — enables O(1) reordering on drag & drop
    // instead of re-writing every task's position. See utils/positioning.js.
    position: { type: Number, required: true },

    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    isArchived: { type: Boolean, default: false },
  },
  { timestamps: true }
);

taskSchema.index({ column: 1, position: 1 });
taskSchema.index({ project: 1, dueDate: 1 }); // powers the calendar view

export const Task = mongoose.model("Task", taskSchema);

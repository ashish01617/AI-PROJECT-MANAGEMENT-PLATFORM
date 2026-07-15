import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    // Short uppercase code used as a human-friendly task prefix (e.g. "ENG-134")
    key: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      maxlength: 6,
    },
    description: { type: String, trim: true, maxlength: 500, default: "" },
    color: { type: String, default: "#6366f1" }, // hex, used for project avatar/badge
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    isArchived: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Project keys (e.g. "ENG") must be unique within an organization, not globally
projectSchema.index({ organization: 1, key: 1 }, { unique: true });

export const Project = mongoose.model("Project", projectSchema);

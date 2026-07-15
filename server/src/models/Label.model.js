import mongoose from "mongoose";

const labelSchema = new mongoose.Schema(
  {
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 30 },
    color: { type: String, default: "#6366f1" },
  },
  { timestamps: true }
);

labelSchema.index({ organization: 1, name: 1 }, { unique: true });

export const Label = mongoose.model("Label", labelSchema);

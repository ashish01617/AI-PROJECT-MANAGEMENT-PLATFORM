import mongoose from "mongoose";

const columnSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 40 },
    color: { type: String, default: "#94a3b8" },
    order: { type: Number, required: true }, // left-to-right board position
    isDefault: { type: Boolean, default: false }, // seeded columns can't be deleted below a minimum of 1
  },
  { timestamps: true }
);

columnSchema.index({ project: 1, order: 1 });

export const Column = mongoose.model("Column", columnSchema);

import mongoose from "mongoose";

export const ORG_ROLES = ["owner", "admin", "member"];

const membershipSchema = new mongoose.Schema(
  {
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    role: {
      type: String,
      enum: ORG_ROLES,
      default: "member",
    },
    status: {
      type: String,
      enum: ["active", "removed"],
      default: "active",
    },
    joinedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// A user can only have one membership per organization
membershipSchema.index({ organization: 1, user: 1 }, { unique: true });

export const Membership = mongoose.model("Membership", membershipSchema);

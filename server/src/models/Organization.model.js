import mongoose from "mongoose";

const organizationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    logo: {
      url: { type: String, default: "" },
      publicId: { type: String, default: "" },
    },
    description: { type: String, trim: true, maxlength: 300, default: "" },
    settings: {
      allowMemberInvites: { type: Boolean, default: false }, // if false, only owner/admin can invite
    },
  },
  { timestamps: true }
);

export const Organization = mongoose.model("Organization", organizationSchema);

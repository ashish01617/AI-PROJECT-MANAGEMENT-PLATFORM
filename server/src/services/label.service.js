import { Label } from "../models/Label.model.js";
import { Task } from "../models/Task.model.js";
import { ApiError } from "../utils/ApiError.js";

export const listLabels = async (organizationId) =>
  Label.find({ organization: organizationId }).sort({ name: 1 });

export const createLabel = async (organizationId, { name, color }) => {
  const existing = await Label.findOne({ organization: organizationId, name });
  if (existing) throw ApiError.conflict("A label with this name already exists");
  return Label.create({ organization: organizationId, name, color });
};

export const updateLabel = async (organizationId, labelId, updates) => {
  const label = await Label.findOneAndUpdate(
    { _id: labelId, organization: organizationId },
    { $set: updates },
    { new: true, runValidators: true }
  );
  if (!label) throw ApiError.notFound("Label not found");
  return label;
};

export const deleteLabel = async (organizationId, labelId) => {
  const label = await Label.findOneAndDelete({ _id: labelId, organization: organizationId });
  if (!label) throw ApiError.notFound("Label not found");
  // Detach the label from any tasks that had it, so we don't leave dangling refs
  await Task.updateMany({ labels: labelId }, { $pull: { labels: labelId } });
};

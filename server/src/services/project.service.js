import mongoose from "mongoose";
import { Project } from "../models/Project.model.js";
import { Column } from "../models/Column.model.js";
import { Task } from "../models/Task.model.js";
import { ApiError } from "../utils/ApiError.js";

const DEFAULT_COLUMNS = ["Backlog", "To Do", "In Progress", "Done"];

export const createProject = async (userId, { organization, name, key, description, color }) => {
  const existing = await Project.findOne({ organization, key: key.toUpperCase() });
  if (existing) {
    throw ApiError.conflict(`A project with key "${key.toUpperCase()}" already exists in this organization`);
  }

  const session = await mongoose.startSession();
  try {
    let project;
    await session.withTransaction(async () => {
      project = (
        await Project.create(
          [
            {
              organization,
              name,
              key: key.toUpperCase(),
              description,
              color,
              createdBy: userId,
            },
          ],
          { session }
        )
      )[0];

      await Column.insertMany(
        DEFAULT_COLUMNS.map((colName, index) => ({
          project: project._id,
          name: colName,
          order: index,
          isDefault: true,
        })),
        { session }
      );
    });
    return project;
  } finally {
    session.endSession();
  }
};

export const listProjects = async (organizationId) =>
  Project.find({ organization: organizationId, isArchived: false }).sort({ createdAt: -1 });

export const getProjectWithColumns = async (projectId) => {
  const [project, columns] = await Promise.all([
    Project.findById(projectId),
    Column.find({ project: projectId }).sort({ order: 1 }),
  ]);
  if (!project) throw ApiError.notFound("Project not found");
  return { project, columns };
};

export const updateProject = async (projectId, updates) => {
  const project = await Project.findByIdAndUpdate(
    projectId,
    { $set: updates },
    { new: true, runValidators: true }
  );
  if (!project) throw ApiError.notFound("Project not found");
  return project;
};

export const deleteProject = async (projectId) => {
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      await Task.deleteMany({ project: projectId }, { session });
      await Column.deleteMany({ project: projectId }, { session });
      await Project.findByIdAndDelete(projectId, { session });
    });
  } finally {
    session.endSession();
  }
};

export const createColumn = async (projectId, { name, color }) => {
  const lastColumn = await Column.findOne({ project: projectId }).sort({ order: -1 });
  const order = lastColumn ? lastColumn.order + 1 : 0;
  return Column.create({ project: projectId, name, color, order });
};

export const updateColumn = async (projectId, columnId, updates) => {
  const column = await Column.findOneAndUpdate(
    { _id: columnId, project: projectId },
    { $set: updates },
    { new: true, runValidators: true }
  );
  if (!column) throw ApiError.notFound("Column not found");
  return column;
};

export const reorderColumns = async (projectId, columnIds) => {
  const columns = await Column.find({ project: projectId });
  if (columns.length !== columnIds.length) {
    throw ApiError.badRequest("columnIds must include every column in this project exactly once");
  }

  const bulkOps = columnIds.map((id, index) => ({
    updateOne: {
      filter: { _id: id, project: projectId },
      update: { $set: { order: index } },
    },
  }));
  await Column.bulkWrite(bulkOps);

  return Column.find({ project: projectId }).sort({ order: 1 });
};

export const deleteColumn = async (projectId, columnId) => {
  const column = await Column.findOne({ _id: columnId, project: projectId });
  if (!column) throw ApiError.notFound("Column not found");

  const remainingColumns = await Column.countDocuments({ project: projectId });
  if (remainingColumns <= 1) {
    throw ApiError.badRequest("A board must have at least one column");
  }

  const taskCount = await Task.countDocuments({ column: columnId, isArchived: false });
  if (taskCount > 0) {
    throw ApiError.badRequest(
      "Move or delete all tasks in this column before deleting it"
    );
  }

  await column.deleteOne();
};

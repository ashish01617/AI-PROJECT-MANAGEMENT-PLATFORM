import { Task } from "../models/Task.model.js";
import { Column } from "../models/Column.model.js";
import { ApiError } from "../utils/ApiError.js";
import { computePosition, rebalancePositions, INITIAL_GAP } from "../utils/positioning.js";
import { deleteFromCloudinary } from "../utils/cloudinaryUpload.js";

const POPULATE_ASSIGNEES = "name email avatar";

export const listTasksByProject = async (projectId) =>
  Task.find({ project: projectId, isArchived: false })
    .populate("assignees", POPULATE_ASSIGNEES)
    .populate("labels")
    .sort({ position: 1 });

export const getTaskById = async (taskId) => {
  const task = await Task.findById(taskId)
    .populate("assignees", POPULATE_ASSIGNEES)
    .populate("labels");
  if (!task) throw ApiError.notFound("Task not found");
  return task;
};

export const createTask = async (
  projectId,
  userId,
  { title, description, columnId, priority, assignees, dueDate, labels }
) => {
  const column = await Column.findOne({ _id: columnId, project: projectId });
  if (!column) throw ApiError.badRequest("Target column does not belong to this project");

  const lastTask = await Task.findOne({ column: columnId }).sort({ position: -1 });
  const position = lastTask ? lastTask.position + INITIAL_GAP : INITIAL_GAP;

  const task = await Task.create({
    project: projectId,
    column: columnId,
    title,
    description,
    priority,
    assignees,
    labels,
    dueDate,
    position,
    createdBy: userId,
  });

  return getTaskById(task._id);
};

export const updateTask = async (taskId, updates) => {
  const task = await Task.findByIdAndUpdate(taskId, { $set: updates }, { new: true, runValidators: true })
    .populate("assignees", POPULATE_ASSIGNEES)
    .populate("labels");
  if (!task) throw ApiError.notFound("Task not found");
  return task;
};

export const deleteTask = async (taskId) => {
  const task = await Task.findByIdAndDelete(taskId);
  if (!task) throw ApiError.notFound("Task not found");
  // Clean up any Cloudinary attachments so we don't leak storage
  await Promise.all(
    (task.attachments || []).map((a) => deleteFromCloudinary(a.publicId).catch(() => null))
  );
  return task;
};

/**
 * Moves a task to a (possibly new) column, positioned between the tasks
 * identified by beforeId/afterId (as currently ordered in the target
 * column on the client). Uses fractional indexing so this is a single
 * document write in the common case — no re-indexing every card in the column.
 */
export const moveTask = async (taskId, { columnId, beforeId, afterId }) => {
  const task = await Task.findById(taskId);
  if (!task) throw ApiError.notFound("Task not found");

  const column = await Column.findOne({ _id: columnId, project: task.project });
  if (!column) throw ApiError.badRequest("Target column does not belong to this project");

  const [beforeTask, afterTask] = await Promise.all([
    beforeId ? Task.findOne({ _id: beforeId, column: columnId }) : null,
    afterId ? Task.findOne({ _id: afterId, column: columnId }) : null,
  ]);

  const { position, needsRebalance } = computePosition(
    beforeTask?.position ?? null,
    afterTask?.position ?? null
  );

  const fromColumn = task.column;
  task.column = columnId;
  task.position = position;
  await task.save();

  if (needsRebalance) {
    await rebalanceColumn(columnId);
  }

  return { task: await getTaskById(taskId), fromColumn };
};

const rebalanceColumn = async (columnId) => {
  const tasks = await Task.find({ column: columnId }).sort({ position: 1 });
  const rebalanced = rebalancePositions(tasks.map((t) => t._id));

  await Task.bulkWrite(
    rebalanced.map(({ id, position }) => ({
      updateOne: { filter: { _id: id }, update: { $set: { position } } },
    }))
  );
};

// ---------- Subtasks ----------

export const addSubtask = async (taskId, title) => {
  const task = await Task.findByIdAndUpdate(
    taskId,
    { $push: { subtasks: { title, isCompleted: false } } },
    { new: true, runValidators: true }
  );
  if (!task) throw ApiError.notFound("Task not found");
  return task;
};

export const updateSubtask = async (taskId, subtaskId, updates) => {
  const task = await Task.findOne({ _id: taskId, "subtasks._id": subtaskId });
  if (!task) throw ApiError.notFound("Subtask not found");

  const subtask = task.subtasks.id(subtaskId);
  if (updates.title !== undefined) subtask.title = updates.title;
  if (updates.isCompleted !== undefined) subtask.isCompleted = updates.isCompleted;
  await task.save();
  return task;
};

export const deleteSubtask = async (taskId, subtaskId) => {
  const task = await Task.findByIdAndUpdate(
    taskId,
    { $pull: { subtasks: { _id: subtaskId } } },
    { new: true }
  );
  if (!task) throw ApiError.notFound("Task not found");
  return task;
};

// ---------- Attachments ----------

export const addAttachment = async (taskId, userId, fileMeta) => {
  const task = await Task.findByIdAndUpdate(
    taskId,
    { $push: { attachments: { ...fileMeta, uploadedBy: userId } } },
    { new: true }
  );
  if (!task) throw ApiError.notFound("Task not found");
  return task;
};

export const deleteAttachment = async (taskId, attachmentId) => {
  const task = await Task.findOne({ _id: taskId });
  if (!task) throw ApiError.notFound("Task not found");

  const attachment = task.attachments.id(attachmentId);
  if (!attachment) throw ApiError.notFound("Attachment not found");

  await deleteFromCloudinary(attachment.publicId).catch(() => null);
  attachment.deleteOne();
  await task.save();
  return task;
};

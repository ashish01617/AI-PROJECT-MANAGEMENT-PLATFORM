import { Comment } from "../models/Comment.model.js";
import { Task } from "../models/Task.model.js";
import { ApiError } from "../utils/ApiError.js";

export const listComments = async (taskId) =>
  Comment.find({ task: taskId }).sort({ createdAt: 1 }).populate("author", "name email avatar");

export const addComment = async (taskId, authorId, content) => {
  const comment = await Comment.create({ task: taskId, author: authorId, content });
  await Task.findByIdAndUpdate(taskId, { $inc: { commentCount: 1 } });
  return comment.populate("author", "name email avatar");
};

export const updateComment = async (commentId, userId, content) => {
  const comment = await Comment.findById(commentId);
  if (!comment) throw ApiError.notFound("Comment not found");
  if (String(comment.author) !== String(userId)) {
    throw ApiError.forbidden("You can only edit your own comments");
  }
  comment.content = content;
  comment.isEdited = true;
  await comment.save();
  return comment.populate("author", "name email avatar");
};

/** Authors can delete their own comments; org admins/owners can moderate anyone's. */
export const deleteComment = async (commentId, userId, requesterRole) => {
  const comment = await Comment.findById(commentId);
  if (!comment) throw ApiError.notFound("Comment not found");

  const isAuthor = String(comment.author) === String(userId);
  const canModerate = requesterRole === "admin" || requesterRole === "owner";
  if (!isAuthor && !canModerate) {
    throw ApiError.forbidden("You don't have permission to delete this comment");
  }

  await comment.deleteOne();
  await Task.findByIdAndUpdate(comment.task, { $inc: { commentCount: -1 } });
};

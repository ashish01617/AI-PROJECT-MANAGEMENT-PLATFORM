import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { getSocket } from "../lib/socket.js";
import {
  applyServerTask,
  removeTaskLocally,
  applyServerColumn,
  removeColumnLocally,
  applyColumnOrder,
} from "../features/projects/projectSlice.js";
import { receiveRemoteComment, removeRemoteComment } from "../features/comments/commentSlice.js";

/**
 * Joins the project's Socket.IO room while a board is open and mirrors
 * every real-time event straight into the same reducers our own optimistic
 * writes use — so a teammate dragging a card (or commenting) on their
 * screen updates ours without a refresh, using the exact same state-shape
 * guarantees as our own writes.
 */
export function useProjectSocket(projectId) {
  const dispatch = useDispatch();

  useEffect(() => {
    if (!projectId) return;

    const socket = getSocket();
    socket.emit("join:project", projectId);

    const onTaskChanged = (task) => dispatch(applyServerTask(task));
    const onTaskDeleted = ({ taskId }) => dispatch(removeTaskLocally(taskId));
    const onColumnChanged = (column) => dispatch(applyServerColumn(column));
    const onColumnDeleted = ({ columnId }) => dispatch(removeColumnLocally(columnId));
    const onColumnsReordered = ({ columnIds }) => dispatch(applyColumnOrder(columnIds));
    const onCommentChanged = (comment) => dispatch(receiveRemoteComment(comment));
    const onCommentDeleted = ({ commentId }) => dispatch(removeRemoteComment(commentId));

    socket.on("task:created", onTaskChanged);
    socket.on("task:updated", onTaskChanged);
    socket.on("task:moved", onTaskChanged);
    socket.on("task:deleted", onTaskDeleted);
    socket.on("column:created", onColumnChanged);
    socket.on("column:updated", onColumnChanged);
    socket.on("column:deleted", onColumnDeleted);
    socket.on("column:reordered", onColumnsReordered);
    socket.on("comment:created", onCommentChanged);
    socket.on("comment:updated", onCommentChanged);
    socket.on("comment:deleted", onCommentDeleted);

    return () => {
      socket.emit("leave:project", projectId);
      socket.off("task:created", onTaskChanged);
      socket.off("task:updated", onTaskChanged);
      socket.off("task:moved", onTaskChanged);
      socket.off("task:deleted", onTaskDeleted);
      socket.off("column:created", onColumnChanged);
      socket.off("column:updated", onColumnChanged);
      socket.off("column:deleted", onColumnDeleted);
      socket.off("column:reordered", onColumnsReordered);
      socket.off("comment:created", onCommentChanged);
      socket.off("comment:updated", onCommentChanged);
      socket.off("comment:deleted", onCommentDeleted);
    };
  }, [projectId, dispatch]);
}

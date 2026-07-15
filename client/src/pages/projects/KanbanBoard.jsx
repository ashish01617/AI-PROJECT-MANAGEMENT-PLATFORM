import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { DragDropContext } from "@hello-pangea/dnd";
import { ArrowLeft, Loader2, Activity } from "lucide-react";
import toast from "react-hot-toast";
import ThemeToggle from "../../components/ui/ThemeToggle.jsx";
import NotificationBell from "../../components/notifications/NotificationBell.jsx";
import KanbanColumn from "../../components/kanban/KanbanColumn.jsx";
import AddColumnButton from "../../components/kanban/AddColumnButton.jsx";
import TaskDetailModal from "../../components/kanban/TaskDetailModal.jsx";
import { useProjectSocket } from "../../hooks/useProjectSocket.js";
import { fetchMembers, fetchLabels } from "../../features/organizations/organizationSlice.js";
import {
  fetchProjectBoard,
  clearBoard,
  createColumn,
  updateColumn,
  deleteColumn,
  createTask,
  moveTask,
} from "../../features/projects/projectSlice.js";

export default function KanbanBoard() {
  const { projectId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { activeProject, columns, tasks, boardStatus } = useSelector((state) => state.projects);
  const { active: activeOrg } = useSelector((state) => state.organizations);
  const [selectedTask, setSelectedTask] = useState(null);

  useProjectSocket(activeProject?._id === projectId ? projectId : null);

  useEffect(() => {
    dispatch(fetchProjectBoard(projectId));
    return () => dispatch(clearBoard());
  }, [projectId, dispatch]);

  useEffect(() => {
    if (activeOrg?._id) {
      dispatch(fetchMembers(activeOrg._id));
      dispatch(fetchLabels(activeOrg._id));
    }
  }, [activeOrg?._id, dispatch]);

  // Group + sort tasks by column once per render, not on every drag frame
  const tasksByColumn = useMemo(() => {
    const grouped = {};
    for (const col of columns) grouped[col._id] = [];
    for (const task of tasks) {
      if (grouped[task.column]) grouped[task.column].push(task);
    }
    for (const colId of Object.keys(grouped)) {
      grouped[colId].sort((a, b) => a.position - b.position);
    }
    return grouped;
  }, [columns, tasks]);

  const sortedColumns = useMemo(() => [...columns].sort((a, b) => a.order - b.order), [columns]);

  const handleDragEnd = (result) => {
    const { draggableId, source, destination } = result;
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    dispatch(
      moveTask({
        taskId: draggableId,
        toColumnId: destination.droppableId,
        toIndex: destination.index,
      })
    ).catch(() => toast.error("Couldn't move that card — it's been reverted."));
  };

  const handleAddTask = (columnId, title) => {
    dispatch(createTask({ projectId, payload: { title, columnId } }));
  };

  const handleAddColumn = (name) => {
    dispatch(createColumn({ projectId, name }));
  };

  const handleRenameColumn = (columnId, name) => {
    dispatch(updateColumn({ projectId, columnId, payload: { name } }));
  };

  const handleDeleteColumn = (columnId) => {
    dispatch(deleteColumn({ projectId, columnId })).then((result) => {
      if (deleteColumn.rejected.match(result)) toast.error(result.payload);
    });
  };

  if (boardStatus === "loading" || !activeProject) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-slate-50 dark:bg-surface-dark">
      <header className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/projects")}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div
            className="flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold text-white"
            style={{ backgroundColor: activeProject.color }}
          >
            {activeProject.key}
          </div>
          <h1 className="text-lg font-semibold text-slate-900 dark:text-white">{activeProject.name}</h1>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/dashboard"
            className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Dashboard
          </Link>
          <Link
            to="/activity"
            className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Activity className="h-4 w-4" />
            Activity
          </Link>
          <NotificationBell />
          <ThemeToggle />
        </div>
      </header>

      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="flex flex-1 gap-4 overflow-x-auto p-6">
          {sortedColumns.map((column) => (
            <KanbanColumn
              key={column._id}
              column={column}
              tasks={tasksByColumn[column._id] || []}
              onAddTask={handleAddTask}
              onOpenTask={setSelectedTask}
              onDeleteColumn={handleDeleteColumn}
              onRenameColumn={handleRenameColumn}
            />
          ))}
          <AddColumnButton onAdd={handleAddColumn} />
        </div>
      </DragDropContext>

      <TaskDetailModal
        task={selectedTask ? tasks.find((t) => t._id === selectedTask._id) || null : null}
        isOpen={!!selectedTask}
        onClose={() => setSelectedTask(null)}
      />
    </div>
  );
}

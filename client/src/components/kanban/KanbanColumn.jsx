import { useState } from "react";
import { Droppable } from "@hello-pangea/dnd";
import { Plus, MoreVertical, Trash2, X } from "lucide-react";
import TaskCard from "./TaskCard.jsx";

export default function KanbanColumn({ column, tasks, onAddTask, onOpenTask, onDeleteColumn, onRenameColumn }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [name, setName] = useState(column.name);
  const [addingTask, setAddingTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");

  const submitRename = () => {
    const trimmed = name.trim();
    if (trimmed && trimmed !== column.name) onRenameColumn(column._id, trimmed);
    setRenaming(false);
  };

  const submitNewTask = () => {
    const trimmed = newTaskTitle.trim();
    if (trimmed) onAddTask(column._id, trimmed);
    setNewTaskTitle("");
    // Keep the input open so the user can rapid-fire add several cards in a row
  };

  return (
    <div className="flex w-72 flex-shrink-0 flex-col rounded-xl bg-slate-100/70 dark:bg-slate-900/40">
      <div className="flex items-center justify-between px-3 pb-1 pt-3">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: column.color || "#94a3b8" }} />
          {renaming ? (
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={submitRename}
              onKeyDown={(e) => e.key === "Enter" && submitRename()}
              className="rounded border border-primary-400 bg-white px-1.5 py-0.5 text-sm font-semibold text-slate-700 outline-none dark:bg-slate-800 dark:text-slate-200"
            />
          ) : (
            <h3
              onClick={() => setRenaming(true)}
              className="cursor-text text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              {column.name}
            </h3>
          )}
          <span className="rounded-full bg-slate-200 px-1.5 text-xs font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
            {tasks.length}
          </span>
        </div>
        <div className="relative">
          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="rounded p-1 text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800"
          >
            <MoreVertical className="h-4 w-4" />
          </button>
          {menuOpen && (
            <div className="absolute right-0 z-20 mt-1 w-40 rounded-lg border border-slate-200 bg-white p-1 shadow-lg dark:border-slate-800 dark:bg-slate-900">
              <button
                onClick={() => {
                  setMenuOpen(false);
                  onDeleteColumn(column._id);
                }}
                className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete column
              </button>
            </div>
          )}
        </div>
      </div>

      <Droppable droppableId={column._id}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`min-h-[40px] flex-1 overflow-y-auto rounded-lg px-2 pb-2 transition-colors
              ${snapshot.isDraggingOver ? "bg-primary-50 dark:bg-primary-950/20" : ""}`}
          >
            {tasks.map((task, index) => (
              <TaskCard key={task._id} task={task} index={index} onClick={onOpenTask} />
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>

      {addingTask ? (
        <div className="mx-2 mb-2 rounded-lg border border-primary-300 bg-white p-2 dark:border-primary-800 dark:bg-slate-900">
          <textarea
            autoFocus
            rows={2}
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submitNewTask();
              }
              if (e.key === "Escape") setAddingTask(false);
            }}
            placeholder="Task title…"
            className="w-full resize-none rounded-md border-0 p-1 text-sm outline-none dark:bg-slate-900 dark:text-slate-100"
          />
          <div className="mt-1 flex items-center gap-1.5">
            <button
              onClick={submitNewTask}
              className="rounded-md bg-primary-600 px-2.5 py-1.5 text-xs font-medium text-white"
            >
              Add card
            </button>
            <button
              onClick={() => setAddingTask(false)}
              className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setAddingTask(true)}
          className="mx-2 mb-2 flex items-center gap-1.5 rounded-lg px-2 py-2 text-sm font-medium text-slate-500
            hover:bg-slate-200/70 dark:text-slate-400 dark:hover:bg-slate-800"
        >
          <Plus className="h-4 w-4" />
          Add task
        </button>
      )}
    </div>
  );
}

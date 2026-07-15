import { Draggable } from "@hello-pangea/dnd";
import { Calendar } from "lucide-react";
import PriorityBadge from "../ui/PriorityBadge.jsx";
import Avatar from "../ui/Avatar.jsx";

const isOverdue = (dueDate) => dueDate && new Date(dueDate) < new Date(new Date().toDateString());

export default function TaskCard({ task, index, onClick }) {
  const overdue = isOverdue(task.dueDate);

  return (
    <Draggable draggableId={task._id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={() => onClick(task)}
          className={`mb-2.5 cursor-pointer rounded-xl border border-slate-200 bg-white p-3 shadow-sm
            transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900
            ${snapshot.isDragging ? "rotate-1 shadow-lg ring-2 ring-primary-400" : ""}`}
        >
          <p className="mb-2 text-sm font-medium text-slate-800 dark:text-slate-100">{task.title}</p>

          {task.labels?.length > 0 && (
            <div className="mb-2 flex flex-wrap gap-1">
              {task.labels.map((l) => (
                <span
                  key={l._id}
                  className="rounded-full px-1.5 py-0.5 text-[10px] font-medium text-white"
                  style={{ backgroundColor: l.color }}
                >
                  {l.name}
                </span>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <PriorityBadge priority={task.priority} />
              {task.dueDate && (
                <span
                  className={`flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[11px] font-medium
                    ${overdue ? "bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400" : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"}`}
                >
                  <Calendar className="h-3 w-3" />
                  {new Date(task.dueDate).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                </span>
              )}
              {task.subtasks?.length > 0 && (
                <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                  {task.subtasks.filter((s) => s.isCompleted).length}/{task.subtasks.length}
                </span>
              )}
            </div>

            {task.assignees?.length > 0 && (
              <div className="flex -space-x-1.5">
                {task.assignees.slice(0, 3).map((user) => (
                  <Avatar key={user._id} user={user} size="xs" />
                ))}
                {task.assignees.length > 3 && (
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 text-[10px] font-medium text-slate-600 ring-2 ring-white dark:bg-slate-700 dark:text-slate-300 dark:ring-slate-900">
                    +{task.assignees.length - 3}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </Draggable>
  );
}

import { useState } from "react";
import { useDispatch } from "react-redux";
import { Plus, X, CheckSquare, Square } from "lucide-react";
import { addSubtask, updateSubtask, deleteSubtask } from "../../features/projects/projectSlice.js";

export default function SubtasksList({ task }) {
  const dispatch = useDispatch();
  const [newTitle, setNewTitle] = useState("");
  const subtasks = task.subtasks || [];
  const doneCount = subtasks.filter((s) => s.isCompleted).length;

  const submit = () => {
    const trimmed = newTitle.trim();
    if (trimmed) dispatch(addSubtask({ taskId: task._id, title: trimmed }));
    setNewTitle("");
  };

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label className="text-xs font-medium uppercase tracking-wide text-slate-400">
          Subtasks
        </label>
        {subtasks.length > 0 && (
          <span className="text-xs text-slate-400">
            {doneCount}/{subtasks.length}
          </span>
        )}
      </div>

      {subtasks.length > 0 && (
        <div className="mb-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full bg-primary-500 transition-all"
            style={{ width: `${subtasks.length ? (doneCount / subtasks.length) * 100 : 0}%` }}
          />
        </div>
      )}

      <div className="space-y-1">
        {subtasks.map((s) => (
          <div
            key={s._id}
            className="group flex items-center gap-2 rounded-md px-1.5 py-1 hover:bg-slate-50 dark:hover:bg-slate-800/60"
          >
            <button
              onClick={() =>
                dispatch(
                  updateSubtask({
                    taskId: task._id,
                    subtaskId: s._id,
                    payload: { isCompleted: !s.isCompleted },
                  })
                )
              }
              className="text-slate-400 hover:text-primary-600"
            >
              {s.isCompleted ? (
                <CheckSquare className="h-4 w-4 text-primary-600" />
              ) : (
                <Square className="h-4 w-4" />
              )}
            </button>
            <span
              className={`flex-1 text-sm ${s.isCompleted ? "text-slate-400 line-through" : "text-slate-700 dark:text-slate-200"}`}
            >
              {s.title}
            </span>
            <button
              onClick={() => dispatch(deleteSubtask({ taskId: task._id, subtaskId: s._id }))}
              className="opacity-0 text-slate-400 hover:text-red-500 group-hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>

      <div className="mt-1.5 flex items-center gap-1.5">
        <Plus className="h-3.5 w-3.5 text-slate-400" />
        <input
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          placeholder="Add a subtask…"
          className="flex-1 border-none bg-transparent py-1 text-sm text-slate-700 outline-none placeholder:text-slate-400 dark:text-slate-200"
        />
      </div>
    </div>
  );
}

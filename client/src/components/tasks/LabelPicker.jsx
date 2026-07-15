import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Tag, Check, Plus } from "lucide-react";
import { updateTask } from "../../features/projects/projectSlice.js";
import { createLabel } from "../../features/organizations/organizationSlice.js";

const SWATCHES = ["#6366f1", "#f97316", "#10b981", "#0ea5e9", "#a855f7", "#f43f5e", "#64748b"];

export default function LabelPicker({ task }) {
  const dispatch = useDispatch();
  const { labels } = useSelector((state) => state.organizations);
  const [open, setOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const { active } = useSelector((state) => state.organizations);

  const selectedIds = (task.labels || []).map((l) => l._id);

  const toggle = (labelId) => {
    const next = selectedIds.includes(labelId)
      ? selectedIds.filter((id) => id !== labelId)
      : [...selectedIds, labelId];
    dispatch(updateTask({ taskId: task._id, payload: { labels: next } }));
  };

  const submitNewLabel = async () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const result = await dispatch(
      createLabel({ orgId: active._id, name: trimmed, color: SWATCHES[labels.length % SWATCHES.length] })
    );
    if (createLabel.fulfilled.match(result)) {
      toggle(result.payload._id);
    }
    setName("");
    setCreating(false);
  };

  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">Labels</label>
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="flex min-h-[42px] w-full flex-wrap items-center gap-1.5 rounded-lg border border-slate-300
            bg-white px-2 py-1.5 dark:border-slate-700 dark:bg-slate-900"
        >
          {(task.labels || []).length === 0 && (
            <span className="flex items-center gap-1.5 px-1 text-sm text-slate-400">
              <Tag className="h-3.5 w-3.5" /> No labels — click to add
            </span>
          )}
          {(task.labels || []).map((l) => (
            <span
              key={l._id}
              className="rounded-full px-2 py-0.5 text-xs font-medium text-white"
              style={{ backgroundColor: l.color }}
            >
              {l.name}
            </span>
          ))}
        </button>

        {open && (
          <div className="absolute left-0 right-0 z-30 mt-1 max-h-56 overflow-y-auto rounded-lg border border-slate-200 bg-white p-1 shadow-lg dark:border-slate-800 dark:bg-slate-900">
            {labels.map((l) => (
              <button
                key={l._id}
                type="button"
                onClick={() => toggle(l._id)}
                className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: l.color }} />
                  {l.name}
                </span>
                {selectedIds.includes(l._id) && <Check className="h-4 w-4 text-primary-600" />}
              </button>
            ))}

            <div className="mt-1 border-t border-slate-100 pt-1 dark:border-slate-800">
              {creating ? (
                <div className="flex items-center gap-1.5 p-1">
                  <input
                    autoFocus
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && submitNewLabel()}
                    placeholder="Label name"
                    className="flex-1 rounded-md border border-slate-200 px-2 py-1 text-sm outline-none dark:border-slate-700 dark:bg-slate-800"
                  />
                  <button
                    onClick={submitNewLabel}
                    className="rounded-md bg-primary-600 px-2 py-1 text-xs font-medium text-white"
                  >
                    Add
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setCreating(true)}
                  className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-950/30"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Create new label
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

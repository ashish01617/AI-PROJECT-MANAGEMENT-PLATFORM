import { useState } from "react";
import { Plus, X } from "lucide-react";

export default function AddColumnButton({ onAdd }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");

  const submit = () => {
    const trimmed = name.trim();
    if (trimmed) onAdd(trimmed);
    setName("");
    setOpen(false);
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="flex h-11 w-72 flex-shrink-0 items-center gap-2 rounded-xl border-2 border-dashed
          border-slate-300 px-3 text-sm font-medium text-slate-500 hover:border-primary-400 hover:text-primary-600
          dark:border-slate-700 dark:text-slate-400"
      >
        <Plus className="h-4 w-4" />
        Add column
      </button>
    );
  }

  return (
    <div className="flex w-72 flex-shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900">
      <input
        autoFocus
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && submit()}
        placeholder="Column name"
        className="flex-1 rounded-md border border-slate-200 px-2 py-1.5 text-sm outline-none focus:border-primary-400 dark:border-slate-700 dark:bg-slate-800"
      />
      <button onClick={submit} className="rounded-md bg-primary-600 px-2.5 py-1.5 text-xs font-medium text-white">
        Add
      </button>
      <button onClick={() => setOpen(false)} className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

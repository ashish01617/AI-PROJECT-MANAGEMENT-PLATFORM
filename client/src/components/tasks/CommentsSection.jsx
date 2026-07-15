import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Send, Trash2, Pencil, X, Check } from "lucide-react";
import Avatar from "../ui/Avatar.jsx";
import {
  fetchComments,
  addComment,
  updateComment,
  deleteComment,
  clearComments,
} from "../../features/comments/commentSlice.js";

const timeAgo = (dateStr) => {
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
};

export default function CommentsSection({ taskId }) {
  const dispatch = useDispatch();
  const { list, status } = useSelector((state) => state.comments);
  const { user } = useSelector((state) => state.auth);
  const { active } = useSelector((state) => state.organizations);
  const [draft, setDraft] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState("");

  useEffect(() => {
    dispatch(fetchComments(taskId));
    return () => dispatch(clearComments());
  }, [taskId, dispatch]);

  const submit = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    dispatch(addComment({ taskId, content: trimmed }));
    setDraft("");
  };

  const submitEdit = (commentId) => {
    const trimmed = editDraft.trim();
    if (trimmed) dispatch(updateComment({ taskId, commentId, content: trimmed }));
    setEditingId(null);
  };

  const canModerate = active?.role === "admin" || active?.role === "owner";

  return (
    <div>
      <label className="mb-2 block text-xs font-medium uppercase tracking-wide text-slate-400">
        Comments {list.length > 0 && `(${list.length})`}
      </label>

      <div className="mb-3 space-y-3">
        {status === "loading" && <p className="text-sm text-slate-400">Loading comments…</p>}
        {list.map((c) => {
          const isAuthor = c.author._id === user?._id;
          return (
            <div key={c._id} className="flex gap-2.5">
              <Avatar user={c.author} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2">
                  <span className="text-sm font-medium text-slate-800 dark:text-slate-100">
                    {c.author.name}
                  </span>
                  <span className="text-xs text-slate-400">
                    {timeAgo(c.createdAt)}
                    {c.isEdited && " · edited"}
                  </span>
                </div>

                {editingId === c._id ? (
                  <div className="mt-1 flex items-center gap-1.5">
                    <input
                      autoFocus
                      value={editDraft}
                      onChange={(e) => setEditDraft(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && submitEdit(c._id)}
                      className="flex-1 rounded-md border border-primary-300 bg-white px-2 py-1 text-sm outline-none dark:border-primary-800 dark:bg-slate-800"
                    />
                    <button onClick={() => submitEdit(c._id)} className="text-primary-600">
                      <Check className="h-4 w-4" />
                    </button>
                    <button onClick={() => setEditingId(null)} className="text-slate-400">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <p className="mt-0.5 whitespace-pre-wrap break-words text-sm text-slate-600 dark:text-slate-300">
                    {c.content}
                  </p>
                )}

                {(isAuthor || canModerate) && editingId !== c._id && (
                  <div className="mt-1 flex gap-2.5">
                    {isAuthor && (
                      <button
                        onClick={() => {
                          setEditingId(c._id);
                          setEditDraft(c.content);
                        }}
                        className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                      >
                        <Pencil className="h-3 w-3" /> Edit
                      </button>
                    )}
                    <button
                      onClick={() => dispatch(deleteComment({ taskId, commentId: c._id }))}
                      className="flex items-center gap-1 text-xs text-slate-400 hover:text-red-500"
                    >
                      <Trash2 className="h-3 w-3" /> Delete
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-2">
        <Avatar user={user} size="sm" />
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          placeholder="Write a comment…"
          className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none
            focus:border-primary-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        />
        <button
          onClick={submit}
          disabled={!draft.trim()}
          className="rounded-lg bg-primary-600 p-2 text-white disabled:opacity-40"
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

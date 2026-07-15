import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  MessageSquare,
  PlusCircle,
  Pencil,
  Trash2,
  ArrowRightLeft,
} from "lucide-react";
import ThemeToggle from "../../components/ui/ThemeToggle.jsx";
import Avatar from "../../components/ui/Avatar.jsx";
import { organizationAPI } from "../../features/organizations/organizationAPI.js";

const ACTION_META = {
  "task.created": { icon: PlusCircle, verb: "created task" },
  "task.updated": { icon: Pencil, verb: "updated task" },
  "task.moved": { icon: ArrowRightLeft, verb: "moved task" },
  "task.deleted": { icon: Trash2, verb: "deleted a task" },
  "comment.added": { icon: MessageSquare, verb: "commented on" },
};

const timeAgo = (dateStr) => {
  const mins = Math.floor((Date.now() - new Date(dateStr).getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
};

export default function ActivityPage() {
  const { active } = useSelector((state) => state.organizations);
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!active?._id) return;
    setLoading(true);
    organizationAPI
      .getActivity(active._id, page)
      .then(({ data }) => {
        setItems((prev) => (page === 1 ? data.data.items : [...prev, ...data.data.items]));
        setPages(data.data.pages);
      })
      .catch(() => toast.error("Couldn't load activity"))
      .finally(() => setLoading(false));
  }, [active?._id, page]);

  useEffect(() => {
    setPage(1);
  }, [active?._id]);

  if (!active) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-surface-dark">
      <header className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
        <h1 className="text-lg font-semibold text-slate-900 dark:text-white">Activity</h1>
        <ThemeToggle />
      </header>

      <main className="mx-auto max-w-2xl p-6">
        {items.length === 0 && !loading && (
          <p className="text-sm text-slate-400">No activity yet — start creating tasks!</p>
        )}

        <div className="space-y-4">
          {items.map((item) => {
            const meta = ACTION_META[item.action] || { icon: Pencil, verb: item.action };
            const Icon = meta.icon;
            return (
              <div key={item._id} className="flex gap-3">
                <Avatar user={item.actor} size="sm" />
                <div className="flex-1">
                  <p className="text-sm text-slate-700 dark:text-slate-200">
                    <span className="font-medium">{item.actor?.name}</span> {meta.verb}{" "}
                    {item.task && (
                      <Link
                        to={item.project ? `/projects/${item.project._id}/board` : "#"}
                        className="font-medium text-primary-600 hover:underline"
                      >
                        {item.task.title || item.meta?.title}
                      </Link>
                    )}
                    {item.project && !item.task && (
                      <span className="font-medium">{item.project.name}</span>
                    )}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-400">
                    <Icon className="h-3 w-3" />
                    {timeAgo(item.createdAt)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {page < pages && (
          <button
            onClick={() => setPage((p) => p + 1)}
            disabled={loading}
            className="mt-4 w-full rounded-lg border border-slate-200 py-2 text-sm font-medium text-slate-500
              hover:bg-slate-100 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            {loading ? "Loading…" : "Load more"}
          </button>
        )}
      </main>
    </div>
  );
}

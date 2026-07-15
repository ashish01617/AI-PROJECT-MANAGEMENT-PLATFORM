import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Plus, FolderKanban } from "lucide-react";
import toast from "react-hot-toast";
import Button from "../../components/ui/Button.jsx";
import Card from "../../components/ui/Card.jsx";
import CreateProjectModal from "../../components/projects/CreateProjectModal.jsx";
import { fetchProjects, clearProjectError } from "../../features/projects/projectSlice.js";

export default function ProjectsList() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { active } = useSelector((state) => state.organizations);
  const { list, status, error } = useSelector((state) => state.projects);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    if (active?._id) dispatch(fetchProjects(active._id));
  }, [active?._id, dispatch]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearProjectError());
    }
  }, [error, dispatch]);

  return (
    <div className="mx-auto max-w-5xl p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 dark:text-white">Projects</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            All projects in {active?.name}
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" />
          New project
        </Button>
      </div>

      {status === "loading" && <p className="text-sm text-slate-400">Loading projects…</p>}

      {status === "succeeded" && list.length === 0 && (
        <Card className="flex flex-col items-center gap-3 py-16 text-center">
          <FolderKanban className="h-10 w-10 text-slate-300 dark:text-slate-600" />
          <p className="text-sm text-slate-500 dark:text-slate-400">
            No projects yet. Create your first one to start building a Kanban board.
          </p>
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="h-4 w-4" />
            New project
          </Button>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((project) => (
          <button
            key={project._id}
            onClick={() => navigate(`/projects/${project._id}/board`)}
            className="text-left"
          >
            <Card className="h-full transition-shadow hover:shadow-md">
              <div className="mb-3 flex items-center gap-3">
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-lg text-sm font-bold text-white"
                  style={{ backgroundColor: project.color }}
                >
                  {project.key}
                </div>
                <div className="min-w-0">
                  <p className="truncate font-medium text-slate-900 dark:text-white">{project.name}</p>
                  <p className="text-xs text-slate-400">{project.key}</p>
                </div>
              </div>
              {project.description && (
                <p className="line-clamp-2 text-sm text-slate-500 dark:text-slate-400">
                  {project.description}
                </p>
              )}
            </Card>
          </button>
        ))}
      </div>

      <CreateProjectModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}

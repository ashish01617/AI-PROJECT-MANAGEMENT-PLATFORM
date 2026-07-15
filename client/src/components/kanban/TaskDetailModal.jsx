import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Trash2, X, Check } from "lucide-react";
import toast from "react-hot-toast";
import Modal from "../ui/Modal.jsx";
import Select from "../ui/Select.jsx";
import Avatar from "../ui/Avatar.jsx";
import Button from "../ui/Button.jsx";
import SubtasksList from "../tasks/SubtasksList.jsx";
import LabelPicker from "../tasks/LabelPicker.jsx";
import AttachmentsList from "../tasks/AttachmentsList.jsx";
import CommentsSection from "../tasks/CommentsSection.jsx";
import { updateTask, deleteTask } from "../../features/projects/projectSlice.js";

/** Debounce helper so we don't fire a network request on every keystroke. */
function useDebouncedCallback(callback, delay) {
  const [timer, setTimer] = useState(null);
  return (...args) => {
    if (timer) clearTimeout(timer);
    setTimer(setTimeout(() => callback(...args), delay));
  };
}

export default function TaskDetailModal({ task, isOpen, onClose }) {
  const dispatch = useDispatch();
  const { members } = useSelector((state) => state.organizations);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [dueDate, setDueDate] = useState("");
  const [assigneeIds, setAssigneeIds] = useState([]);
  const [assigneePickerOpen, setAssigneePickerOpen] = useState(false);

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description || "");
      setPriority(task.priority || "medium");
      setDueDate(task.dueDate ? task.dueDate.slice(0, 10) : "");
      setAssigneeIds(task.assignees?.map((a) => a._id) || []);
    }
  }, [task]);

  const save = (patch) => {
    if (!task) return;
    dispatch(updateTask({ taskId: task._id, payload: patch })).then((result) => {
      if (updateTask.rejected.match(result)) toast.error(result.payload);
    });
  };

  const debouncedSaveText = useDebouncedCallback((field, value) => save({ [field]: value }), 600);

  const toggleAssignee = (userId) => {
    const next = assigneeIds.includes(userId)
      ? assigneeIds.filter((id) => id !== userId)
      : [...assigneeIds, userId];
    setAssigneeIds(next);
    save({ assignees: next });
  };

  const handleDelete = async () => {
    const result = await dispatch(deleteTask(task._id));
    if (deleteTask.fulfilled.match(result)) {
      toast.success("Task deleted");
      onClose();
    }
  };

  if (!task) return null;
  const selectedAssignees = members.filter((m) => assigneeIds.includes(m.user._id));

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Task details" size="lg">
      <div className="space-y-5">
        <textarea
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            debouncedSaveText("title", e.target.value);
          }}
          rows={2}
          className="w-full resize-none rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium
            text-slate-900 outline-none focus:border-primary-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
        />

        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate-400">
            Description
          </label>
          <textarea
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              debouncedSaveText("description", e.target.value);
            }}
            rows={3}
            placeholder="Add a more detailed description…"
            className="w-full resize-none rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm
              text-slate-700 outline-none focus:border-primary-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Select
            label="Priority"
            value={priority}
            onChange={(e) => {
              setPriority(e.target.value);
              save({ priority: e.target.value });
            }}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </Select>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Due date
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => {
                setDueDate(e.target.value);
                save({ dueDate: e.target.value ? new Date(e.target.value).toISOString() : null });
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900
                outline-none focus:border-primary-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Assignees
            </label>
            <div className="relative">
              <button
                type="button"
                onClick={() => setAssigneePickerOpen((o) => !o)}
                className="flex min-h-[42px] w-full flex-wrap items-center gap-1.5 rounded-lg border border-slate-300
                  bg-white px-2 py-1.5 dark:border-slate-700 dark:bg-slate-900"
              >
                {selectedAssignees.length === 0 && (
                  <span className="px-1 text-sm text-slate-400">Unassigned</span>
                )}
                {selectedAssignees.map((m) => (
                  <span
                    key={m.user._id}
                    className="flex items-center gap-1 rounded-full bg-slate-100 py-0.5 pl-0.5 pr-2 text-xs dark:bg-slate-800"
                  >
                    <Avatar user={m.user} size="xs" />
                    {m.user.name}
                  </span>
                ))}
              </button>
              {assigneePickerOpen && (
                <div className="absolute left-0 right-0 z-30 mt-1 max-h-48 overflow-y-auto rounded-lg border border-slate-200 bg-white p-1 shadow-lg dark:border-slate-800 dark:bg-slate-900">
                  {members.map((m) => {
                    const selected = assigneeIds.includes(m.user._id);
                    return (
                      <button
                        key={m.user._id}
                        type="button"
                        onClick={() => toggleAssignee(m.user._id)}
                        className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <span className="flex items-center gap-2">
                          <Avatar user={m.user} size="xs" />
                          {m.user.name}
                        </span>
                        {selected && <Check className="h-4 w-4 text-primary-600" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <LabelPicker task={task} />
        </div>

        <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
          <SubtasksList task={task} />
        </div>

        <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
          <AttachmentsList task={task} />
        </div>

        <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
          <CommentsSection taskId={task._id} />
        </div>

        <div className="flex justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
          <Button variant="ghost" className="text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30" onClick={handleDelete}>
            <Trash2 className="h-4 w-4" />
            Delete task
          </Button>
          <Button variant="outline" onClick={onClose}>
            <X className="h-4 w-4" />
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
}

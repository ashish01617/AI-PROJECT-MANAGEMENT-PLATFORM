import { useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { Paperclip, X, FileText, Image as ImageIcon, Upload } from "lucide-react";
import toast from "react-hot-toast";
import { uploadAttachment, deleteAttachment } from "../../features/projects/projectSlice.js";

const formatSize = (bytes) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export default function AttachmentsList({ task }) {
  const dispatch = useDispatch();
  const fileInputRef = useRef(null);
  const [progress, setProgress] = useState(null);

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProgress(0);
    const result = await dispatch(
      uploadAttachment({ taskId: task._id, file, onUploadProgress: setProgress })
    );
    setProgress(null);
    e.target.value = "";
    if (uploadAttachment.rejected.match(result)) toast.error(result.payload);
  };

  const handleDelete = (attachmentId) => {
    dispatch(deleteAttachment({ taskId: task._id, attachmentId }));
  };

  const attachments = task.attachments || [];

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label className="text-xs font-medium uppercase tracking-wide text-slate-400">
          Attachments
        </label>
        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-1 text-xs font-medium text-primary-600 hover:underline"
        >
          <Upload className="h-3.5 w-3.5" />
          Upload
        </button>
        <input ref={fileInputRef} type="file" onChange={handleFileSelect} className="hidden" />
      </div>

      {progress !== null && (
        <div className="mb-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div className="h-full bg-primary-500 transition-all" style={{ width: `${progress}%` }} />
        </div>
      )}

      {attachments.length === 0 && progress === null && (
        <p className="flex items-center gap-1.5 text-sm text-slate-400">
          <Paperclip className="h-3.5 w-3.5" /> No files attached
        </p>
      )}

      <div className="space-y-1.5">
        {attachments.map((a) => (
          <div
            key={a._id}
            className="group flex items-center justify-between rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-800"
          >
            <a
              href={a.url}
              target="_blank"
              rel="noreferrer"
              className="flex min-w-0 items-center gap-2 text-sm text-slate-700 hover:text-primary-600 dark:text-slate-200"
            >
              {a.fileType?.startsWith("image/") ? (
                <ImageIcon className="h-4 w-4 flex-shrink-0 text-slate-400" />
              ) : (
                <FileText className="h-4 w-4 flex-shrink-0 text-slate-400" />
              )}
              <span className="truncate">{a.filename}</span>
              <span className="flex-shrink-0 text-xs text-slate-400">{formatSize(a.size)}</span>
            </a>
            <button
              onClick={() => handleDelete(a._id)}
              className="opacity-0 text-slate-400 hover:text-red-500 group-hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

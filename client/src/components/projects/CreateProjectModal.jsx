import { useState } from "react";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import Modal from "../ui/Modal.jsx";
import Input from "../ui/Input.jsx";
import Button from "../ui/Button.jsx";
import { createProject } from "../../features/projects/projectSlice.js";

const COLORS = ["#6366f1", "#f97316", "#10b981", "#0ea5e9", "#a855f7", "#f43f5e", "#64748b"];

/** Suggests a 2-4 letter project key from the name, e.g. "Mobile App" -> "MOAP" */
const suggestKey = (name) =>
  name
    .trim()
    .split(/\s+/)
    .map((word) => word[0])
    .join("")
    .toUpperCase()
    .slice(0, 4) || "";

export default function CreateProjectModal({ isOpen, onClose }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { active } = useSelector((state) => state.organizations);
  const [color, setColor] = useState(COLORS[0]);
  const [keyTouched, setKeyTouched] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  const nameValue = watch("name", "");

  const handleNameChange = (e) => {
    const value = e.target.value;
    if (!keyTouched) setValue("key", suggestKey(value));
  };

  const onSubmit = async (formData) => {
    const result = await dispatch(
      createProject({ ...formData, organization: active._id, color })
    );
    if (createProject.fulfilled.match(result)) {
      toast.success("Project created");
      reset();
      setKeyTouched(false);
      onClose();
      navigate(`/projects/${result.payload._id}/board`);
    } else {
      toast.error(result.payload);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create a new project">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          id="name"
          label="Project name"
          placeholder="Mobile App Redesign"
          error={errors.name?.message}
          {...register("name", {
            required: "Name is required",
            minLength: { value: 2, message: "Too short" },
            onChange: handleNameChange,
          })}
        />
        <Input
          id="key"
          label="Project key"
          placeholder="MOAP"
          maxLength={6}
          error={errors.key?.message}
          {...register("key", {
            required: "Key is required",
            minLength: { value: 2, message: "2-6 characters" },
            maxLength: { value: 6, message: "2-6 characters" },
            pattern: { value: /^[A-Za-z0-9]+$/, message: "Letters and numbers only" },
            onChange: () => setKeyTouched(true),
          })}
        />
        <Input id="description" label="Description (optional)" placeholder="What's this project about?" {...register("description")} />

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">Color</label>
          <div className="flex gap-2">
            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                style={{ backgroundColor: c }}
                className={`h-7 w-7 rounded-full transition-transform ${color === c ? "scale-110 ring-2 ring-offset-2 ring-slate-400 dark:ring-offset-slate-900" : ""}`}
              />
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            Create project
          </Button>
        </div>
      </form>
    </Modal>
  );
}

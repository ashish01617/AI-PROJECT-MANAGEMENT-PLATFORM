import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import Card from "../../components/ui/Card.jsx";
import Input from "../../components/ui/Input.jsx";
import Button from "../../components/ui/Button.jsx";
import Modal from "../../components/ui/Modal.jsx";
import {
  updateOrganization,
  deleteOrganization,
  clearOrgError,
} from "../../features/organizations/organizationSlice.js";

export default function OrganizationSettings() {
  const dispatch = useDispatch();
  const { active, error } = useSelector((state) => state.organizations);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const isOwner = active?.role === "owner";

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({
    defaultValues: { name: active?.name || "", description: active?.description || "" },
  });

  useEffect(() => {
    reset({ name: active?.name || "", description: active?.description || "" });
  }, [active, reset]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearOrgError());
    }
  }, [error, dispatch]);

  const onSubmit = async (formData) => {
    const result = await dispatch(updateOrganization({ orgId: active._id, payload: formData }));
    if (updateOrganization.fulfilled.match(result)) {
      toast.success("Organization updated");
    }
  };

  const handleDelete = async () => {
    const result = await dispatch(deleteOrganization(active._id));
    if (deleteOrganization.fulfilled.match(result)) {
      toast.success("Organization deleted");
      setConfirmOpen(false);
    }
  };

  if (!active) return null;

  return (
    <div className="mx-auto max-w-2xl p-6">
      <h1 className="mb-6 text-xl font-semibold text-slate-900 dark:text-white">
        Organization settings
      </h1>

      <Card className="mb-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            id="name"
            label="Organization name"
            disabled={!isOwner}
            error={errors.name?.message}
            {...register("name", { required: "Name is required", minLength: 2 })}
          />
          <Input
            id="description"
            label="Description"
            disabled={!isOwner}
            error={errors.description?.message}
            {...register("description")}
          />
          {isOwner && (
            <Button type="submit" isLoading={isSubmitting} disabled={!isDirty}>
              Save changes
            </Button>
          )}
          {!isOwner && (
            <p className="text-xs text-slate-400">Only the owner can edit organization details.</p>
          )}
        </form>
      </Card>

      {isOwner && (
        <Card className="border-red-200 dark:border-red-900/50">
          <h2 className="mb-1 text-sm font-semibold text-red-600 dark:text-red-400">Danger zone</h2>
          <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">
            Deleting an organization permanently removes all its members, projects, and data. This
            cannot be undone.
          </p>
          <Button variant="danger" onClick={() => setConfirmOpen(true)}>
            Delete organization
          </Button>
        </Card>
      )}

      <Modal isOpen={confirmOpen} onClose={() => setConfirmOpen(false)} title="Delete organization">
        <p className="mb-3 text-sm text-slate-600 dark:text-slate-300">
          Type <span className="font-semibold">{active.name}</span> to confirm deletion.
        </p>
        <Input
          value={confirmText}
          onChange={(e) => setConfirmText(e.target.value)}
          placeholder={active.name}
          className="mb-4"
        />
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setConfirmOpen(false)}>
            Cancel
          </Button>
          <Button variant="danger" disabled={confirmText !== active.name} onClick={handleDelete}>
            Delete permanently
          </Button>
        </div>
      </Modal>
    </div>
  );
}

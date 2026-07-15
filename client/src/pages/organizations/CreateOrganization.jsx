import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import toast from "react-hot-toast";
import Input from "../../components/ui/Input.jsx";
import Button from "../../components/ui/Button.jsx";
import Card from "../../components/ui/Card.jsx";
import ThemeToggle from "../../components/ui/ThemeToggle.jsx";
import { createOrganization, clearOrgError } from "../../features/organizations/organizationSlice.js";

export default function CreateOrganization() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { list, error } = useSelector((state) => state.organizations);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearOrgError());
    }
  }, [error, dispatch]);

  const onSubmit = async (formData) => {
    const result = await dispatch(createOrganization(formData));
    if (createOrganization.fulfilled.match(result)) {
      toast.success("Organization created!");
      navigate("/dashboard");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 dark:bg-surface-dark">
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">
            {list.length === 0 ? "Create your first organization" : "Create a new organization"}
          </h1>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
            Organizations keep your projects, teams, and tasks separate per workspace.
          </p>
        </div>
        <Card>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              id="name"
              label="Organization name"
              placeholder="Acme Inc."
              error={errors.name?.message}
              {...register("name", { required: "Name is required", minLength: { value: 2, message: "Too short" } })}
            />
            <Input
              id="description"
              label="Description (optional)"
              placeholder="What does your team work on?"
              error={errors.description?.message}
              {...register("description")}
            />
            <Button type="submit" className="w-full" isLoading={isSubmitting}>
              Create organization
            </Button>
            {list.length > 0 && (
              <Button
                type="button"
                variant="ghost"
                className="w-full"
                onClick={() => navigate("/dashboard")}
              >
                Cancel
              </Button>
            )}
          </form>
        </Card>
      </div>
    </div>
  );
}

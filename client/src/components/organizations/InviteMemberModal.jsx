import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { useEffect } from "react";
import toast from "react-hot-toast";
import Modal from "../ui/Modal.jsx";
import Input from "../ui/Input.jsx";
import Select from "../ui/Select.jsx";
import Button from "../ui/Button.jsx";
import { createInvite, clearOrgError } from "../../features/organizations/organizationSlice.js";

export default function InviteMemberModal({ isOpen, onClose, orgId, canInviteAdmin }) {
  const dispatch = useDispatch();
  const { error } = useSelector((state) => state.organizations);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { role: "member" } });

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearOrgError());
    }
  }, [error, dispatch]);

  const onSubmit = async (formData) => {
    const result = await dispatch(createInvite({ orgId, ...formData }));
    if (createInvite.fulfilled.match(result)) {
      toast.success(`Invite sent to ${formData.email}`);
      reset();
      onClose();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Invite a team member">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          id="email"
          type="email"
          label="Email address"
          placeholder="teammate@company.com"
          error={errors.email?.message}
          {...register("email", { required: "Email is required" })}
        />
        <Select id="role" label="Role" {...register("role")}>
          <option value="member">Member</option>
          {canInviteAdmin && <option value="admin">Admin</option>}
        </Select>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            Send invite
          </Button>
        </div>
      </form>
    </Modal>
  );
}

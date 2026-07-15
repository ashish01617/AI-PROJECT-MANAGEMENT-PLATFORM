import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useEffect } from "react";
import toast from "react-hot-toast";
import AuthLayout from "../../components/layout/AuthLayout.jsx";
import Input from "../../components/ui/Input.jsx";
import Button from "../../components/ui/Button.jsx";
import Card from "../../components/ui/Card.jsx";
import { forgotPassword, clearAuthError, clearAuthMessage } from "../../features/auth/authSlice.js";

export default function ForgotPassword() {
  const dispatch = useDispatch();
  const { status, error, message } = useSelector((state) => state.auth);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearAuthError());
    }
    if (message) {
      toast.success(message);
      dispatch(clearAuthMessage());
    }
  }, [error, message, dispatch]);

  const onSubmit = (formData) => {
    dispatch(forgotPassword(formData.email));
  };

  return (
    <AuthLayout title="Forgot password" subtitle="We'll email you a reset link">
      <Card>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            id="email"
            type="email"
            label="Email"
            placeholder="you@company.com"
            error={errors.email?.message}
            {...register("email", { required: "Email is required" })}
          />
          <Button type="submit" className="w-full" isLoading={status === "loading"}>
            Send reset link
          </Button>
        </form>
      </Card>
      <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
        <Link to="/login" className="font-medium text-primary-600 hover:underline">
          Back to login
        </Link>
      </p>
    </AuthLayout>
  );
}

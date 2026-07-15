import { useForm } from "react-hook-form";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useEffect } from "react";
import toast from "react-hot-toast";
import AuthLayout from "../../components/layout/AuthLayout.jsx";
import Input from "../../components/ui/Input.jsx";
import Button from "../../components/ui/Button.jsx";
import Card from "../../components/ui/Card.jsx";
import { resetPassword, clearAuthError } from "../../features/auth/authSlice.js";

export default function ResetPassword() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const { status, error } = useSelector((state) => state.auth);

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
  }, [error, dispatch]);

  const onSubmit = async (formData) => {
    if (!token) {
      toast.error("Missing or invalid reset token");
      return;
    }
    const result = await dispatch(resetPassword({ token, password: formData.password }));
    if (resetPassword.fulfilled.match(result)) {
      toast.success("Password reset. Please log in.");
      navigate("/login");
    }
  };

  return (
    <AuthLayout title="Reset password" subtitle="Choose a new password">
      <Card>
        {!token ? (
          <p className="text-sm text-red-500">Invalid or missing reset token. Request a new link.</p>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              id="password"
              type="password"
              label="New password"
              placeholder="••••••••"
              error={errors.password?.message}
              {...register("password", {
                required: "Password is required",
                pattern: {
                  value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/,
                  message: "Min 8 chars, with uppercase, lowercase, and a number",
                },
              })}
            />
            <Button type="submit" className="w-full" isLoading={status === "loading"}>
              Reset password
            </Button>
          </form>
        )}
      </Card>
      <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
        <Link to="/login" className="font-medium text-primary-600 hover:underline">
          Back to login
        </Link>
      </p>
    </AuthLayout>
  );
}

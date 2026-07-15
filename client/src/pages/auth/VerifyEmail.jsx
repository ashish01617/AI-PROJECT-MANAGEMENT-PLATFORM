import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import AuthLayout from "../../components/layout/AuthLayout.jsx";
import { verifyEmail } from "../../features/auth/authSlice.js";

export default function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const dispatch = useDispatch();
  const [state, setState] = useState("loading"); // loading | success | error

  useEffect(() => {
    if (!token) {
      setState("error");
      return;
    }
    dispatch(verifyEmail(token)).then((result) => {
      setState(verifyEmail.fulfilled.match(result) ? "success" : "error");
    });
  }, [token, dispatch]);

  return (
    <AuthLayout title="Email verification">
      <div className="flex flex-col items-center gap-4 text-center">
        {state === "loading" && <Loader2 className="h-10 w-10 animate-spin text-primary-600" />}
        {state === "success" && (
          <>
            <CheckCircle2 className="h-10 w-10 text-green-500" />
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Your email has been verified successfully.
            </p>
          </>
        )}
        {state === "error" && (
          <>
            <XCircle className="h-10 w-10 text-red-500" />
            <p className="text-sm text-slate-600 dark:text-slate-300">
              This verification link is invalid or has expired.
            </p>
          </>
        )}
        <Link to="/login" className="text-sm font-medium text-primary-600 hover:underline">
          Go to login
        </Link>
      </div>
    </AuthLayout>
  );
}

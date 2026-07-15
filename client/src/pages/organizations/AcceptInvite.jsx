import { useEffect, useState } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import AuthLayout from "../../components/layout/AuthLayout.jsx";
import { acceptInvite } from "../../features/organizations/organizationSlice.js";
import { fetchOrganizations } from "../../features/organizations/organizationSlice.js";

export default function AcceptInvite() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, bootstrapped } = useSelector((state) => state.auth);
  const [state, setState] = useState("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!bootstrapped) return;

    if (!user) {
      // Preserve the invite token through login, then return here
      navigate(`/login?redirect=${encodeURIComponent(`/invites/accept?token=${token}`)}`);
      return;
    }

    if (!token) {
      setState("error");
      setMessage("Missing invite token.");
      return;
    }

    dispatch(acceptInvite(token)).then((result) => {
      if (acceptInvite.fulfilled.match(result)) {
        setState("success");
        dispatch(fetchOrganizations());
      } else {
        setState("error");
        setMessage(result.payload || "This invite is invalid or has expired.");
      }
    });
  }, [bootstrapped, user, token, dispatch, navigate]);

  return (
    <AuthLayout title="Organization invite">
      <div className="flex flex-col items-center gap-4 text-center">
        {state === "loading" && <Loader2 className="h-10 w-10 animate-spin text-primary-600" />}
        {state === "success" && (
          <>
            <CheckCircle2 className="h-10 w-10 text-green-500" />
            <p className="text-sm text-slate-600 dark:text-slate-300">
              You've joined the organization successfully.
            </p>
            <Link to="/dashboard" className="text-sm font-medium text-primary-600 hover:underline">
              Go to dashboard
            </Link>
          </>
        )}
        {state === "error" && (
          <>
            <XCircle className="h-10 w-10 text-red-500" />
            <p className="text-sm text-slate-600 dark:text-slate-300">{message}</p>
            <Link to="/dashboard" className="text-sm font-medium text-primary-600 hover:underline">
              Go to dashboard
            </Link>
          </>
        )}
      </div>
    </AuthLayout>
  );
}

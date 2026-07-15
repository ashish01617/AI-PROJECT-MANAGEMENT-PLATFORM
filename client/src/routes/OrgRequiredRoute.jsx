import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";
import { Loader2 } from "lucide-react";

export default function OrgRequiredRoute() {
  const { list, status } = useSelector((state) => state.organizations);

  if (status === "loading" || status === "idle") {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
      </div>
    );
  }

  if (list.length === 0) {
    return <Navigate to="/organizations/new" replace />;
  }

  return <Outlet />;
}

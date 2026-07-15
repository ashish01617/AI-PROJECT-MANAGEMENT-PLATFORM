import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";

export default function PublicOnlyRoute() {
  const { user, bootstrapped } = useSelector((state) => state.auth);

  if (bootstrapped && user) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

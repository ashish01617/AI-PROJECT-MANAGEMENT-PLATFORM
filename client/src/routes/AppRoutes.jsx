import { Routes, Route, Navigate } from "react-router-dom";
import Login from "../pages/auth/Login.jsx";
import Signup from "../pages/auth/Signup.jsx";
import ForgotPassword from "../pages/auth/ForgotPassword.jsx";
import ResetPassword from "../pages/auth/ResetPassword.jsx";
import VerifyEmail from "../pages/auth/VerifyEmail.jsx";
import Dashboard from "../pages/Dashboard.jsx";
import CreateOrganization from "../pages/organizations/CreateOrganization.jsx";
import TeamMembers from "../pages/organizations/TeamMembers.jsx";
import OrganizationSettings from "../pages/organizations/OrganizationSettings.jsx";
import AcceptInvite from "../pages/organizations/AcceptInvite.jsx";
import ProjectsList from "../pages/projects/ProjectsList.jsx";
import KanbanBoard from "../pages/projects/KanbanBoard.jsx";
import CalendarPage from "../pages/calendar/CalendarPage.jsx";
import ActivityPage from "../pages/activity/ActivityPage.jsx";
import ProtectedRoute from "./ProtectedRoute.jsx";
import PublicOnlyRoute from "./PublicOnlyRoute.jsx";
import OrgRequiredRoute from "./OrgRequiredRoute.jsx";

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
      </Route>

      {/* Not gated by PublicOnlyRoute since a logged-in user may still need to reset/verify */}
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/verify-email" element={<VerifyEmail />} />

      <Route element={<ProtectedRoute />}>
        {/* Org onboarding sits outside OrgRequiredRoute — it's how you get your first org */}
        <Route path="/organizations/new" element={<CreateOrganization />} />
        <Route path="/invites/accept" element={<AcceptInvite />} />

        <Route element={<OrgRequiredRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/settings/team" element={<TeamMembers />} />
          <Route path="/settings/organization" element={<OrganizationSettings />} />
          <Route path="/projects" element={<ProjectsList />} />
          <Route path="/projects/:projectId/board" element={<KanbanBoard />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/activity" element={<ActivityPage />} />
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

import { Navigate, Route, Routes } from "react-router-dom";
import Loader from "../components/common/Loader";
import useAuth from "../hooks/useAuth";
import ClientLayout from "../layouts/ClientLayout";
import TechnicienLayout from "../layouts/TechnicienLayout";
import LoginPage from "../pages/auth/LoginPage";
import DashboardPage from "../pages/client/DashboardPage";
import InterventionDetailPage from "../pages/client/InterventionDetailPage";
import InterventionsPage from "../pages/client/InterventionsPage";
import ReportInterventionPage from "../pages/client/ReportInterventionPage";
import SitesPage from "../pages/client/SitesPage";
import MissionDetailPage from "../pages/technicien/MissionDetailPage";
import MissionsPage from "../pages/technicien/MissionsPage";
import PositionPage from "../pages/technicien/PositionPage";
import SearchPage from "../pages/technicien/SearchPage";
import NotFoundPage from "../pages/NotFoundPage";
import { ROLES, getHomePath } from "../utils/constants";
import ProtectedRoute from "./ProtectedRoute";

function HomeRedirect() {
  const { user, loading } = useAuth();

  if (loading) {
    return <Loader />;
  }

  return <Navigate to={user ? getHomePath(user.role) : "/login"} replace />;
}

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedRoute role={ROLES.CLIENT} />}>
        <Route path="/client" element={<ClientLayout />}>
          <Route index element={<Navigate to="sites" replace />} />
          <Route path="sites" element={<SitesPage />} />
          <Route
            path="interventions/nouvelle"
            element={<ReportInterventionPage />}
          />
          <Route path="interventions" element={<InterventionsPage />} />
          <Route
            path="interventions/:id"
            element={<InterventionDetailPage />}
          />
          <Route path="statistiques" element={<DashboardPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute role={ROLES.TECHNICIEN} />}>
        <Route path="/technicien" element={<TechnicienLayout />}>
          <Route index element={<Navigate to="position" replace />} />
          <Route path="position" element={<PositionPage />} />
          <Route path="rechercher" element={<SearchPage />} />
          <Route path="missions" element={<MissionsPage />} />
          <Route path="missions/:id" element={<MissionDetailPage />} />
        </Route>
      </Route>

      <Route path="/" element={<HomeRedirect />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

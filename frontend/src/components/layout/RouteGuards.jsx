import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { Spinner } from "../ui/Feedback";

/** Protected application routes. */
export function ProtectedRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Spinner className="min-h-screen" />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (!user.profileComplete && location.pathname !== "/profile-setup") {
    return <Navigate to="/profile-setup" replace />;
  }
  return <Outlet />;
}

/** Login/register are only for signed-out students. */
export function GuestRoute() {
  const { user, loading } = useAuth();
  if (loading) return <Spinner className="min-h-screen" />;
  if (user) return <Navigate to={user.profileComplete ? "/dashboard" : "/profile-setup"} replace />;
  return <Outlet />;
}
